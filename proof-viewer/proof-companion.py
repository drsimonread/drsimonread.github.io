#!/usr/bin/env python3
"""The Proof Workbench's companion: the workbench on your own computer.

Run it from a terminal, inside the folder that holds your Lean files:

    python3 /path/to/ProofViewer/proof-companion.py

It then does three things for the workbench page, and only for that page:

1. serves the page at an address on this computer (http://127.0.0.1:8203/);
2. reads Lean files from the folder, and saves proof files (.json) and
   papers (.md, .tex) into it;
3. runs the Lean installed on this computer and hands back its messages.

It needs Python 3.8 or later and nothing else. It never writes a .lean file.

BEWARE: a Lean file can run programs on the computer that checks it. The
companion therefore listens only on this computer, answers only requests that
come from its own page, and wants a secret token with each one. Do not change
it to listen on a network.
"""

import argparse
import http.server
import json
import os
import re
import secrets
import shutil
import subprocess
import sys
import urllib.parse
import webbrowser
from pathlib import Path

TOOL_FOLDER = Path(__file__).resolve().parent
SAFE_PART = re.compile(r"[A-Za-z0-9][A-Za-z0-9._-]*")
SAVE_ENDINGS = (".json", ".md", ".tex")
READ_ENDINGS = (".lean", ".json", ".md", ".tex")
SKIPPED_FOLDERS = {".lake", ".git", "build", "node_modules"}
LARGEST_REQUEST = 5 * 1024 * 1024
MOST_FILES = 500


class Refusal(Exception):
    """A request the companion will not carry out, with the status to send."""

    def __init__(self, status, reason):
        super().__init__(reason)
        self.status = status
        self.reason = reason


class LeanRunner:
    """Finds the Lean installed on this computer and runs it on one file."""

    def __init__(self, folder, time_limit):
        self.folder = folder
        self.time_limit = time_limit
        self.command = self.find_command()
        self.version = self.find_version()

    def find_command(self):
        is_project = any((self.folder / name).exists() for name in ("lakefile.lean", "lakefile.toml"))
        if is_project and shutil.which("lake"):
            # Inside a Lean project, lake tells Lean where Mathlib and the
            # project's own files are.
            return ["lake", "env", "lean"]
        if shutil.which("lean"):
            return ["lean"]
        return None

    def find_version(self):
        if self.command is None:
            return ""
        try:
            finished = subprocess.run(self.command + ["--version"], cwd=self.folder, capture_output=True, text=True, timeout=120)
        except (OSError, subprocess.TimeoutExpired):
            return ""
        return finished.stdout.strip().splitlines()[0] if finished.stdout.strip() else ""

    def check(self, code):
        """Runs Lean on the text of one file and returns its messages."""
        messages = []
        other = []
        if self.command is None:
            raise Refusal(503, "Lean was not found on this computer.")
        try:
            finished = subprocess.run(
                self.command + ["--json", "--stdin"],
                cwd=self.folder, input=code, capture_output=True, text=True,
                encoding="utf-8", timeout=self.time_limit,
            )
        except subprocess.TimeoutExpired:
            raise Refusal(504, "Lean took longer than " + str(self.time_limit) + " seconds, so it was stopped.")
        except OSError as problem:
            raise Refusal(503, "Lean could not be started: " + str(problem))
        for line in finished.stdout.splitlines():
            try:
                message = json.loads(line)
            except ValueError:
                message = None
            if isinstance(message, dict) and "severity" in message:
                messages.append(message)
            elif line.strip():
                other.append(line)
        other.extend(line for line in finished.stderr.splitlines() if line.strip())
        if other:
            # Anything Lean said that is not a message with a place in the
            # file: shown as it is, with no line.
            messages.append({
                "severity": "error" if finished.returncode != 0 else "information",
                "line": 0, "column": 0, "text": "\n".join(other),
            })
        return {"messages": messages, "exitCode": finished.returncode}


class ProjectFolder:
    """The one folder the companion reads from and saves into."""

    def __init__(self, folder):
        self.folder = folder

    def path_for(self, name, endings):
        """Turns a name from the page into a path inside the folder, or refuses."""
        parts = str(name).split("/")
        if not parts or not all(SAFE_PART.fullmatch(part) for part in parts):
            raise Refusal(400, "That file name is not allowed.")
        if not parts[-1].lower().endswith(endings):
            raise Refusal(400, "Only files ending in " + " or ".join(endings) + " are allowed here.")
        path = (self.folder / Path(*parts)).resolve()
        if self.folder not in path.parents:
            raise Refusal(400, "That file is outside the folder.")
        return path

    def names(self, ending):
        found = []
        for current, folders, files in os.walk(self.folder):
            folders[:] = sorted(name for name in folders if name not in SKIPPED_FOLDERS and not name.startswith("."))
            for file_name in sorted(files):
                if file_name.endswith(ending) and len(found) < MOST_FILES:
                    found.append((Path(current) / file_name).relative_to(self.folder).as_posix())
        return found

    def read(self, name):
        path = self.path_for(name, READ_ENDINGS)
        if not path.is_file():
            raise Refusal(404, "There is no such file in the folder.")
        return path.read_text(encoding="utf-8")

    def save(self, name, text):
        path = self.path_for(name, SAVE_ENDINGS)
        if not path.parent.is_dir():
            raise Refusal(400, "That folder does not exist.")
        path.write_text(text, encoding="utf-8")
        return path


class CompanionHandler(http.server.SimpleHTTPRequestHandler):
    """Serves the workbench page and answers its requests."""

    project = None
    lean = None
    token = ""
    allowed_hosts = ()
    allowed_origins = ()

    def __init__(self, *arguments, **named):
        super().__init__(*arguments, directory=str(TOOL_FOLDER), **named)

    def log_message(self, layout, *values):
        pass

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        super().end_headers()

    def answer(self, status, body):
        data = json.dumps(body).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def check_host(self):
        # A page elsewhere can trick a browser into calling this address under
        # another name; the Host line gives that away.
        if self.headers.get("Host", "") not in self.allowed_hosts:
            raise Refusal(403, "This companion answers only at its own address.")

    def check_caller(self):
        origin = self.headers.get("Origin")
        if origin is not None and origin not in self.allowed_origins:
            raise Refusal(403, "This companion answers only its own page.")
        if not secrets.compare_digest(self.headers.get("X-Companion-Token", ""), self.token):
            raise Refusal(403, "The request did not carry this companion's token.")

    def read_body(self):
        length = int(self.headers.get("Content-Length", "0") or "0")
        if length <= 0 or length > LARGEST_REQUEST:
            raise Refusal(413, "The request was empty or too large.")
        if not self.headers.get("Content-Type", "").startswith("application/json"):
            raise Refusal(415, "The request must be JSON.")
        try:
            body = json.loads(self.rfile.read(length).decode("utf-8"))
        except ValueError:
            raise Refusal(400, "The request was not valid JSON.")
        if not isinstance(body, dict):
            raise Refusal(400, "The request was not a JSON object.")
        return body

    def do_GET(self):
        address = urllib.parse.urlsplit(self.path)
        try:
            self.check_host()
            if address.path == "/companion/info":
                self.answer(200, {
                    "companion": "proof-viewer",
                    "token": self.token,
                    "folder": str(self.project.folder),
                    "lean": self.lean.version,
                    "leanCommand": " ".join(self.lean.command or []),
                    "leanFiles": self.project.names(".lean"),
                    "proofFiles": self.project.names("-proof.json"),
                })
            elif address.path == "/companion/file":
                self.check_caller()
                name = urllib.parse.parse_qs(address.query).get("name", [""])[0]
                self.answer(200, {"name": name, "text": self.project.read(name)})
            elif address.path.startswith("/companion/"):
                raise Refusal(404, "The companion has nothing at that address.")
            else:
                super().do_GET()
        except Refusal as refusal:
            self.answer(refusal.status, {"error": refusal.reason})

    def do_POST(self):
        address = urllib.parse.urlsplit(self.path)
        try:
            self.check_host()
            self.check_caller()
            body = self.read_body()
            if address.path == "/companion/save":
                path = self.project.save(body.get("name", ""), str(body.get("text", "")))
                self.answer(200, {"saved": path.relative_to(self.project.folder).as_posix()})
            elif address.path == "/companion/check":
                self.answer(200, self.lean.check(str(body.get("code", ""))))
            else:
                raise Refusal(404, "The companion has nothing at that address.")
        except Refusal as refusal:
            self.answer(refusal.status, {"error": refusal.reason})


def main():
    parser = argparse.ArgumentParser(description="Run the Proof Workbench on this computer, with its Lean.")
    parser.add_argument("folder", nargs="?", default=".", help="the folder that holds your Lean files (default: the folder you are in)")
    parser.add_argument("--port", type=int, default=8203, help="the port to listen on (default: 8203)")
    parser.add_argument("--time-limit", type=int, default=600, help="seconds Lean may take over one check (default: 600)")
    parser.add_argument("--no-browser", action="store_true", help="do not open the page in a browser")
    options = parser.parse_args()

    folder = Path(options.folder).resolve()
    if not folder.is_dir():
        sys.exit("There is no folder at " + str(folder) + ".")
    address = "http://127.0.0.1:" + str(options.port)

    CompanionHandler.project = ProjectFolder(folder)
    CompanionHandler.lean = LeanRunner(folder, options.time_limit)
    CompanionHandler.token = secrets.token_urlsafe(32)
    CompanionHandler.allowed_hosts = ("127.0.0.1:" + str(options.port), "localhost:" + str(options.port))
    CompanionHandler.allowed_origins = (address, "http://localhost:" + str(options.port))

    # 127.0.0.1 means "this computer only": nothing on the network can reach it.
    server = http.server.ThreadingHTTPServer(("127.0.0.1", options.port), CompanionHandler)
    print("Proof Workbench companion")
    print("  Folder: " + str(folder))
    print("  Lean:   " + (CompanionHandler.lean.version or "not found (the page will work, but cannot check)"))
    print("  Page:   " + address + "/")
    print("Press Control-C to stop.")
    if not options.no_browser:
        webbrowser.open(address + "/")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print()
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
