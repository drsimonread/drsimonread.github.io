# Setting up the companion on Windows

The Proof Workbench runs in a web browser with nothing to install. The "companion" is a small program that runs the workbench from your own computer instead, so that it can save your work into a folder and check proof steps with your own copy of Lean. Think of the workbench as a desk, and the companion as the assistant who fetches files and takes your questions to Lean. This guide installs what the companion needs, starts it, and "shakes down" the result by having Lean catch a deliberate mistake. No prior technical experience is needed.

## Before you start

You need a Windows 10 or Windows 11 computer, an internet connection and about 2 GB of free disk space. You may be asked for permission (a window headed **Do you want to allow this app to make changes to your device?**).

This guide is a draft. Its steps follow the official instructions for each tool, but they have not yet been run on a real Windows computer from start to finish. If a step doesn't match what you see, tell Simon.

Only Part 2 (Lean) is needed for checking steps. Without Lean, the companion still opens the workbench, saves into your folder and makes papers.

## Part 1: Make sure Python is installed

The companion is written in Python, a programming language. You will not need to learn it; it only has to be there.

### Step 1: Open a Command Prompt

1. Press the **Windows** key.
2. Type `cmd` and press **Enter**. A black window called Command Prompt opens, in which you type commands.

### Step 2: Check whether Python is already installed

1. Type `python --version` and press **Enter**.
2. If you see something like `Python 3.xx.x`, Python is installed. Skip to Step 4.

3. If you see `'python' is not recognized`, or the Microsoft Store opens, continue to Step 3. Close the Microsoft Store window if it opened.

### Step 3: Install Python

1. Open your web browser.
2. Go to the [Python downloads page](https://www.python.org/downloads/).
3. Click the yellow button that begins **Download Python**.
4. Open your **Downloads** folder and double-click the file you downloaded. Its name begins `python-3`.
5. Tick **Add python.exe to PATH** at the foot of the installer's first window. This step is easy to miss, and everything later depends on it.
6. Click **Install Now**.
7. Click **Close** when the installer says that setup was successful.
8. Close the Command Prompt window. Windows reads its list of programs only when a window starts, so the old window does not know about Python.
9. Press the **Windows** key, type `cmd` and press **Enter**.
10. Type `python --version` and press **Enter**. You should now see something like `Python 3.xx.x`.

## Part 2: Install Lean

Lean is installed by a small program called "elan", which fetches Lean and keeps it up to date. Think of elan as the delivery van: you will not need to learn it.

### Step 4: Check whether Lean is already installed

1. Type `lean --version` and press **Enter**.
2. If you see something like `Lean (version 4.xx.x`, Lean is installed. Skip to Step 7.
3. If you see `'lean' is not recognized`, continue to Step 5.

### Step 5: Install elan

1. Type `cd %USERPROFILE%\Downloads` and press **Enter**. (`cd` means "change directory", and `%USERPROFILE%` stands for your own user folder.)
2. Type the following command and press **Enter**. It downloads elan's installer.

   ```
   curl -O --location https://elan.lean-lang.org/elan-init.ps1
   ```

3. Type the following command and press **Enter**. It runs the installer.

   ```
   powershell -ExecutionPolicy Bypass -f elan-init.ps1
   ```

4. Type `1` and press **Enter** when the installer asks how to proceed. This accepts its standard installation.
5. Wait for the installer to finish.
6. Type `del elan-init.ps1` and press **Enter**. This deletes the installer, which has done its job.
7. Close the Command Prompt window.

### Step 6: Confirm Lean installed correctly

1. Press the **Windows** key, type `cmd` and press **Enter**. This opens a new window, which knows about Lean.
2. Type `lean --version` and press **Enter**.
3. Wait. The first time, elan downloads Lean itself, which can take a few minutes.
4. You should see something like `Lean (version 4.xx.x`, followed by more details.

If you do not, go to **If something goes wrong** at the end of this guide.

## Part 3: Get the Proof Workbench

### Step 7: Download the workbench

1. Open your web browser.
2. Go to the [Proof Workbench download](https://drsimonread.github.io/proof-viewer/proof-workbench.zip). The file `proof-workbench.zip` downloads. A "zip" is a folder squeezed into one file.

### Step 8: Unpack it

1. Open **File Explorer** and click **Downloads** in the list on the left.
2. Right-click `proof-workbench.zip` and click **Extract All...**.
3. Click **Browse...**, click **Documents**, and click **Select Folder**.
4. Click **Extract**. A folder named `ProofWorkbench` appears in **Documents**.

## Part 4: Shake down your installation

A "shakedown" is a test run: you use new equipment on something small before you rely on it. Ours is to have Lean catch a mistake that we make on purpose.

### Step 9: Start the companion

1. Type the following command in Command Prompt and press **Enter**. It moves to the workbench's folder.

   ```
   cd %USERPROFILE%\Documents\ProofWorkbench
   ```

2. Type `python proof-companion.py` and press **Enter**.
3. Read what it prints. You should see `Proof Workbench companion`, a line beginning `Lean:` with a version number, and a line beginning `Page:`.
4. Wait for your web browser to open the workbench at the address `http://127.0.0.1:8203/`. That address means "this computer": nothing is being sent over the internet.

Leave the Command Prompt window open. The companion runs for as long as it is open.

### Step 10: Read the example

1. Find the box headed **On this computer** on the page. It names your folder and your Lean.
2. Choose `even-numbers.lean` from the list labelled **Lean file:**.
3. Click **Read it**. An outline of three steps appears.

### Step 11: Make a mistake on purpose

1. Click **Edit explanations**.
2. Open step ⟨1⟩1, and inside it open step ⟨2⟩3.
3. Find the box labelled **This step's Lean**.
4. Change the word `omega` on its last line to `exact foo`.
5. Click **Check with Lean**.
6. Wait for the message to change. You should see **Lean found 1 error**, and under it **In your step, line 3** with a message about an unknown identifier `foo`.

If you saw that, Lean, the companion and the workbench are working together.

### Step 12: Put it right and stop

1. Click **Put it back**.
2. Click **Check with Lean** again. You should see **Lean found no errors**.
3. Click the Command Prompt window.
4. Press **Ctrl+C** to stop the companion.

## Part 5: Clean up after yourself

### Step 13: Delete the download

1. Open **File Explorer** and click **Downloads**.
2. Click `proof-workbench.zip` once to select it.
3. Press **Delete**.
4. If you installed Python in Step 3, select the file whose name begins `python-3` and press **Delete** too.

Do not delete the `ProofWorkbench` folder in **Documents**: it is the workbench.

## Using the companion from now on

The companion works in whichever folder you start it from. To work on your own Lean files, start it in their folder.

1. Open a Command Prompt.
2. Type `cd` followed by a space and the folder that holds your Lean files, for example `cd Documents\MyProofs`, and press **Enter**. (A new Command Prompt starts in your own user folder, which holds **Documents**.)
3. Type the following command and press **Enter**.

   ```
   python %USERPROFILE%\Documents\ProofWorkbench\proof-companion.py
   ```

4. Work in the page that opens.
5. Press **Ctrl+C** in the Command Prompt window when you have finished.

For proofs that use Mathlib, start the companion in the Lean project's own folder (the one that holds a file named `lakefile.toml` or `lakefile.lean`). The companion never changes a Lean file.

## If something goes wrong

**`'python' is not recognized`, or the Microsoft Store opens.** Python is not installed, or the box in Step 3 was not ticked. Run the Python installer again, click **Modify**, and make sure **Add Python to environment variables** is ticked. Then open a new Command Prompt.

**`'lean' is not recognized` in Step 6.** Close every Command Prompt window and open a new one. If it still fails, restart your computer and try again.

**The installer in Step 5 is blocked.** Your computer may not allow PowerShell scripts. Use the official route instead: install Visual Studio Code and its Lean 4 extension, which installs Lean for you (see Sources).

**The companion prints `Lean: not found`.** The window you started it from does not know where Lean is. Stop the companion, do Step 6 again in that window, and start it again.

**The companion prints an error that ends `Address already in use`.** A companion is already running, perhaps in another window. Use that one, or stop it first.

**The browser does not open.** Open it yourself and go to `http://127.0.0.1:8203/`.

**"Lean did not check the file" in Step 11.** Read the reason in brackets. If it says that Lean took too long, try again: the first check is the slowest. If it says anything else, copy the message and send it to Simon, because this is the part of the companion that has been tested least.

## What to do next

Work through [Making an outline from a Lean file](outline-a-lean-file.md), and then [Changing a step and checking it with Lean](check-a-step.md).

## Sources

- [Lean's official manual installation instructions](https://lean-lang.org/install/manual)
- [Lean's recommended installation, through Visual Studio Code](https://lean-lang.org/install/)
- [The Python downloads page](https://www.python.org/downloads/)

Prepared with the assistance of Claude Fable 5.2, an AI model from Anthropic.
