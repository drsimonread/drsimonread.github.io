# Setting up the companion on macOS

The Proof Workbench runs in a web browser with nothing to install. The "companion" is a small program that runs the workbench from your own computer instead, so that it can save your work into a folder and check proof steps with your own copy of Lean. Think of the workbench as a desk, and the companion as the assistant who fetches files and takes your questions to Lean. This guide installs what the companion needs, starts it, and "shakes down" the result by having Lean catch a deliberate mistake. No prior technical experience is needed.

## Before you start

You need a Mac with macOS 10.15 or later, an internet connection and about 2 GB of free disk space. You may be asked for your Mac's password.

This guide is a draft. Its steps follow the official instructions for each tool, but they have not yet been run on a real Mac from start to finish. If a step doesn't match what you see, tell Simon.

Only Part 2 (Lean) is needed for checking steps. Without Lean, the companion still opens the workbench, saves into your folder and makes papers.

## Part 1: Make sure Python is installed

The companion is written in Python, a programming language. You will not need to learn it; it only has to be there.

### Step 1: Open Terminal

1. Press **Cmd+Space**. A search bar opens.
2. Type `Terminal` and press **Return**. A window opens in which you type commands.

### Step 2: Check whether Python is already installed

1. Type `python3 --version` and press **Return**.
2. If you see something like `Python 3.xx.x`, Python is installed. Skip to Step 4.

3. If a window appears offering to install the **command line developer tools**, continue to Step 3.

### Step 3: Install Python

Apple supplies Python as part of its "command line developer tools". The window mentions Xcode, but the full Xcode app is not needed.

1. Click **Install** in the window that appeared.
2. Click **Agree** to accept the licence.
3. Wait for the download to finish. It can take 5 to 15 minutes.
4. Click **Done**.
5. Type `python3 --version` in Terminal and press **Return**. You should now see something like `Python 3.xx.x`.

## Part 2: Install Lean

Lean is installed by a small program called "elan", which fetches Lean and keeps it up to date. Think of elan as the delivery van: you will not need to learn it.

### Step 4: Check whether Lean is already installed

1. Type `lean --version` and press **Return**.
2. If you see something like `Lean (version 4.xx.x`, Lean is installed. Skip to Step 7.
3. If you see `command not found`, continue to Step 5.

### Step 5: Install elan

1. Type the following command and press **Return**. It downloads elan's installer and runs it.

   ```
   curl https://elan.lean-lang.org/elan-init.sh -sSf | sh
   ```

2. Type `1` and press **Return** when the installer asks how to proceed. This accepts its standard installation.
3. Wait for the installer to finish.
4. Type `source $HOME/.elan/env` and press **Return**. This tells the window you have open where Lean now is.

### Step 6: Confirm Lean installed correctly

1. Type `lean --version` and press **Return**.
2. Wait. The first time, elan downloads Lean itself, which can take a few minutes.
3. You should see something like `Lean (version 4.xx.x`, followed by more details.

If you do not, go to **If something goes wrong** at the end of this guide.

## Part 3: Get the Proof Workbench

### Step 7: Download the workbench

1. Open your web browser.
2. Go to the [Proof Workbench download](https://drsimonread.github.io/proof-viewer/proof-workbench.zip). The file `proof-workbench.zip` downloads. A "zip" is a folder squeezed into one file.

### Step 8: Unpack it

1. Open **Finder** and click **Downloads** in the list on the left.
2. Look for a folder named `ProofWorkbench`. Safari unpacks a zip for you.
3. If you see only `proof-workbench.zip`, double-click it and wait a few seconds for the folder to appear beside it.
4. Drag the `ProofWorkbench` folder onto **Documents** in the list on the left.

## Part 4: Shake down your installation

A "shakedown" is a test run: you use new equipment on something small before you rely on it. Ours is to have Lean catch a mistake that we make on purpose.

### Step 9: Start the companion

1. Type `cd ~/Documents/ProofWorkbench` in Terminal and press **Return**. (`cd` means "change directory", and `~` stands for your own home folder.)
2. Type `python3 proof-companion.py` and press **Return**.
3. Read what it prints. You should see `Proof Workbench companion`, a line beginning `Lean:` with a version number, and a line beginning `Page:`.
4. Wait for your web browser to open the workbench at the address `http://127.0.0.1:8203/`. That address means "this computer": nothing is being sent over the internet.

Leave the Terminal window open. The companion runs for as long as it is open.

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
3. Click the Terminal window.
4. Press **Control+C** to stop the companion.

## Part 5: Clean up after yourself

### Step 13: Delete the download

1. Open **Finder** and click **Downloads**.
2. Check that the `ProofWorkbench` folder is in **Documents** and not still in **Downloads**.
3. Click `proof-workbench.zip` once to select it, if it is there.
4. Press **Cmd+Delete** to move it to the Trash.

Do not delete the `ProofWorkbench` folder in **Documents**: it is the workbench.

## Using the companion from now on

The companion works in whichever folder you start it from. To work on your own Lean files, start it in their folder.

1. Open Terminal.
2. Type `cd` followed by a space and the folder that holds your Lean files, for example `cd ~/Documents/MyProofs`, and press **Return**.
3. Type the following command and press **Return**.

   ```
   python3 ~/Documents/ProofWorkbench/proof-companion.py
   ```

4. Work in the page that opens.
5. Press **Control+C** in the Terminal window when you have finished.

For proofs that use Mathlib, start the companion in the Lean project's own folder (the one that holds a file named `lakefile.toml` or `lakefile.lean`). The companion never changes a Lean file.

## If something goes wrong

**`lean: command not found` in Step 6.** Type `source $HOME/.elan/env` and press **Return**, then try again. If that works, close Terminal and open it again, so that every new window knows where Lean is.

**`python3` opens the installer window every time.** The command line developer tools did not finish installing. Go back to Step 3 and let the download finish.

**macOS asks whether Python may accept incoming network connections.** Click **Deny**. The companion talks only to your own browser on your own Mac, and still works.

**The companion prints `Lean: not found`.** The window you started it from does not know where Lean is. Stop the companion, do Step 6 again in that window, and start it again.

**The companion prints an error that ends `Address already in use`.** A companion is already running, perhaps in another window. Use that one, or stop it first.

**The browser does not open.** Open it yourself and go to `http://127.0.0.1:8203/`.

**"Lean did not check the file" in Step 11.** Read the reason in brackets. If it says that Lean took too long, try again: the first check is the slowest. If it says anything else, copy the message and send it to Simon, because this is the part of the companion that has been tested least.

## What to do next

Work through [Making an outline from a Lean file](outline-a-lean-file.md), and then [Changing a step and checking it with Lean](check-a-step.md).

## Sources

- [Lean's official manual installation instructions](https://lean-lang.org/install/manual)
- [Lean's recommended installation, through Visual Studio Code](https://lean-lang.org/install/)

Prepared with the assistance of Claude Fable 5.2, an AI model from Anthropic.
