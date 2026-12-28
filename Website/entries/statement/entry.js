// Entry: statement, a part of a landing page. Fields are described in the catalogue's README.md.
(function () {
  "use strict";
  const { h } = Catalog;
  // A part lies on the page's own ground and takes the width it is given; here that is a small page.
  const lay = (width, ...children) => h("div", { style: `width:${width}px;--tint-color:${Sample.TINT}` }, ...children);
  const still = (node) => { node.inert = true; return node; };

  Catalog.add({
    id: "statement",
    component: "Statement",
    title: "Statement",
    kind: "Page part",
    tags: {"Element": ["Text"]},
    words: ["heading", "headline", "title", "two-tone", "eyebrow", "landing page", "copy"],
    extent: [560, 330],
    source: "Read from an existing landing page; the words and screens are made up",
    added: "2026-12-26",
    lead: "One sentence to remember, and the rest of the thought in the same size, one step back. A word above says what it is about.",
    // On each platform: made as, the part in short, built from, leans on or sets, ours. "Web only" has what an app does instead.
    platforms: {
      ios: ["Web only", "", "A title and a line in the system's text styles, such as largeTitle over body"],
      android: ["Web only", "", "Headline and body of Material 3's type scale"],
      web: ["Custom", "native headings", "A heading with two spans, a paragraph above and a list below", "The browser's own headings and lists", "The two tones, the sizes and the room between them"],
    },
    live: () => lay(560, Statement.create(Sample.words.plan).element),
    states: [
      { label: "For the opening", size: "hero, 42 to 64 pt", make: () => still(lay(560, Statement.create({ ...Sample.words.hero, level: 2 }).element)), extent: [560, 260] },
      { label: "Beside a figure", size: "aside, 26 to 30 pt", make: () => still(lay(380, Statement.create(Sample.words.figures).element)), extent: [380, 240] },
      { label: "Centred", size: "At the end of a page", make: () => still(lay(560, Statement.create({ ...Sample.words.closing, centred: true }).element)), extent: [560, 80] },
    ],
    notes: [
      ["Two tones, one voice", "Both sentences are the same size and weight and belong to one heading, so a screen reader reads one thought. Only the colour says which one to keep."],
      ["The dark ones tell the story", "Read only the ink sentences from top to bottom, and the page still makes sense."],
      ["Answers to doubts", "Under the heading, a short question in ink and its answer in soft. Never more than three."],
      ["It steps back, and can still be read", "The second tone is recede: at least 3 to 1 on the ground and on a panel, which is enough at 24 pt and up. Smaller text stays soft."],
    ],
    values: [
      ["Sizes", "hero 42 to 64, statement 31 to 46, aside 26 to 30 pt", "Pages"],
      ["Second tone", "recede", "Foundations"],
      ["Weight and tracking", "600, −2.2% of the size", "Pages"],
      ["Word above", "strong, tint-ink, 16 pt above the heading", "Foundations"],
      ["Points", "body, 32 pt under the heading, 12 pt apart", "Foundations"],
      ["Longest line of points", "34 em", "Chosen"],
    ],
    code: [
      { title: "Web", note: "Native elements and this system's styles. The live version on this page works this way.", file: "entries/statement/Statement.web.txt" },
    ],
  });
})();
