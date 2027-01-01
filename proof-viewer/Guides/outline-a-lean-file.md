# Making an outline from a Lean file

Lean is a program that checks proofs written in its own language. A Lean proof is certain, but it is hard to read. The Proof Workbench reads a Lean file and builds an "outline" from it: the same numbered steps as a structured proof, with the Lean in place and the explanations left blank for you to write. This guide takes you from a Lean file to a saved outline with your own words in it. No prior technical experience is needed.

## Before you start

You need a web browser, an internet connection and a Lean 4 file (its name ends in `.lean`). If you have none, the workbench has a small example built in, and this guide uses it.

The workbench reads the file as text. It does not run Lean, so it cannot tell you whether the file is correct, and a link between steps may be missing or wrong.

## Part 1: Build the outline

### Step 1: Open the workbench

1. Open your web browser.
2. Go to the [Proof Workbench](https://drsimonread.github.io/proof-viewer/).

### Step 2: Read a Lean file

1. Find the heading **Work on a proof**.
2. Click **Read a Lean file**.
3. Choose your `.lean` file and click **Open**.
4. Wait for the message that begins **Read** and ends with the number of steps.

To use the built-in example instead, choose **Even numbers (a Lean file waiting for words)** from the list labelled **Proof:**.

If you have Lean text but no file, click **Or paste Lean text**, paste the text into the box and click **Build the outline**.

### Step 3: Choose the main theorem

A Lean file often holds several theorems. The outline is built around one of them, and the others become its steps when it uses them.

1. Find the list labelled **Main theorem:**.
2. Choose the theorem the file is really about. The workbench starts with the last one.
3. Leave **Show only what the main theorem needs** ticked, unless you want every theorem in the file shown.

### Step 4: Decide how fine the steps are

1. Leave **Make every tactic a step (for teaching)** unticked to get one step for each named fact in a proof.
2. Tick it to get one step for each line of a proof. This suits a first course, where every line deserves a sentence.

## Part 2: Write the explanations

### Step 5: Turn on editing

1. Click **Edit explanations**. The button turns gold.
2. Notice the new boxes at the top of the page for the title, the theorem in words and the credits. Fill them in.

### Step 6: Explain a step

We start with the smallest steps, because a larger step's explanation rests on the ones inside it.

1. Open a step that has no steps inside it.
2. Read its Lean by clicking the line beginning **Lean:**.
3. Type what the step claims in the box **What this step says**.
4. Type the reason in the box **Why it holds**.
5. Click outside the box. The step's line now shows your words.

Write `$x^2$` for maths: anything between dollar signs is drawn as a formula, in LaTeX notation.

### Step 7: Link a step to the steps it uses

1. Type `[[1.2]]` in your explanation where you want to name step 1.2. Each step's editing box tells you its own number.
2. Type `[[def:name]]` to name a definition.
3. Check the box **Steps and definitions this step uses**. The workbench fills it in by reading the Lean; correct it if it is wrong.

### Step 8: See how much is left

1. Look at the message under the buttons. It says how many steps have words.
2. Look for the label **needs words** on any step that is still blank.
3. Look at the **Map of the proof**: a box turns blue when its step has words.

## Part 3: Keep your work

### Step 9: Save the proof file

A "proof file" holds the outline, the Lean and your words together. Its name ends in `-proof.json`.

1. Click **Download the proof file**.
2. Find the file in your **Downloads** folder.
3. Move it somewhere you will find it again.

The page also keeps a draft in your browser as you type, and offers it back next time. Treat that as a safety net only: the proof file is what you keep.

### Step 10: Carry on later

1. Open the workbench.
2. Click **Open a proof file**.
3. Choose your `-proof.json` file and click **Open**.
4. Click **Edit explanations** and carry on.

## If something goes wrong

**The outline has only one step.** The file may hold one theorem with a short proof. Tick **Make every tactic a step (for teaching)**.

**A step is missing.** With **Show only what the main theorem needs** ticked, a theorem the main theorem doesn't use is left out. The **Background** section names what was left out. Untick the box to see everything.

**Nothing downloads.** Some browsers and viewers block downloads. Click **Copy the proof file**, paste the text into a plain-text editor and save it with a name ending in `-proof.json`.

**A link is wrong.** The workbench finds links by reading names in the text, so it can miss one or invent one. Correct the box **Steps and definitions this step uses**.

## What to do next

To try a different proof of one step, see [Changing a step and checking it with Lean](check-a-step.md). To print your outline, see [Making a paper from a proof](make-a-paper.md).

## Sources

- [The Lean language website](https://lean-lang.org/)
- [Lean Atlas, whose way of showing what a theorem depends on the workbench follows](https://arxiv.org/abs/2604.16347)

Prepared with the assistance of Claude Fable 5.2, an AI model from Anthropic.
