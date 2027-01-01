# Reading a proof

A "structured proof" is a proof written as numbered steps, where each step has its own proof made of smaller steps. Think of a map that you can zoom: the top level shows the whole route, and you zoom in only where you doubt the road. This guide shows you how to read one in the Proof Workbench. No prior technical experience is needed.

## Before you start

You need a web browser and an internet connection. Nothing is installed.

## Part 1: Open a proof

### Step 1: Open the workbench

1. Open your web browser.
2. Go to the [Proof Workbench](https://drsimonread.github.io/proof-viewer/).
3. Wait for the line **Loading the proof** to disappear.

### Step 2: Choose a proof

1. Find the list labelled **Proof:** near the top of the page.
2. Choose **π is transcendental (explained)**.
3. Read the sections **Background**, **Definitions** and **Theorem**. They say what is being proved and which words it uses.

## Part 2: Read at the depth you want

### Step 3: Read the top level

1. Scroll to the heading **Proof**.
2. Read the numbered steps. Each label looks like ⟨1⟩3, which means "level 1, step 3".
3. Notice that the last step at every level is **Q.E.D.**: it says how the steps before it give what was to be proved.

### Step 4: Open a step

1. Click a step's line (or move to it with the Tab key and press the space bar).
2. Read **why it holds**, and the smaller steps inside it if it has any.
3. Click the line again to close the step.

### Step 5: Open a whole level at once

1. Find the row of buttons under the heading **Proof**.
2. Click **Level 2** to open every top-level step and show the steps inside.
3. Click **Everything** to open every step.
4. Click **Level 1** to close them all again.

## Part 3: Follow the links

### Step 6: See what a step uses

1. Open any step.
2. Find the line beginning **Uses:**. It names the steps and definitions this step relies on.
3. Click one of those names. The page moves to that step and opens it.
4. Click the button beginning **Back to**, which appears once you have followed a link, to return to where you were.

### Step 7: See what uses a step

1. Open a step.
2. Find the line beginning **Used by:**. It names the later steps that rely on this one.

A step may name its neighbours and its ancestors' neighbours by their short labels. A step further away is named by the chain of steps that leads to it, such as ⟨1⟩4 › ⟨2⟩1.

### Step 8: Read the map

1. Scroll to the heading **Map of the proof** (it appears for a proof made from a Lean file).
2. Read each box as one top-level step, and each arrow as "uses".
3. Click a box to go to that step.

## Part 4: Look at the Lean code

### Step 9: Open a step's Lean

1. Open a step.
2. Click the line beginning **Lean:** inside it.
3. Read the Lean code that checks this step. A grey box headed with a library name shows a theorem from Mathlib (Lean's mathematics library) that the step rests on.

The words beside each step are an explanation written for people. Lean checks the code, and nothing checks the words.

## If something goes wrong

**The formulas show as text between dollar signs.** The page draws formulas with a program called MathJax, which it loads from another website. Check your internet connection and reload the page.

**A red box headed with problems appears.** The page checks every proof file it opens and lists any link that leads nowhere. The proof can still be read.

## What to do next

To make an outline of your own, see [Making an outline from a Lean file](outline-a-lean-file.md).

## Sources

- [Leslie Lamport, "How to Write a 21st Century Proof" (free PDF from Microsoft Research)](https://microsoft.com/en-us/research/wp-content/uploads/2016/12/How-to-Write-a-21st-Century-Proof.pdf)

Prepared with the assistance of Claude Fable 5.2, an AI model from Anthropic.
