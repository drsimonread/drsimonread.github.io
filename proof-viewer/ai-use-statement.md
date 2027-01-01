# How AI was used to make this tool: the chat log

This tool was made in one conversation between Simon Read (St. Mary's College of Maryland) and Claude (Anthropic), in the Claude app, on 2026-12-31 and 2027-01-01. This statement is the log of that conversation.

## How to read this log

- **Simon's messages** are all here, in order. His typing slips and punctuation have been corrected; nothing else in them has been changed, except as the next point says.
- **An early example has been omitted for pedagogical reasons.** The sentences that discuss it have been left out, and each place is marked in square brackets.
- **A short passage that describes ongoing research has been left out** of one of Claude's replies, and the place is marked in square brackets.
- **Claude's replies in the opening discussion** are given in full, without the working notes ("I'll look that up") and the searches behind them. One table has become a list.
- **Claude's later replies** are summarised, and each summary says that it is one. Those replies were long, and most of each was the work itself: writing files, running Lean and testing the page.
- **Models:** Claude Opus 5.6 wrote the replies in the opening discussion. Claude Fable 5.2 wrote everything after it, including every file in this repository and this statement.

## What has been checked, and what has not

- Simon has not edited the code or the text. Nothing Claude produced has yet been reviewed or rewritten by a person.
- Lean compiled both Lean files (Lean v4.38.0-rc2; `pi-transcendental.lean` with Mathlib) with no errors and only Lean's three standard axioms. This check does not depend on Claude's judgement.
- Claude ran the page in a test browser at phone and desktop widths, and ran the Lean reader on four files: the two in this repository and two of Mathlib's.
- No mathematician has reviewed the explanations in the π proof. They are Claude's reading of Mathlib's code and comments.
- The Lean reader works from text and was tested only on files Claude chose, so its links should be treated as suggestions.
- The step checker and the companion program have been tested only with a stand-in for Lean, never with Lean itself. Parts 7 and 8 of the log say more.
- The guides have not been followed on a real computer from start to finish. Part 10 says more.
- The LaTeX paper has been compiled only with a stand-in for Lamport's `pf2` package, never with the package itself. Part 9 says more.
- Mathlib's proof of the Lindemann-Weierstrass theorem, which the π proof quotes, was written by Yuyang Zhao. Whether its author used AI is not known to us.

## 1. The opening discussion

**Simon:** Could you simplify a proof in Lean and make it more hierarchical?

**Claude:** Yes. Paste the proof here or attach the `.lean` file, along with any definitions and lemmas it depends on. If it's in one of your GitHub repositories, just tell me which one.

I'd normally do the following:

- **Structure:** break the proof into a short top-level argument, with named `have` steps (or `calc` blocks) and separate lemmas for anything reusable or deeply nested.
- **Simplification:** remove redundant steps, replace hand-rolled arguments with existing library lemmas, and use automation (`simp`, `omega`, `grind`) where it doesn't hide the idea.
- **Checking:** keep the theorem statement unchanged and try to compile the result here. If I can't get your Lean version running, I'll tell you it's unchecked.

It would also help to know:

1. Which Lean version are you using, and do you use Mathlib? (Your `lean-toolchain` file and `lakefile` would answer both.)
2. Is the aim a proof that people can read and follow, or the shortest one? The two often conflict; since you want it hierarchical, I'll favour readability unless you say otherwise.

**Simon:** I'm interested in whether proofs like that of the Riemann hypothesis can be made more readable and usable, using the AIs that found it, so humans can check it more easily and reuse parts of it in their own proofs.

**Claude:** Yes, and it has already started, though so far the proofs have become much shorter faster than they have become understandable. (I should say that Claude was involved in one of these proofs, so discount my enthusiasm accordingly.)

**What has happened**

- **Size:** Alpöge's November release ran to about 17.4 million lines (reference 1). Five days later, an Anthropic researcher put out two shorter versions: a compact one of 76,000 lines and a "readable" one of 300,000 (reference 2).
- **Method:** one analysis found that pruning explains almost none of the condensed community version, because nearly all of the earlier code was in use (reference 1). In other words, it had to be rewritten.
- **Reuse:** that version keeps a general library apart from the proof-specific part (reference 1), so you could study or borrow from the library alone. The Lean community's clean-up is aiming for something like Mathlib quality (reference 3).
- **A second proof:** OpenAI's December proof of the extended hypothesis came with a 145-page manuscript as well as Lean code (reference 4).

**What is still missing**

Lean's checkers have settled correctness about as firmly as anything can be, provided the theorem is stated properly. Understanding is another matter: the condensed version's README said that no mathematician had read it all the way through (reference 1).

**What I think would help**

1. **Layers:** a one-page argument, then perhaps 10 to 20 named key lemmas, then the details. Humans check the top layers and Lean checks the rest.
2. **General lemmas:** state each one as widely as is useful, not just as this proof needs it. This matters most for reuse.
3. **Linked prose:** tie each paragraph to its Lean declaration, so that the explanation can't quietly drift from the proof.
4. **Better targets:** length is easy to score automatically, but readability and reusability are not. Optimise for length alone and you get "golfed" proofs, which are short and often harder to read.

BEWARE: an AI's explanation can be fluent and wrong even when the proof is right. Lean doesn't check the prose, so experts still must.

The finder needn't be the explainer, either: once a proof is in Lean, any AI can restructure it, and the checker catches logical mistakes. If you'd like to try this, I could take one lemma from the condensed library and rewrite it in this layered style. Would you prefer that, or a proof of your own?

**Simon:** So my hierarchical Lean tool would help navigate these proofs?

**Claude:** Yes, if it's what I think it is, though I can't find the tool itself. The nearest things I found are the "proof-viewer" student projects in your COSC 480 notes, listed beside Lamport's "How to Write a 21st Century Proof" (reference 5). So I'm assuming a viewer that shows a proof as an outline you can expand level by level; correct me if yours does something else.

**Where it would help**

- **Reading top down:** you'd see the main argument first and open only the steps you doubt.
- **Checking:** each step would show its exact Lean statement, so you could judge whether the step makes sense and leave its proof to Lean.
- **Reuse:** for any lemma, it could show what it depends on and what uses it, which is what you need to know before borrowing it.

**Where it would struggle**

- **It can't create a hierarchy that isn't there.** Lean records which lemmas depend on which, but not which ones matter. One audit of the original proof found over 800,000 declarations upstream of the main results, nearly all with no recorded meaning (reference 6). Folding that up gives you a tidy view of a muddle.
- **Dependencies form a graph, not a tree.** A lemma used in 50 places needs one home and 49 links.
- **Scale:** it would have to load levels on demand. The condensed version, with about 26,000 declarations (reference 1), is a far better starting point than the original.

So the tool needs a partner: an AI proposes the layers, names and summaries; Lean checks any restructured proof; and the viewer shows both, clearly marking which text is only the AI's explanation. The new part, I suspect, is the combination, since dependency graphs for Lean already exist. I haven't checked for rival tools, so do that before claiming novelty.

Simon-sized first step: try it on one key lemma and the few levels beneath it, then see whether a mathematician can explain the argument back to you.

Where does the tool live, or is it still an idea? If it exists, point me to it and I'll look at what it would need to handle that lemma.

**Simon:** The tool doesn't exist yet; I have simply proposed it as a way of implementing Lamport's view of modern proofs. Your point about linking lemmas that are used later is useful and changes my view of the tool slightly. Do you think it could be written in a 4-credit independent study, or would it require an SMP or two, or should I write it myself?

**Claude:** I'd call it one SMP, with you writing a small prototype first. An independent study could manage a useful piece, but not the whole tool.

**The gap is smaller than I thought**

A quick search turned up two close relatives (I've read only summaries of them):

- **Lean Atlas** already covers much of my point about linking lemmas: pick a theorem, and it lays out everything that theorem relies on, in a web viewer (reference 7).
- **Paperproof** works inside a single proof, showing how the goals and hypotheses change at each step (reference 8).

Neither seems to do what Lamport wants: one numbered hierarchy running from the main argument down to the smallest step, readable at any depth. That's your niche, and building on Lean Atlas may save a lot of work.

**How I'd divide it**

- **You:** the data format, and one proof laid out by hand in Lamport's style.
- **Independent study (4 credits):** a web viewer that reads that format, with expanding steps and linked lemmas.
- **SMP (8 credits):** the viewer, plus extracting the hierarchy from Lean and testing it on readers.
- **Second SMP (another student):** AI-proposed layers and summaries, and scaling to something like the Riemann proof.

**Why not leave it all to students?**

- **Extraction is the hard part.** It means "metaprogramming" in Lean (writing Lean code that inspects Lean proofs), which is a lot to learn on top of Lean itself.
- **Few students will know Lean yet.** COSC 480 doesn't run until Spring 2028, so an SMP in 2028-29 could recruit from it. The viewer needs only web skills, so it could start sooner.
- **Students graduate, but Lean keeps changing.** Someone has to maintain the tool, and that will be you.

[A short passage here has been left out because it describes ongoing research.]

[Claude then offered to lay out one small proof by hand in Lamport's style, with a bare-bones viewer to go with it. That example has been omitted for pedagogical reasons.]

**Simon:** [A sentence about the omitted example has been left out.] I guess I should learn MathJax or relearn LaTeX. Can you make me a text copy of this chat that I can forward to my colleague?

**Simon:** Actually, include a citation to the free version of Lamport's paper.

**Claude:** The text copy is ready to forward: `lean-proof-tool-chat.txt`. It includes a link to the free version of Lamport's paper on Microsoft Research's site, along with the journal details and the other sources we used.

[Three notes on what the copy covered have been left out; one of them discussed the omitted example.]

**LaTeX or MathJax?** Relearn LaTeX's maths notation, and you'll have most of MathJax too: MathJax displays that same notation on web pages. You needn't relearn the rest of LaTeX (document classes, packages, page layout) for a web viewer. Lamport also wrote a LaTeX package, `pf2`, for typesetting structured proofs, which would be handy if you want your hand-made proof on paper. As far as I know, MathJax can't run it, so the viewer would have to do the numbering and indenting itself.

[Claude offered again to draft the example proof and a bare-bones viewer.]

## 2. The first viewer and the π proof

From here on, Claude's replies are summarised.

**Simon:** Yes, do that. I think we can do this "in public", as it's something I don't care about enough to be disturbed if someone else finished it. We'll start a repo for it later.

**Claude (summary):** Claude wrote the example proof in Lean and checked it in Lean's online editor, laid it out as numbered steps in Lamport's style, and wrote the first viewer: one web page that shows a proof file as steps that open level by level. [That example has been omitted for pedagogical reasons.]

**Simon:** Can you try a proof that π is transcendental? You may find a proof in Mathlib; you don't need to go into Lean's definition of the reals and their functions. My colleague attempted this in HOL but wasn't successful, owing to his limited experience with automated proof.

**Claude (summary):** Claude found that Mathlib already proves the Lindemann-Weierstrass theorem and, from it, that π is transcendental. It wrote `pi-transcendental.lean`, which derives the result in named steps on top of Mathlib, and checked it in Lean's online editor: no errors, and only Lean's three standard axioms. It then laid the proof out in the viewer, with the hard part left as a step that cites Mathlib.

**Simon:** [Simon asked for the early example to be removed from the viewer. It has been omitted for pedagogical reasons.]

**Claude (summary):** Claude removed that example and its files, leaving the π proof as the viewer's only example.

**Simon:** Can you add "the hard part" to your structured proof? Again, there's no need to go into too much detail, and you can crib it from Mathlib with appropriate citations.

**Claude (summary):** Claude read Mathlib's Lean proof of the Lindemann-Weierstrass theorem and opened the hard step into two levels: the Hermite-Lindemann theorem, and beneath it the Lindemann-Weierstrass theorem in eight steps. Each of those steps quotes the lines of Mathlib it summarises, and the proof file names Mathlib's author (Yuyang Zhao), its source (Jacobson's "Basic Algebra I") and its licence. Lean checked the longer file again.

## 3. Putting it on the web

**Simon:** What is the proof viewer written in? Can it simply be posted to my GitHub page and run (that is, HTML and JavaScript), or does it require more of an engine?

**Claude (summary):** Claude answered that the viewer is plain HTML, CSS and JavaScript with no build step, so GitHub Pages can serve it as it is. It reads its proof file from the same folder and loads MathJax from another server to draw the formulas.

**Simon:** Post it to my GitHub Pages along with the other tools. We'll check a version into a public repo tomorrow. I want my colleague to see a draft version (and to play with it myself, though I don't understand the proof). There are citations in there?

**Simon:** Can you make the licence part of the app?

**Claude (summary):** Claude added the viewer to Simon's GitHub Pages site through two pull requests, marked it as a draft, and added a section to the page that names Mathlib's licence and shows its text. It confirmed that the citations were there, and opened the live page in a browser to check that the proof, the formulas and the licence all loaded.

**Simon:** That's an excellent start. I hope the prototype impresses my colleague!

**Simon:** I wanted my colleague to see what I mean as soon as possible. It being New Year's Eve, I shouldn't be working, but the start of this conversation got me excited. I also have something to show students: a starting point that works. Does this bring anything Atlas does not?

**Claude (summary):** Claude compared the viewer with Lean Atlas. Atlas takes its graph of declarations from Lean itself, automatically, and leaves Mathlib out; it has no prose. The viewer adds the hierarchy inside a proof, explanations in words beside each step, and a deliberate place to stop. Claude said that Atlas does the linking better, and that the two ideas fit together.

**Simon:** Would an AI be able to write the descriptions of what a proof stage does incrementally, starting from the simplest?

**Claude (summary):** Claude answered yes in principle: work from the smallest steps upwards, so that each description can rest on the ones beneath it, and test each description by turning it back into Lean. It repeated that nothing checks the words themselves.

## 4. Student projects and a talk

**Simon:** Make notes on what two SMPs might do, one by a MATH or MATH/COSC double major and one by a COSC major. Could I get a 1,2..3 talk out of what we have, maybe plus a little bit?

**Simon:** The talks last from 12:03 to 12:34 at most. They're aimed at a general mathy audience of undergraduates, with faculty also attending. Make a note of this venue, the CCSCs, SIGCSE, the MAA sectionals and some formal verification venues in instructions for Claude, for me to paste in later. Start a new section if you'd like.

**Claude (summary):** Claude wrote a private document of notes on two student projects and a talk, and a list of venues for Simon's own instructions. None of that is in this repository.

## 5. The workbench

**Simon:** Can you prototype a version of the proof viewer that reads a Lean proof and puts it into the JSON file, to allow mathematicians to fill in the explanations, and also make links between lemmas to make the proofs more DAG-like, as I assume Atlas treats them? Credit Atlas if you feel that appropriate.

**Simon:** I'd like this tool to be useful in teaching Lean proofs in MATH 200 and MATH 281.

**Simon:** What model is this using?

**Claude (summary):** Claude said that it was Claude Fable 5.2.

**Simon:** Finish your work. I just wanted to check we were using Fable.

**Claude (summary):** Claude wrote the Lean reader (`lean-reader.js`), which builds an outline from the text of a Lean file without running Lean, and turned the viewer into the workbench: fields for writing explanations and links, a map of which step uses which, and saving and re-opening of proof files. For teaching it added a small example in core Lean (`even-numbers.lean`, checked in Lean's online editor) and an option that makes every tactic a step. It tested the reader on the two example files and on Mathlib's Lindemann-Weierstrass file, and credited Lean Atlas for the ideas taken from it.

## 6. The repository and this statement

**Simon:** Can we start a repo for the versions of the tool? Start it locally first, and I will provide a public GitHub repo for it when I can get to my Mac. Include the first version.

**Claude (summary):** Claude made this repository, with the viewer as version 0.1 and the workbench as version 0.2. It pointed out that the commits were in Claude's name and asked whose name Simon wanted on them.

**Simon:** At the moment they're yours. I think it's been built with four prompts from me, and I haven't even checked your code!

**Claude (summary):** Claude left the commits in its own name and offered to add a statement of how AI was used.

**Simon:** Add one now and link it in the tool. I want to be honest about my use of AI, especially since I use it so extensively.

**Claude (summary):** Claude wrote the first AI use statement, on the template Simon gives his students, and showed it at the foot of the page (version 0.2.1).

## 7. Checking a step with Lean

**Simon:** Can you extend the tool so that a user can propose and check a Lean proof step and get Lean errors back? Would this be easier to write in a server-hosted framework?

**Simon:** The AI use statement should be the chat log without the [early] example, but put in that an early example has been omitted for pedagogical reasons. Also clean up my English a bit, fixing typos and punctuation.

**Claude (summary):** Claude taught the reader which lines of the file each step covers, and added a box to each step where its Lean can be changed. The page puts the change into the whole file and either opens it in the Lean playground or sends it to a Lean checker, whose messages it shows on the steps they belong to (version 0.3). It answered that checking does need Lean running somewhere, and that a server is the easier place. It then rewrote this statement as the chat log.

What was and was not tested in this part:

- Claude tested the new box in a test browser with stand-in replies written in the form Lean prints its messages. No real Lean checker has been connected to it.
- Claude opened one deliberately broken step in the Lean playground. Lean reported the error on the line the page had predicted.
- Claude tried to test Lean compiled to run inside the browser. An automatic safety check on Claude's own tools stopped that test, so that route is untested and is not in the tool.

## 8. The companion and the paper

**Simon:** [Simon said that he would have to check what the statement said about his ongoing research.]

**Claude (summary):** Claude quoted the one sentence concerned.

**Simon:** Replace this discussion with a bracketed section saying it describes ongoing research.

**Claude (summary):** Claude replaced the passage with a bracketed note, in the statement and in the repository's history, which had not yet been made public.

**Simon:** Would it be possible to add local support to the workbench to save annotated proofs and use a local installation of Lean?

**Claude (summary):** Claude answered yes: a small program on the reader's own computer could serve the page, save proof files into a folder and run the Lean installed there. It pointed out that such a program must answer only to its own page, because a Lean file can run programs, and that students would each need Lean installed.

**Simon:** Yes. Build the companion; also add the feature to export the results in a Lamport-style paper in Markdown and PDF, if that doesn't blow up the browser's JavaScript.

**Claude (summary):** Claude wrote the companion (`proof-companion.py`, in Python with no added libraries) and joined the workbench to it: the page lists the folder's Lean files and proof files, saves proof files and papers there, and sends each check to the local Lean. It added the paper: the proof set out with Lamport's step names, saved as Markdown or shown as a page that the browser prints or saves as a PDF, so the page needs no PDF library (version 0.4).

What was and was not tested in this part:

- Lean could not be installed where Claude works. Claude tested the companion with a stand-in program that answers as Lean does for one kind of error. The companion has never run Lean itself, so the command it uses to run Lean (`lean --json --stdin`, through `lake env` inside a Lean project) is unproven.
- Claude checked that the companion refuses a request with no token, from another page or under another host name, a file outside the folder, and any attempt to save a `.lean` file.
- Claude tested the paper on both examples at phone and desktop widths, and read the Markdown and two pages of the PDF by eye. No one has checked the PDF with a screen reader.

## 9. The paper in Lamport's own LaTeX

**Simon:** I don't have Lean yet. Perhaps we should add output in Leslie Lamport's own LaTeX?

**Claude (summary):** Claude read the documentation of Lamport's `pf2` package and added a third form of the paper: LaTeX source in which `pf2` numbers and indents the steps (version 0.5). It also corrected the way the papers name a definition.

What was and was not tested in this part:

- Claude could not fetch `pf2.sty` where it works, so the LaTeX has never been compiled with Lamport's package. Claude compiled both examples, with and without Lean code, using a stand-in that defines the same five commands, with XeLaTeX and pdfLaTeX. That shows the source is well-formed LaTeX; it does not show how `pf2` lays it out.
- LuaLaTeX could not load its fonts where Claude works, so it is untested.

## 10. Guides, a name and the website

**Simon:** Can you add a step-by-step set of instructions for setting up the companion environment for all three platforms? Add links to these in the ... whatever we're calling this tool now. A separate set of instructions for each platform, not a combined one. Use the usual formatting. Brand the tool appropriately without losing its clean look. This version can be pushed to GitHub Pages, and I will check it as soon as I can. I am impressed by your work. I have been thinking about a tool like this for 20 years.

**Simon:** Actually, also add step-by-step instructions for using the tool for various use cases. I'm sure it is sufficiently complex by now that it is not intuitive.

**Claude (summary):** Claude wrote nine guides in the house style Simon uses for his students: five on using the tool (reading a proof, making an outline from a Lean file, changing and checking a step, making a paper, and preparing a proof for a class) and three on setting up the companion, one each for macOS, Windows and Linux, with a contents page. Each is kept as Markdown and built into a web page and a PDF by Simon's shared converters. Claude named the tool the "Proof Workbench", added a line to the page's header with that name, Simon's and the College's, linked the guides from the page, and put this version on Simon's website (version 0.6).

What was and was not tested in this part:

- Claude read the current official instructions for installing Lean before writing the setup guides, and took the commands from them.
- No guide has been followed on a real computer from start to finish. Claude has no Mac or Windows computer, and could not install Lean on the Linux computer it works on. The setup guides say so on their first page.
- The guides on using the tool were written from the page's own code, and their button names were checked against it. Claude checked that every guide opens at phone width and that no link between them is broken.
- The College's logo is not used: it may only be used from the College's own files, which Claude did not have, and the page says that it is not an official publication of the College.

## References for the opening discussion

1. "Pruned or Rewritten? Tracing Declarations Across Three Versions of a 17-Million-Line Lean Proof of the Riemann Hypothesis, Based on Eduinformatics", arXiv:2611.38669, 2026. [The paper on arXiv](https://arxiv.org/pdf/2611.38669)
2. "Alpöge's proof of the Riemann hypothesis", Wikipedia. [The Wikipedia article](https://en.wikipedia.org/wiki/Alp%C3%B6ge%27s_proof_of_the_Riemann_hypothesis)
3. Lean community, "riemann-hypothesis", GitHub repository. [The repository](https://github.com/leanprover-community/riemann-hypothesis)
4. M. Rubinstein, "OpenAI's proof of the Extended Riemann Hypothesis", University of Waterloo, 2026. [Rubinstein's page](https://www.math.uwaterloo.ca/~mrubinst/openai_erh/)
5. L. Lamport, "How to Write a 21st Century Proof", Journal of Fixed Point Theory and Applications, vol. 11, pp. 43-63, 2012, doi: 10.1007/s11784-012-0071-6. [The free version from Microsoft Research](https://microsoft.com/en-us/research/wp-content/uploads/2016/12/How-to-Write-a-21st-Century-Proof.pdf)
6. "Recombining earlier mathematics in an AI-assisted proof: The Alpöge-Claude Lean proof of the Riemann hypothesis", arXiv:2612.00887, 2026. [The paper on arXiv](https://arxiv.org/pdf/2612.00887)
7. "Lean Atlas: An Integrated Proof Environment for Scalable Human-AI Collaborative Formalization", arXiv:2604.16347, 2026. [The paper on arXiv](https://arxiv.org/pdf/2604.16347)
8. "Paperproof: A new proof interface for Lean 4", Lean package page. [The package page](https://reservoir.lean-lang.org/@Paper-Proof/paperproof)
