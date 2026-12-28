// Entry: questions, a part of a landing page. Fields are described in the catalogue's README.md.
(function () {
  "use strict";
  const { h } = Catalog;
  // A part lies on the page's own ground and takes the width it is given; here that is a small page.
  const lay = (width, ...children) => h("div", { style: `width:${width}px;--tint-color:${Sample.TINT}` }, ...children);
  const still = (node) => { node.inert = true; return node; };

  Catalog.add({
    id: "questions",
    component: "Questions",
    title: "Questions",
    kind: "Page part", uses: ["statement"],
    tags: {"Element": ["Text"], "Trigger": ["Press"], "Motion": ["Expand", "Spring"]},
    words: ["faq", "accordion", "disclosure", "questions", "answers", "expand", "landing page"],
    extent: [760, 400],
    source: "Read from an existing landing page; the words and screens are made up",
    added: "2026-12-26",
    lead: "What people ask before they decide. An answer opens in place, and several can stay open.",
    // On each platform: made as, the part in short, built from, leans on or sets, ours. "Web only" has what an app does instead.
    platforms: {
      ios: ["Web only", "", "DisclosureGroup in a List"],
      android: ["Web only", "", "A ListItem with AnimatedVisibility"],
      web: ["Custom", "UI SDK's Accordion", "Accordion of UI SDK, around native buttons in headings", "Opening, its state and its height come from UI SDK", "The rows, the sign and the text"],
    },
    live: () => lay(760, Questions.create({ statement: Sample.words.questions, items: Sample.answers, open: 0 }).element),
    states: [
      { label: "Closed", size: "Rows of 64 pt", make: () => still(lay(760, Questions.create({ statement: Sample.words.questions, items: Sample.answers, still: true }).element)) },
      { label: "One open", size: "The plus turns into a cross", make: () => still(lay(760, Questions.create({ statement: Sample.words.questions, items: Sample.answers, open: 1, still: true }).element)) },
    ],
    notes: [
      ["Cost first", "The question most people have comes first, then doubts, then details."],
      ["Several stay open", "Opening one closes none, so two answers can be compared and nothing jumps away under the finger."],
      ["Findable", "Answers are in the page from the start, and each question is a heading a screen reader can go to."],
      ["Short", "An answer that needs more than three sentences is a page of its own."],
    ],
    values: [
      ["Row", "64 pt, line between, all of it can be pressed", "Pages"],
      ["Question", "strong at 500", "Foundations"],
      ["Answer", "body, soft, at most 40 em", "Foundations"],
      ["Sign", "Turns 45° on the open spring", "Foundations"],
      ["Reduce Motion", "Opens at once", "Chosen"],
    ],
    code: [
      { title: "Web", note: "Vercel's UI SDK for behaviour, still in beta, and this system's styles. The live version on this page works this way.", file: "entries/questions/Questions.web.txt" },
    ],
  });
})();
