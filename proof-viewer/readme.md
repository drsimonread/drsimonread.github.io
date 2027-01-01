# Proof Workbench

A viewer and workbench for structured proofs in the hierarchical style of Leslie Lamport's ["How to Write a 21st Century Proof"](https://microsoft.com/en-us/research/wp-content/uploads/2016/12/How-to-Write-a-21st-Century-Proof.pdf). A proof is shown as numbered steps that open level by level. Each step links to the steps it uses and shows the Lean 4 code that checks it.

The workbench also reads a Lean file and builds the outline of a proof from it, with the explanations left blank for a mathematician or a student to write.

This is a draft of a prototype by Simon Read (St. Mary's College of Maryland) and Claude.

**An AI wrote this tool.** Claude wrote all the code and the example proofs at Simon's direction, and no person has yet reviewed the code. [The AI use statement](ai-use-statement.md) is the log of the conversation that made it: what Simon asked for, what Claude did, what was checked and what was not. The page shows the same statement at its foot.

## Guides

Step-by-step guides are in `Guides/`, each as Markdown, as a web page and as a PDF. [The contents page](Guides/index.md) lists them: five on using the workbench, and one on setting up the companion for each of macOS, Windows and Linux. The page links to them from its header.

The guides have not yet been followed on a real computer from start to finish.

## How to run it

The viewer is one web page with no build step. It reads the files beside it, so it needs a web server: opening `index.html` straight from a folder does not work.

1. Put the files in one folder of a web server, or turn on GitHub Pages for this repository.
2. Open the folder's address in a browser.

The page loads MathJax from the jsDelivr network to draw its formulas. Without a network connection it still works, and shows each formula as LaTeX source.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The workbench: layout, styling and code in one page. |
| `lean-reader.js` | The Lean reader: builds a proof outline from the text of a Lean 4 file. |
| `pi-transcendental-proof.json` | The example proof (that π is transcendental), as steps with explanations. |
| `pi-transcendental.lean` | The Lean 4 code for that proof, on top of Mathlib. |
| `even-numbers.lean` | A small example for a first course in proofs, in core Lean 4 with no library. The workbench reads it when the page asks for it. |
| `Guides/` | The step-by-step guides: Markdown sources, with the web pages and PDFs built from them. |
| `pdf-documents.txt` | The list of guides whose PDFs are built by the shared converter. |
| `proof-companion.py` | The companion: runs the workbench on your own computer, saves into a folder and uses the Lean installed there. |
| `ai-use-statement.md` | The log of the conversation that made the tool, with what was and was not checked. The page shows it under "How AI was used to make this tool". |
| `mathlib-licence.txt` | The Apache 2.0 licence that covers the Mathlib code quoted in the example. |

## How to use the workbench

1. Choose "Read a Lean file" and pick a `.lean` file, or paste Lean text. The outline appears, with a map of which step uses which.
2. Choose the main theorem if the file holds more than one. The outline then shows only what that theorem needs.
3. Choose "Edit explanations", open a step and write what it says and why it holds. Write `$x^2$` for maths and `[[3]]` for a link to step 3.
4. Choose "Download the proof file" (or "Copy the proof file") to keep your work.
5. Choose "Open a proof file" later to carry on.

For teaching, "Make every tactic a step" gives one step for each line of a proof.

## How to make a paper from a proof

The workbench sets a proof out as a paper in Lamport's layout: each step keeps his name for it (step ⟨2⟩3 is the third step at the second level), and a link to another step becomes that name.

1. Tick "Include the Lean code in the paper" if you want each step's Lean under it.
2. Choose "Export as a paper (Markdown)" for a Markdown file. Maths stays as LaTeX between dollar signs.
3. Choose "Show as a paper" and then "Print or save as PDF" for a PDF. Your browser's own print window makes the PDF, so the page needs no PDF library.
4. Choose "Export as a paper (LaTeX, for Lamport's pf2 package)" for LaTeX source. Lamport's own package then numbers and indents the steps.

To compile the LaTeX paper:

1. Download `pf2.sty` from [Lamport's page of LaTeX packages](https://lamport.azurewebsites.net/latex/latex.html).
2. Put it in the same folder as the `.tex` file.
3. Compile with XeLaTeX (or LuaLaTeX) if the paper includes Lean code, because Lean uses symbols that pdfLaTeX cannot print as they stand. Without Lean code, pdfLaTeX will do.

A link to a step that is in scope becomes `\stepref`, so `pf2` prints its number. A link to a step elsewhere is written out as the chain of steps that leads to it, because `pf2` can name only the steps in scope.

Notice that the PDF is only as accessible as your browser makes it. Chrome tags the PDFs it saves; check the result before you distribute it.

## How to work on your own computer, with your own Lean

The companion is a small program that serves the workbench from your computer. With it, the page reads Lean files from a folder, saves proof files and papers into that folder, and checks steps with the Lean you have installed. It needs Python 3.8 or later and nothing else.

1. Open a terminal.
2. Go to the folder that holds your Lean files (for proofs that use Mathlib, the Lean project's own folder): `cd path/to/your/folder`
3. Start the companion: `python3 path/to/ProofViewer/proof-companion.py`
4. Use the page that opens in your browser, at `http://127.0.0.1:8203/`. The box "On this computer" lists the folder's Lean files and proof files.
5. Press Control-C in the terminal when you have finished.

The companion never changes a Lean file. "Keep this change" changes only the copy of the file inside the proof file, so copy a kept step into your Lean file yourself.

BEWARE: a Lean file can run programs on the computer that checks it, exactly as it can in an editor. The companion listens only on your own computer, answers only its own page and wants a secret token with every request. Do not change it to listen on a network, and check only Lean files you trust.

## How to propose a change to a step and check it with Lean

This works for an outline read from a Lean file, because the page then holds the whole file and knows which lines belong to each step.

1. Choose "Edit explanations" and open a step.
2. Change the Lean in the box "This step's Lean".
3. Choose "Open in the Lean playground". The playground opens in a new tab with the whole file and your step in place, and the page tells you which lines are yours.
4. Read Lean's messages there.
5. Choose "Keep this change" to make your step part of the outline, or "Put it back" to drop it.

Lean cannot check one step alone: it checks the whole file, so an error may appear in a later step that relied on the one you changed.

### Getting Lean's messages back into the page

The page cannot run Lean, and it cannot read the playground's messages. The companion (above) brings them back with no more setting up. Otherwise, if you have a "Lean checker" (a small web service that runs Lean), type its address in the box under the reader's options. "Check with Lean" then sends it the file and shows each message on the step it belongs to.

A checker other than the companion must do the following:

- Accept a `POST` request whose body is JSON: `{"fileName": "even-numbers.lean", "code": "the whole file"}`.
- Run Lean on the code and answer with its messages, either as the lines that `lean --json` prints or as `{"messages": [{"severity": "error", "line": 20, "column": 4, "text": "..."}]}`. Lines count from 1 and columns from 0, as Lean's do.
- Allow requests from the page's address (a cross-origin request), and from nowhere else.

BEWARE: a Lean file can run programs on the computer that checks it. A checker must run Lean in a sandbox, as the Lean playground's own server ([lean4web](https://github.com/leanprover/lean4web)) does.

## What is checked, and what is not

- `pi-transcendental.lean` compiles in Lean v4.38.0-rc2 with Mathlib, and `even-numbers.lean` compiles in Lean v4.38.0-rc2 alone, each with no errors and only Lean's three standard axioms.
- The step checker has been tested only with stand-in replies in the form Lean prints its messages, never with a real checker. One broken step was opened in the Lean playground, and Lean reported the error on the line the page had named.
- The companion has been tested only with a stand-in for Lean that answers as Lean does for one kind of error. It has not yet run Lean itself, so try it on a small file first.
- The paper was tested on both examples. Nobody has checked its PDF with a screen reader.
- The LaTeX paper has been compiled only with a stand-in for `pf2.sty` that defines the same commands, never with Lamport's package itself, so its layout is unseen.
- "Keep this change" does not check anything. A kept change is unchecked until Lean has checked the file.
- The Lean reader does not run Lean. It reads the file as text and links a step to another when its text names it, so a link may be missing or wrong. It cannot show the goal at each step.
- The words beside each step are an explanation written for people. Nothing checks them.
- The page checks its own proof file when it loads: it reports any link that leads nowhere and any Lean declaration that no step names.

## Versions

- **0.6** (tag `v0.6`): the name "Proof Workbench", a brand line and help links in the page's header, and the guides.
- **0.5** (tag `v0.5`): the paper as LaTeX source for Lamport's own `pf2` package.
- **0.4** (tag `v0.4`): the companion, for working on your own computer with your own Lean, and the proof as a paper in Lamport's layout (Markdown, or a page to print or save as PDF).
- **0.3** (tag `v0.3`): a step's Lean can be changed and checked, in the Lean playground or by a Lean checker whose messages are shown on the steps. The AI use statement becomes the chat log.
- **0.2.1** (tag `v0.2.1`): adds the AI use statement and shows it in the page.
- **0.2** (tag `v0.2`): the workbench. It adds the Lean reader, the map of the proof, fields for writing explanations and links, saving and re-opening of proof files, and the even-numbers example.
- **0.1** (tag `v0.1`): the viewer. It shows one hand-written proof file, with level buttons, links between steps ("Uses" and "Used by"), the Lean code for each step, and the Mathlib theorems a step rests on.

## Credits and licences

- The layout follows Leslie Lamport, "How to Write a 21st Century Proof", Journal of Fixed Point Theory and Applications, vol. 11, pp. 43-63, 2012.
- The LaTeX paper is written for Lamport's `pf2` package, which is his and is not included here.
- The example proof follows, and quotes, the Lean proof of the Lindemann-Weierstrass theorem in [Mathlib](https://github.com/leanprover-community/mathlib4), by Yuyang Zhao, released under the Apache 2.0 licence (`mathlib-licence.txt`). Mathlib names N. Jacobson, "Basic Algebra I", section 4.12, as its own source.
- The map of the proof, showing only what a chosen theorem depends on, and telling a link in a statement from a link in a proof follow the idea of [Lean Atlas](https://arxiv.org/abs/2604.16347), which takes those links from Lean itself. No code from Lean Atlas is used.
- The viewer itself does not yet carry a licence.
- Written by Claude (Claude Fable 5.2) at Simon Read's direction; see [the AI use statement](ai-use-statement.md).
