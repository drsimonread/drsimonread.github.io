# Changing a step and checking it with Lean

Once a proof is laid out in steps, you can try a different argument for one step and ask Lean whether it works. The Proof Workbench puts your new Lean into the whole file and has Lean check it. There are two ways to reach Lean: the "Lean playground" (a website that runs Lean for you), which needs nothing installed, and the companion program, which uses Lean on your own computer and brings its messages back onto the steps. This guide covers both. No prior technical experience is needed.

## Before you start

You need an outline made from a Lean file. To make one, follow [Making an outline from a Lean file](outline-a-lean-file.md). A proof written by hand, such as the built-in π proof, has no boxes for changing its Lean.

Lean cannot check one step alone. It checks the whole file, so an error may appear in a later step that relied on the one you changed.

## Part 1: Propose a change

### Step 1: Open the step's Lean

1. Click **Edit explanations**.
2. Open the step you want to change.
3. Find the box labelled **This step's Lean**. Its label says which lines of the file the step covers.

### Step 2: Type your change

1. Change the Lean in the box.
2. Keep the spaces at the start of each line as they were. Lean reads indentation as part of the proof.

Nothing in the outline changes yet. Your change is a proposal until you choose to keep it.

## Part 2: Check it in the Lean playground

Use this part if you have not set up the companion.

### Step 3: Open the playground

1. Click **Open in the Lean playground**. A new tab opens with the whole file and your step in place.
2. Read the message under the buttons in the workbench. It says which lines in the playground are yours.
3. Wait while the playground checks the file. A file that uses Mathlib can take a minute.

### Step 4: Read Lean's messages

1. Look at the panel on the right of the playground.
2. Click **All Messages** to list every message.
3. Compare each message's line number with the lines that are yours. A message on your lines is about your step; a message further down is about a step that relied on it.
4. Return to the workbench tab when you have finished.

The playground's messages stay in the playground. The workbench cannot read them.

## Part 3: Check it with the companion

Use this part if you started the workbench from the companion program. The box **On this computer** near the top of the page tells you that you did.

### Step 5: Ask Lean

1. Click **Check with Lean**.
2. Wait for the message to change. A file that uses Mathlib can take a minute or more.

### Step 6: Read the result

1. Read the message under the buttons. It says how many errors Lean found, or that it found none.
2. Read each item in the list below it. **In your step, line 3** means the third line of the box; **In step 3.1 (later in the file)** means your change broke a step that relied on it.
3. Correct the Lean in the box and click **Check with Lean** again.

## Part 4: Keep the change or drop it

### Step 7: Decide

1. Click **Keep this change** to make your Lean part of the outline. Your explanations are carried over.
2. Click **Put it back** to return the box to what it was.

Keeping a change does not check it. A kept change is unchecked until Lean has checked the file.

### Step 8: Save your work

1. Click **Download the proof file** (with the companion, **Save the proof file in the folder**).
2. Copy a kept step into your own `.lean` file yourself. The workbench never changes a Lean file.

## If something goes wrong

**"No Lean checker is set up".** You clicked **Check with Lean** without the companion. Use **Open in the Lean playground** instead, or set up the companion with the guide for your computer.

**"Lean did not check the file".** With the companion, this means Lean could not be started or took too long. Read the reason in brackets, then see "If something goes wrong" in the companion guide for your computer.

**The playground shows an error on its first line about an import.** The playground has Mathlib but not your own project's files. A file that imports your other files can only be checked with the companion.

**Every line after yours has an error.** Check the indentation of your change. One missing space can end the proof early.

## What to do next

To have Lean's messages come back into the page, set up the companion: see the guide for [macOS](set-up-companion-macos.md), [Windows](set-up-companion-windows.md) or [Linux](set-up-companion-linux.md).

## Sources

- [The Lean playground](https://live.lean-lang.org/)

Prepared with the assistance of Claude Fable 5.2, an AI model from Anthropic.
