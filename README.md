# drsimonread.github.io

Simon Read's GitHub Pages site: small browser tools.

- `index.html`: the home page, listing the tools.
- `teleprompter/index.html`: a teleprompter that scrolls a script at a set number of words a minute, with optional word highlighting.
- `proof-viewer/`: a draft viewer for structured proofs in Leslie Lamport's hierarchical style. `index.html` is the viewer; it reads the proof from `pi-transcendental-proof.json` and the Lean code from `pi-transcendental.lean` (a proof that π is transcendental, on top of Mathlib). The proof file quotes parts of Mathlib's Lean proof of the Lindemann-Weierstrass theorem, by Yuyang Zhao, under the Apache 2.0 licence; `mathlib-licence.txt` is Mathlib's copy of that licence, which the viewer shows at the foot of the page.

The home page also links to Unpack Submissions, which lives in its own repository (drsimonread/UnpackingBlackboardAssignments), and to the Parse Tree Viewer, served from the `preview` branch of drsimonread/parse-tree-viewer (a fork of Waqar Saleem's waqarsaleem.github.io).

Each tool is a single HTML page with no build step. The proof viewer also reads the data files beside it, and loads MathJax from the jsDelivr network to draw its formulas.
