# drsimonread.github.io

Simon Read's GitHub Pages site: small browser tools.

- `index.html`: the home page, listing the tools.
- `teleprompter/index.html`: a teleprompter that scrolls a script at a set number of words a minute, with optional word highlighting.
- `proof-viewer/`: the Proof Workbench, a draft tool for reading and writing structured proofs in Leslie Lamport's hierarchical style. `index.html` is the page and `lean-reader.js` builds an outline from a Lean file; `proof-companion.py` runs the page on your own computer with your own Lean; `Guides/` holds the step-by-step guides (Markdown, web pages and PDFs); `proof-workbench.zip` is the whole folder as one download. Its own `readme.md` describes the rest, and `ai-use-statement.md` is the log of the conversation with Claude that made it. The example proof quotes parts of Mathlib's Lean proof of the Lindemann-Weierstrass theorem, by Yuyang Zhao, under the Apache 2.0 licence; `mathlib-licence.txt` is Mathlib's copy of that licence, which the page shows at its foot.

The home page also links to Unpack Submissions, which lives in its own repository (drsimonread/UnpackingBlackboardAssignments), and to the Parse Tree Viewer, served from the `preview` branch of drsimonread/parse-tree-viewer (a fork of Waqar Saleem's waqarsaleem.github.io).

Each tool is a single HTML page with no build step. The Proof Workbench also reads the data files beside it, and loads MathJax from the jsDelivr network to draw its formulas.
