// Entry: bar figures, a part of a landing page. Fields are described in the catalogue's README.md.
(function () {
  "use strict";
  const { h } = Catalog;
  // A part lies on the page's own ground and takes the width it is given; here that is a small page.
  const lay = (width, ...children) => h("div", { style: `width:${width}px;--tint-color:${Sample.TINT}` }, ...children);
  const still = (node) => { node.inert = true; return node; };
  const figures = () => BarFigures.create({ title: "One loaf, eight hours", rows: Sample.rows, source: "The plan of a loaf in a warm kitchen." }).element;

  Catalog.add({
    id: "bar-figures",
    component: "BarFigures",
    title: "Bar figures",
    kind: "Page part",
    tags: {"Element": ["Container"]},
    words: ["chart", "bars", "comparison", "numbers", "figure", "data", "landing page"],
    extent: [560, 280],
    source: "Read from an existing landing page; the words and screens are made up",
    added: "2026-12-26",
    lead: "A few amounts beside each other, and one of them is the point. The number stands next to its bar, so nothing has to be read off an axis.",
    // On each platform: made as, the part in short, built from, leans on or sets, ours. "Web only" has what an app does instead.
    platforms: {
      ios: ["Web only", "", "Swift Charts: Chart with BarMark"],
      android: ["Web only", "", "Bars drawn with Canvas, since Material 3 has no charts"],
      web: ["Custom", "a native description list", "A figure with a description list, so every number is text", "The browser's own list semantics", "The bars and the panel"],
    },
    live: () => lay(560, figures()),
    states: [
      { label: "Three rows", size: "The first row is the point", make: () => still(lay(560, figures())) },
      { label: "On a phone", size: "The name goes above its bar", make: () => still(lay(360, figures())), extent: [360, 380] },
    ],
    notes: [
      ["One bar has the tint", "The rest are quiet. If two rows matter, make two figures."],
      ["Bars start at zero", "Lengths are true to the numbers, the longest fills the width."],
      ["Say where it is from", "A line under the bars names the source and how it was measured. Without one, leave the figure out."],
    ],
    values: [
      ["Bar", "10 pt high, a continuous capsule", "Chosen"],
      ["Rows", "16 pt apart; the name has 120 pt", "Chosen"],
      ["Text", "control; the title and source small", "Foundations"],
      ["Colour", "tint-color for the point, line for the rest", "Foundations"],
      ["Panel", "surface, corner 40 pt, padding 32 pt", "Pages"],
    ],
    code: [
      { title: "Web", note: "Native elements and this system's styles. The live version on this page works this way.", file: "entries/bar-figures/BarFigures.web.txt" },
    ],
  });
})();
