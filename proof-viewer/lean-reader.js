"use strict";

// Lean reader: builds a proof outline from the TEXT of a Lean 4 file.
//
// It does not run Lean. It finds declarations, splits each one into its
// statement and its proof, finds the main steps inside tactic proofs, and links
// a step to another step when its text names it. Because it reads text, it can
// miss a link or invent one; Lean itself would be needed to be sure.
//
// The idea of drawing the dependencies of a chosen theorem, and of telling a
// link in a statement from a link in a proof, follows Lean Atlas
// (https://arxiv.org/abs/2604.16347), which gets them from Lean directly.

const LeanReader = (function () {
  const DECLARATION = /^((?:@\[[^\]]*\]\s*)*)((?:(?:private|protected|noncomputable|nonrec|unsafe|partial|public|meta|scoped|local)\s+)*)(theorem|lemma|def|abbrev|structure|inductive|class|instance|example|axiom|opaque)(?![\p{L}\p{N}_'.])/u;
  const THEOREM_KINDS = ["theorem", "lemma"];
  const CONTINUES = /^(termination_by|decreasing_by|where\b|deriving\b|with\b|\||[)\]}⟩])/;
  const IDENTIFIER = /[\p{L}_][\p{L}\p{N}_'!?]*(?:\.[\p{L}_][\p{L}\p{N}_'!?]*)*/gu;
  const OPENERS = "([{⟨⦃";
  const CLOSERS = ")]}⟩⦄";
  const MAX_LEVEL = 3;

  // Replace comments and the insides of strings with spaces, keeping every
  // character position, so that searches never match inside them.
  function maskLean(source) {
    let chars;
    let position;
    let end;
    let depth;
    let docs;
    chars = source.split("");
    docs = [];
    position = 0;
    function blank(from, to) {
      for (let spot = from; spot < to; spot++) {
        if (chars[spot] !== "\n") {
          chars[spot] = " ";
        }
      }
    }
    while (position < source.length) {
      if (source.startsWith("/-", position)) {
        depth = 1;
        end = position + 2;
        while (end < source.length && depth > 0) {
          if (source.startsWith("/-", end)) {
            depth += 1;
            end += 2;
          } else if (source.startsWith("-/", end)) {
            depth -= 1;
            end += 2;
          } else {
            end += 1;
          }
        }
        if (source.startsWith("/--", position)) {
          docs.push({ start: position, end: end });
        }
        blank(position, end);
        position = end;
      } else if (source.startsWith("--", position)) {
        end = source.indexOf("\n", position);
        if (end < 0) {
          end = source.length;
        }
        blank(position, end);
        position = end;
      } else if (source[position] === "\"") {
        end = position + 1;
        while (end < source.length && source[end] !== "\"") {
          end += source[end] === "\\" ? 2 : 1;
        }
        blank(position + 1, Math.min(end, source.length));
        position = end + 1;
      } else {
        position += 1;
      }
    }
    return { masked: chars.join(""), docs: docs };
  }

  // The first ":=" (or, if asked, a line starting with "|", or "where") that
  // is not inside brackets.
  function findSplit(masked, from, allowPipe, allowWhere) {
    let depth;
    depth = 0;
    for (let spot = from; spot < masked.length; spot++) {
      let char;
      char = masked[spot];
      if (OPENERS.includes(char)) {
        depth += 1;
      } else if (CLOSERS.includes(char)) {
        depth = Math.max(0, depth - 1);
      } else if (depth === 0) {
        if (char === ":" && masked[spot + 1] === "=") {
          return { index: spot, length: 2, kind: "assign" };
        }
        if (allowPipe && char === "|" && /\n[ \t]*$/.test(masked.slice(from, spot))) {
          return { index: spot, length: 0, kind: "pipe" };
        }
        if (allowWhere && masked.startsWith("where", spot) && /\s/.test(masked[spot - 1] || " ") && /\s|$/.test(masked[spot + 5] || " ")) {
          return { index: spot, length: 5, kind: "where" };
        }
      }
    }
    return null;
  }

  // The first ":" outside brackets that is not part of ":=".
  function findColon(masked) {
    let depth;
    depth = 0;
    for (let spot = 0; spot < masked.length; spot++) {
      let char;
      char = masked[spot];
      if (OPENERS.includes(char)) {
        depth += 1;
      } else if (CLOSERS.includes(char)) {
        depth = Math.max(0, depth - 1);
      } else if (depth === 0 && char === ":" && masked[spot + 1] !== "=" && masked[spot - 1] !== ":" && masked[spot + 1] !== ":") {
        return spot;
      }
    }
    return -1;
  }

  function tokensOf(masked) {
    return masked.match(IDENTIFIER) || [];
  }

  // Split the file into top-level commands, then pick out the declarations.
  function readDeclarations(source) {
    let maskedResult;
    let masked;
    let starts;
    let offset;
    let attributesOnly;
    let declarations;
    let namespaces;
    let opens;
    maskedResult = maskLean(source);
    masked = maskedResult.masked;
    starts = [];
    offset = 0;
    attributesOnly = false;
    for (const line of masked.split("\n")) {
      if (/^\S/.test(line) && !CONTINUES.test(line)) {
        if (!attributesOnly) {
          starts.push(offset);
        }
        attributesOnly = /^(@\[[^\]]*\]\s*)+$/.test(line);
      }
      offset += line.length + 1;
    }
    declarations = [];
    namespaces = [];
    opens = [];
    for (let which = 0; which < starts.length; which++) {
      let start;
      let end;
      let text;
      let match;
      let afterKeyword;
      let nameMatch;
      let name;
      let prefix;
      let split;
      let nameEnd;
      let textStart;
      let kind;
      start = starts[which];
      end = which + 1 < starts.length ? starts[which + 1] : source.length;
      text = masked.slice(start, end);
      match = /^namespace\s+(\S+)/.exec(text);
      if (match) {
        namespaces.push(match[1]);
        continue;
      }
      if (/^(section|mutual)\b/.test(text)) {
        namespaces.push("");
        continue;
      }
      if (/^end\b/.test(text)) {
        namespaces.pop();
        continue;
      }
      match = /^open\s+([^\n]*)/.exec(text);
      if (match) {
        for (const opened of match[1].split(/\s+/)) {
          if (/^(in|hiding|renaming|\()/.test(opened)) {
            break;
          }
          if (opened) {
            opens.push(opened);
          }
        }
        // "open X in" can be followed by a declaration in the same command.
        text = text.replace(/^open\s+[^\n]*\bin\b\s*/, (whole) => " ".repeat(whole.length));
        if (!DECLARATION.test(text.trimStart())) {
          continue;
        }
      }
      match = DECLARATION.exec(text.trimStart());
      if (!match) {
        continue;
      }
      kind = match[3];
      afterKeyword = text.length - text.trimStart().length + match[0].length;
      nameMatch = /^\s*([\p{L}_][\p{L}\p{N}_'!?.]*)?/u.exec(text.slice(afterKeyword));
      name = (nameMatch[1] || "").replace(/\.+$/, "");
      nameEnd = afterKeyword + nameMatch[0].length;
      if (kind === "example" || (kind === "instance" && !name)) {
        name = kind + " at line " + (source.slice(0, start).split("\n").length);
      }
      prefix = namespaces.filter((part) => part).join(".");
      if (name.startsWith("_root_.")) {
        name = name.slice(7);
        prefix = "";
      }
      // A comment after the proof belongs to whatever follows it (it is often
      // the next declaration's doc comment), so the declaration stops at its
      // last line of code.
      end = start + text.trimEnd().length;
      text = text.slice(0, end - start);
      split = findSplit(text, nameEnd, THEOREM_KINDS.includes(kind) || kind === "def" || kind === "inductive", !THEOREM_KINDS.includes(kind));
      textStart = start;
      for (const doc of maskedResult.docs) {
        if (doc.end <= start && source.slice(doc.end, start).trim() === "") {
          textStart = doc.start;
        }
      }
      declarations.push({
        kind: kind,
        name: name,
        fullName: prefix && !name.includes(" at line ") ? prefix + "." + name : name,
        namespace: prefix,
        opens: opens.slice(),
        signature: source.slice(start + nameEnd, split ? start + split.index : end).trim(),
        signatureMasked: text.slice(nameEnd, split ? split.index : text.length),
        splitKind: split ? split.kind : "none",
        body: split ? source.slice(start + split.index + split.length, end) : "",
        bodyMasked: split ? text.slice(split.index + split.length) : "",
        bodyColumn: split ? (start + split.index + split.length) - (source.lastIndexOf("\n", start + split.index + split.length - 1) + 1) : 0,
        bodyRow: split ? source.slice(0, start + split.index + split.length).split("\n").length - 1 : 0,
        firstRow: source.slice(0, textStart).split("\n").length - 1,
        leanText: source.slice(textStart, end).trimEnd(),
        line: source.slice(0, start).split("\n").length
      });
    }
    return declarations;
  }

  // Find which declaration a name in the text refers to.
  function makeResolver(declarations) {
    let byName;
    byName = new Map();
    for (const declaration of declarations) {
      byName.set(declaration.fullName, declaration);
    }
    return function resolve(token, from) {
      let prefixes;
      let parts;
      let segments;
      prefixes = [""];
      parts = from.fullName.split(".").slice(0, -1);
      for (let count = parts.length; count > 0; count--) {
        prefixes.push(parts.slice(0, count).join(".") + ".");
      }
      for (const opened of from.opens) {
        prefixes.push(opened + ".");
      }
      segments = token.split(".");
      for (let count = segments.length; count > 0; count--) {
        let candidate;
        candidate = segments.slice(0, count).join(".");
        for (const prefix of prefixes) {
          if (byName.has(prefix + candidate)) {
            return byName.get(prefix + candidate);
          }
        }
      }
      return null;
    };
  }

  function indentOf(line) {
    return line.masked.search(/\S/);
  }

  // Each line remembers its row in the file, so a step knows which lines of
  // the file it covers.
  function makeLines(text, masked, firstColumn, firstRow) {
    let textLines;
    let maskedLines;
    let lines;
    textLines = text.split("\n");
    maskedLines = masked.split("\n");
    lines = [];
    for (let row = 0; row < textLines.length; row++) {
      let pad;
      pad = row === 0 ? " ".repeat(firstColumn) : "";
      lines.push({ text: pad + textLines[row], masked: pad + maskedLines[row], row: firstRow + row });
    }
    return lines;
  }

  // The lines of a tactic block that starts with "by". A tactic on the same
  // line as "by" is moved to the indent of the lines that follow.
  function linesAfterBy(lines) {
    let first;
    let match;
    let rest;
    let next;
    let indent;
    first = lines.findIndex((line) => indentOf(line) >= 0);
    if (first < 0) {
      return null;
    }
    match = /^(\s*)by(?![\p{L}\p{N}_'])/u.exec(lines[first].masked);
    if (!match) {
      return null;
    }
    rest = lines.slice(first + 1);
    if (lines[first].masked.slice(match[0].length).trim() === "") {
      return rest;
    }
    next = rest.find((line) => indentOf(line) >= 0);
    indent = next ? indentOf(next) : match[1].length + 2;
    return [{
      text: " ".repeat(indent) + lines[first].text.slice(match[0].length).trimStart(),
      masked: " ".repeat(indent) + lines[first].masked.slice(match[0].length).trimStart(),
      row: lines[first].row
    }].concat(rest);
  }

  function joinText(lines) {
    return lines.map((line) => line.text).join("\n").replace(/\s+$/, "");
  }

  function joinMasked(lines) {
    return lines.map((line) => line.masked).join("\n");
  }

  // Cut the lines of a split ("cases x with", or a definition by cases) into
  // its branches. Returns the lines before the first branch and the branches.
  function readBranches(lines) {
    let branchIndent;
    let before;
    let branches;
    branchIndent = -1;
    for (const line of lines) {
      if (line.masked.trim().startsWith("|") && (branchIndent < 0 || indentOf(line) < branchIndent)) {
        branchIndent = indentOf(line);
      }
    }
    before = [];
    branches = [];
    for (const line of lines) {
      if (line.masked.trim().startsWith("|") && indentOf(line) === branchIndent) {
        branches.push([line]);
      } else if (branches.length > 0) {
        branches[branches.length - 1].push(line);
      } else {
        before.push(line);
      }
    }
    return { before: before, branches: branches };
  }

  function describeItem(lines) {
    let masked;
    let text;
    let trimmed;
    let keyword;
    let header;
    let headerText;
    let split;
    let colon;
    let nameMatch;
    let names;
    let offset;
    masked = joinMasked(lines);
    text = lines.map((line) => line.text).join("\n");
    trimmed = masked.trimStart();
    offset = masked.length - trimmed.length;
    if (trimmed.startsWith("·") || /^\.\s/.test(trimmed)) {
      return { kind: "part" };
    }
    if (/^(case|next)\b[^\n]*=>/.test(trimmed)) {
      return { kind: "case", tag: "Case " + trimmed.slice(0, trimmed.indexOf("=>")).replace(/^(case|next)\s*/, "").trim() };
    }
    if (trimmed.startsWith("|")) {
      return { kind: "split" };
    }
    if (/^(cases|induction|rcases|match|obtain|rintro|intro|fun)/.test(trimmed) && /\bwith\s*$/.test(trimmed.split("\n")[0]) && readBranches(lines).branches.length > 0) {
      return { kind: "split" };
    }
    keyword = /^(have|haveI|replace|obtain|suffices|calc|show)(?![\p{L}\p{N}_'])/u.exec(trimmed);
    if (!keyword) {
      return { kind: "glue", tag: (/^[\p{L}_][\p{L}\p{N}_'!?]*/u.exec(trimmed) || [""])[0] };
    }
    if (keyword[1] === "calc") {
      return { kind: "leaf", tag: "Calculation", claim: "", names: [] };
    }
    if (keyword[1] === "show") {
      return { kind: "glue", tag: "show" };
    }
    split = findSplit(masked, offset + keyword[0].length, false, false);
    header = masked.slice(offset + keyword[0].length, split ? split.index : masked.length);
    headerText = text.slice(offset + keyword[0].length, split ? split.index : text.length);
    if (!split && keyword[1] === "suffices") {
      nameMatch = /\b(by|from)\b/.exec(header);
      if (nameMatch) {
        headerText = headerText.slice(0, nameMatch.index);
        header = header.slice(0, nameMatch.index);
      }
    }
    colon = findColon(header);
    names = [];
    if (keyword[1] === "obtain") {
      for (const token of tokensOf(colon >= 0 ? header.slice(0, colon) : header)) {
        if (token !== "rfl" && token !== "_") {
          names.push(token);
        }
      }
    } else {
      nameMatch = /^\s*([\p{L}_][\p{L}\p{N}_'!?]*)/u.exec(header);
      if (nameMatch && (colon < 0 || nameMatch[0].length <= colon)) {
        names.push(nameMatch[1]);
      } else if (/^\s*⟨/.test(header)) {
        names = tokensOf(colon >= 0 ? header.slice(0, colon) : header).filter((token) => token !== "_");
      } else {
        names.push("this");
      }
    }
    return {
      kind: "leaf",
      tag: keyword[1] === "obtain" ? "obtain " + names.join(", ") : (keyword[1] === "suffices" ? "suffices" : "have") + (names[0] && names[0] !== "this" ? " " + names[0] : ""),
      claim: colon >= 0 ? headerText.slice(colon + 1).trim().replace(/\s*\n\s*/g, " ") : "",
      names: names,
      nested: split ? makeLines(text.slice(split.index + split.length), masked.slice(split.index + split.length), 0, lines[0].row + text.slice(0, split.index + split.length).split("\n").length - 1) : null
    };
  }

  // Turn a tactic block into steps. "scope" maps the names of earlier steps
  // (hypotheses made by "have" and "obtain") to those steps.
  function readBlock(lines, scope, level, options) {
    let base;
    let items;
    let steps;
    let pending;
    let partNumber;
    base = -1;
    items = [];
    for (const line of lines) {
      let indent;
      indent = indentOf(line);
      if (indent < 0) {
        if (items.length > 0) {
          items[items.length - 1].push(line);
        }
        continue;
      }
      if (base < 0) {
        base = indent;
      }
      if (items.length === 0 || (indent <= base && !line.masked.trim().startsWith("|"))) {
        items.push([line]);
      } else {
        items[items.length - 1].push(line);
      }
    }
    steps = [];
    pending = [];
    partNumber = 0;
    function addStep(tag, claim, ownLines, names, nestedLines) {
      let step;
      let children;
      step = {
        tag: tag,
        leanClaim: claim,
        leanText: joinText(pending.concat(ownLines)),
        masked: joinMasked(pending.concat(ownLines)),
        rows: pending.concat(ownLines).filter((line) => indentOf(line) >= 0).map((line) => line.row),
        links: new Set()
      };
      pending = [];
      for (const token of tokensOf(step.masked)) {
        let head;
        head = token.split(".")[0];
        if (scope.has(head) && !names.includes(head)) {
          step.links.add(scope.get(head));
        }
      }
      if (nestedLines && level < MAX_LEVEL) {
        children = readBlock(nestedLines, new Map(scope), level + 1, options);
        if (children.length > 0) {
          step.steps = children;
        }
      }
      for (const name of names) {
        scope.set(name, step);
      }
      steps.push(step);
    }
    for (const item of items) {
      let about;
      let parts;
      let bulletLines;
      let arrow;
      about = describeItem(item);
      if (about.kind === "glue") {
        if (options.everyTactic) {
          addStep(about.tag, "", item, [], null);
        } else {
          pending = pending.concat(item);
        }
      } else if (about.kind === "leaf") {
        addStep(about.tag, about.claim, item, about.names, about.nested ? linesAfterBy(about.nested) : null);
      } else if (about.kind === "part") {
        partNumber += 1;
        bulletLines = item.slice();
        bulletLines[0] = {
          text: bulletLines[0].text.replace(/^(\s*)[·.]/, "$1 "),
          masked: bulletLines[0].masked.replace(/^(\s*)[·.]/, "$1 "),
          row: bulletLines[0].row
        };
        addStep("Part " + partNumber, "", item, [], bulletLines);
      } else if (about.kind === "case") {
        arrow = item[0].masked.indexOf("=>") + 2;
        bulletLines = [{
          text: " ".repeat(indentOf(item[0]) + 2) + item[0].text.slice(arrow).trimStart(),
          masked: " ".repeat(indentOf(item[0]) + 2) + item[0].masked.slice(arrow).trimStart(),
          row: item[0].row
        }].concat(item.slice(1));
        addStep(about.tag, "", item, [], bulletLines);
      } else {
        parts = readBranches(item);
        pending = pending.concat(parts.before);
        for (const branch of parts.branches) {
          arrow = branch[0].masked.indexOf("=>");
          bulletLines = arrow < 0 ? null : [{
            text: " ".repeat(indentOf(branch[0]) + 2) + branch[0].text.slice(arrow + 2).trimStart(),
            masked: " ".repeat(indentOf(branch[0]) + 2) + branch[0].masked.slice(arrow + 2).trimStart(),
            row: branch[0].row
          }].concat(branch.slice(1));
          addStep(
            "Case " + branch[0].text.trim().replace(/^\|\s*/, "").replace(/\s*=>.*$/, ""),
            "", branch, [], bulletLines && linesAfterBy(bulletLines) ? linesAfterBy(bulletLines) : bulletLines
          );
        }
      }
    }
    if (steps.length === 0) {
      return [];
    }
    if (pending.length > 0) {
      addStep("", "", [], [], null);
      steps[steps.length - 1].qed = true;
    }
    if (!options.everyTactic && steps.length === 1 && steps[0].qed) {
      return [];
    }
    return steps;
  }

  function slug(name) {
    return name.replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "").toLowerCase();
  }

  // Build the proof file for one Lean source. Options:
  //   root         full name of the main theorem (default: the last theorem)
  //   coneOnly     keep only what the main theorem depends on (default true)
  //   everyTactic  make every tactic its own step (default false)
  function build(source, fileName, options) {
    let declarations;
    let resolve;
    let theorems;
    let root;
    let needed;
    let queue;
    let kept;
    let idOf;
    let proof;
    let taken;
    options = Object.assign({ root: "", coneOnly: true, everyTactic: false }, options || {});
    declarations = readDeclarations(source);
    resolve = makeResolver(declarations);
    theorems = declarations.filter((declaration) => THEOREM_KINDS.includes(declaration.kind));
    if (theorems.length === 0) {
      throw new Error("No theorem or lemma was found in " + fileName + ".");
    }
    root = theorems.find((declaration) => declaration.fullName === options.root) || theorems[theorems.length - 1];

    for (const declaration of declarations) {
      declaration.statementRefs = new Set();
      declaration.proofRefs = new Set();
      declaration.mentions = new Set();
      for (const token of tokensOf(declaration.signatureMasked)) {
        let target;
        target = resolve(token, declaration);
        if (target && target !== declaration) {
          declaration.statementRefs.add(target);
        }
      }
      for (const token of tokensOf(declaration.bodyMasked)) {
        let target;
        target = resolve(token, declaration);
        if (target && target !== declaration) {
          declaration.proofRefs.add(target);
        } else if (!target && /^[A-Z][\p{L}\p{N}_']*\./u.test(token)) {
          declaration.mentions.add(token.replace(/\.(mp|mpr|symm|1|2)$/, ""));
        }
      }
    }

    needed = new Set([root]);
    queue = [root];
    while (queue.length > 0) {
      let current;
      current = queue.pop();
      for (const target of [...current.statementRefs, ...current.proofRefs]) {
        if (!needed.has(target)) {
          needed.add(target);
          queue.push(target);
        }
      }
    }
    kept = declarations.filter((declaration) => declaration.kind !== "example" && (!options.coneOnly || needed.has(declaration)));

    proof = {
      format: "structured-proof 0.2",
      title: "Outline of " + fileName,
      generated: { fileName: fileName, root: root.fullName, coneOnly: options.coneOnly, everyTactic: options.everyTactic, reader: "text" },
      leanSource: source,
      checkedWith: "",
      settingTitle: "About this outline",
      setting: [
        "This outline was built from the text of " + fileName + " by the Proof Workbench's Lean reader. The reader did not run Lean: it found the steps and the links between them by reading the file, so a link may be missing or wrong.",
        "The explanations are still to be written. Choose \"Edit explanations\" to write them."
      ],
      definitions: [],
      theorem: { text: "", leanName: root.fullName, leanText: (root.kind + " " + root.name + " " + root.signature).trim() },
      steps: [],
      leftOut: declarations.filter((declaration) => !kept.includes(declaration) && declaration.kind !== "example").map((declaration) => declaration.fullName),
      credits: ""
    };

    idOf = new Map();
    taken = new Set();
    for (const declaration of kept) {
      if (!THEOREM_KINDS.includes(declaration.kind)) {
        let id;
        id = slug(declaration.fullName) || "definition";
        while (taken.has(id)) {
          id += "-2";
        }
        taken.add(id);
        idOf.set(declaration, "def:" + id);
      }
    }
    kept.filter((declaration) => THEOREM_KINDS.includes(declaration.kind) && declaration !== root).concat([root]).forEach((declaration, position) => {
      idOf.set(declaration, String(position + 1));
    });

    function idsOf(targets) {
      return [...targets].filter((target) => idOf.has(target)).map((target) => idOf.get(target));
    }

    function finishSteps(steps, parentId, declaration, path) {
      let result;
      result = [];
      steps.forEach((step, position) => {
        let finished;
        let id;
        id = parentId + "." + (position + 1);
        step.id = id;
        finished = {
          id: id,
          key: declaration.fullName + (options.everyTactic ? "/every/" : "/") + path.concat([position + 1]).join("."),
          tag: step.tag,
          claim: "",
          note: "",
          proof: "",
          leanClaim: step.leanClaim,
          leanText: step.leanText,
          lines: step.rows.length > 0 ? [Math.min(...step.rows), Math.max(...step.rows)] : null,
          uses: []
        };
        if (step.qed) {
          finished.qed = true;
        }
        result.push(finished);
      });
      steps.forEach((step, position) => {
        let declarationLinks;
        declarationLinks = new Set();
        for (const token of tokensOf(step.masked)) {
          let target;
          target = resolve(token, declaration);
          if (target && target !== declaration) {
            declarationLinks.add(target);
          }
        }
        result[position].uses = [...step.links].map((linked) => linked.id).filter((linkedId) => linkedId).concat(idsOf(declarationLinks));
        if (step.steps) {
          result[position].steps = finishSteps(step.steps, step.id, declaration, path.concat([position + 1]));
        }
      });
      return result;
    }

    for (const declaration of kept) {
      let entry;
      let lines;
      let block;
      let inner;
      if (!THEOREM_KINDS.includes(declaration.kind)) {
        proof.definitions.push({
          id: idOf.get(declaration).slice(4),
          key: declaration.fullName,
          term: declaration.name,
          text: "",
          leanName: declaration.fullName,
          leanKind: declaration.kind,
          leanText: declaration.leanText,
          lines: [declaration.firstRow, declaration.firstRow + declaration.leanText.split("\n").length - 1],
          uses: idsOf(new Set([...declaration.statementRefs, ...declaration.proofRefs]))
        });
        continue;
      }
      entry = {
        id: idOf.get(declaration),
        key: declaration.fullName,
        tag: declaration.name,
        claim: "",
        note: "",
        proof: "",
        leanName: declaration.fullName,
        leanClaim: declaration.signature.replace(/^:\s*/, ""),
        leanText: declaration.leanText,
        lines: [declaration.firstRow, declaration.firstRow + declaration.leanText.split("\n").length - 1],
        statementUses: idsOf(declaration.statementRefs),
        uses: idsOf([...declaration.proofRefs].filter((target) => !declaration.statementRefs.has(target))),
        mentions: [...declaration.mentions].slice(0, 40)
      };
      if (declaration === root) {
        entry.qed = true;
      }
      lines = makeLines(declaration.body, declaration.bodyMasked, declaration.bodyColumn, declaration.bodyRow);
      block = declaration.splitKind === "pipe" ? lines : linesAfterBy(lines);
      if (block) {
        inner = readBlock(block, new Map(), 1, options);
        if (inner.length > 0) {
          entry.steps = finishSteps(inner, entry.id, declaration, []);
        }
      }
      proof.steps.push(entry);
    }
    proof.steps.sort((first, second) => Number(first.id) - Number(second.id));
    proof.theorems = theorems.map((declaration) => declaration.fullName);
    return proof;
  }

  return { build: build, readDeclarations: readDeclarations, maskLean: maskLean };
})();

if (typeof module !== "undefined") {
  module.exports = LeanReader;
}
