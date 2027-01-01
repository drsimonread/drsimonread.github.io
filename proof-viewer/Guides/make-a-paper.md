# Making a paper from a proof

The Proof Workbench can set a proof out as a paper, in the layout Leslie Lamport describes: every step keeps its name (step ⟨2⟩3 is the third step at the second level), and a link to another step becomes that name. There are three forms: a Markdown file, a PDF, and LaTeX source for Lamport's own `pf2` package. This guide makes each in turn. No prior technical experience is needed for the first two.

## Before you start

You need a proof open in the workbench: a built-in one, or your own (see [Making an outline from a Lean file](outline-a-lean-file.md)). Steps without words are marked as such in the paper, so finish the explanations first if you can.

## Part 1: Choose what goes in

### Step 1: Decide about the Lean code

1. Find the row of buttons under **Work on a proof**.
2. Tick **Include the Lean code in the paper** to put each step's Lean under it.
3. Leave it unticked for a paper in words only.

## Part 2: Make a Markdown file

Markdown is plain text with light marks for headings and lists. It suits notes, a website or a further conversion.

### Step 2: Export the Markdown

1. Click **Export as a paper (Markdown)**.
2. Find the file in your **Downloads** folder. Its name ends in `-paper.md`.

Maths stays as LaTeX between dollar signs. Whether it is drawn as formulas depends on the program you open the file with.

## Part 3: Make a PDF

### Step 3: Show the paper

1. Click **Show as a paper (to print or save as PDF)**.
2. Wait for the formulas to be drawn.
3. Read the paper through on screen.

### Step 4: Save it as a PDF

1. Click **Print or save as PDF**. Your browser's print window opens.
2. Choose **Save as PDF** as the printer (in Safari, click the **PDF** button at the foot of the window instead).
3. Click **Save** and choose where to put the file.
4. Click **Back to the workbench** when you have finished.

Your browser makes the PDF, so it is only as accessible as your browser makes it. Chrome adds the tags a screen reader needs; check the result before you distribute it.

## Part 4: Make LaTeX for Lamport's package

This part is for readers who already use LaTeX. Lamport's `pf2` package numbers and indents the steps itself.

### Step 5: Export the LaTeX

1. Click **Export as a paper (LaTeX, for Lamport's pf2 package)**.
2. Find the file in your **Downloads** folder. Its name ends in `-paper.tex`.

### Step 6: Fetch the package

1. Go to [Lamport's page of LaTeX packages](https://lamport.azurewebsites.net/latex/latex.html).
2. Download `pf2.sty`.
3. Put `pf2.sty` in the same folder as your `.tex` file.

### Step 7: Compile

1. Open the `.tex` file in your LaTeX editor.
2. Choose XeLaTeX as the compiler if the paper includes Lean code. Lean uses symbols that pdfLaTeX cannot print as they stand.
3. Compile the file.

BEWARE: the LaTeX has been compiled only with a stand-in for `pf2.sty`, never with Lamport's package itself. Tell Simon what you see.

## If something goes wrong

**Nothing downloads.** Some browsers and viewers block downloads. Use the companion program, which saves papers straight into a folder (see the setup guide for your computer).

**The PDF has the page's buttons in it.** Use the button **Print or save as PDF** on the paper itself, and not the browser's own print command on the workbench page.

**LaTeX says it cannot find `pf2.sty`.** The package is not in the same folder as the `.tex` file. Go back to Step 6.

**Long lines of Lean run into the margin of the LaTeX paper.** This is a known fault. Untick **Include the Lean code in the paper**, or break the long lines in your Lean file.

## What to do next

To share a proof that others can open and read at any depth, send them the proof file itself: see [Preparing a proof for a class](prepare-a-proof-for-a-class.md).

## Sources

- [Leslie Lamport, "How to Write a 21st Century Proof" (free PDF from Microsoft Research)](https://microsoft.com/en-us/research/wp-content/uploads/2016/12/How-to-Write-a-21st-Century-Proof.pdf)
- [Lamport's page of LaTeX packages, which has pf2.sty and its documentation](https://lamport.azurewebsites.net/latex/latex.html)

Prepared with the assistance of Claude Fable 5.2, an AI model from Anthropic.
