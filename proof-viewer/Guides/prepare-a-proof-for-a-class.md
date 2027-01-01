# Preparing a proof for a class

A proof file made in the Proof Workbench can be handed to students, who open it in their own browsers with nothing to install. You decide how much to give them: the finished explanations to read, or the Lean alone for them to explain. This guide prepares both kinds from one Lean file. It is written for an instructor; no prior technical experience is needed.

## Before you start

You need a Lean 4 file that Lean has already checked. The workbench does not run Lean, so check the file first, in the [Lean playground](https://live.lean-lang.org/) or in your own editor.

Work through [Making an outline from a Lean file](outline-a-lean-file.md) once, so that the buttons in this guide are familiar.

## Part 1: Make the outline students will see

### Step 1: Read your Lean file

1. Open the [Proof Workbench](https://drsimonread.github.io/proof-viewer/).
2. Click **Read a Lean file** and choose your file.
3. Choose the theorem the class will study from the list labelled **Main theorem:**.

### Step 2: Choose the size of the steps

1. Tick **Make every tactic a step (for teaching)** for a first course, where each line of the proof should get its own sentence.
2. Leave it unticked for a later course, where a step is a named fact.

### Step 3: Write what every student should be given

1. Click **Edit explanations**.
2. Fill in the title and **The theorem in words** at the top of the page.
3. Write the words for any step you want to give away, such as the first one, as a model of what you expect.

## Part 2: Save the two versions

### Step 4: Save the students' version

1. Click **Download the proof file**.
2. Rename the file so that its name says what it is, for example `even-numbers-for-students-proof.json`.

### Step 5: Write and save your own version

1. Write the words for every remaining step.
2. Click **Download the proof file** again.
3. Rename this file too, for example `even-numbers-model-proof.json`.
4. Keep it where students cannot reach it.

## Part 3: Hand it out

### Step 6: Give students the file and the instructions

1. Put the students' proof file where your class collects its files.
2. Tell students to open the Proof Workbench, click **Open a proof file** and choose the file.
3. Tell them to click **Edit explanations**, write their words and click **Download the proof file** to keep their work.
4. Point them to the guide [Making an outline from a Lean file](outline-a-lean-file.md), from Part 2 onwards.

### Step 7: Collect the work

1. Ask each student to hand in their proof file, and a paper made from it if you want something to read on paper (see [Making a paper from a proof](make-a-paper.md)).
2. Open a student's proof file in the workbench to read it at any depth.

## Things to decide first

- **The words are not checked.** Lean checks the code in the file, and nothing checks a student's explanation. Reading the explanations is your work.
- **A proof file is plain text.** A student can read everything in it, so the students' version must not contain your model explanations.
- **Students can change the Lean.** The box **This step's Lean** lets a student try a different proof of a step and check it (see [Changing a step and checking it with Lean](check-a-step.md)). A changed step is unchecked until Lean has checked the file.
- **An AI can write fluent explanations.** If the explanations are to be assessed, ask students to explain a step of their own file aloud, and say in the assignment how AI may be used.

## If something goes wrong

**A student's file will not open.** The file may have been opened and saved by another program. Ask for the file exactly as the workbench downloaded it.

**Students see different step numbers from yours.** Step numbers follow the options chosen in Part 1. Give every student the same proof file, and not the Lean file.

## What to do next

To let students check their own changes without the playground, each needs Lean and the companion on their own computer: see the setup guides for [macOS](set-up-companion-macos.md), [Windows](set-up-companion-windows.md) and [Linux](set-up-companion-linux.md).

## Sources

- [The Lean playground](https://live.lean-lang.org/)

Prepared with the assistance of Claude Fable 5.2, an AI model from Anthropic.
