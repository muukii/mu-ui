// Entry: site footer, a part of a landing page. Fields are described in the catalogue's README.md.
(function () {
  "use strict";
  const { h } = Catalog;
  // A part lies on the page's own ground and takes the width it is given; here that is a small page.
  const lay = (width, ...children) => h("div", { style: `width:${width}px;--tint-color:${Sample.TINT}` }, ...children);
  const still = (node) => { node.inert = true; return node; };
  const footer = () => SiteFooter.create({ ...Sample.footer, mark: Sample.mark(), onSelect: (href, event) => event.preventDefault() }).element;

  Catalog.add({
    id: "site-footer",
    component: "SiteFooter",
    title: "Site footer",
    kind: "Page part",
    tags: {"Element": ["Navigation"]},
    words: ["footer", "links", "legal", "imprint", "landing page"],
    extent: [760, 300],
    source: "Read from an existing landing page; the words and screens are made up",
    added: "2026-12-26",
    lead: "Who made it, where else to go, and what has to be said. Quiet, and the only part that touches both sides of the window.",
    // On each platform: made as, the part in short, built from, leans on or sets, ours. "Web only" has what an app does instead.
    platforms: {
      ios: ["Web only", "", "A section at the end of Settings, in a Form"],
      android: ["Web only", "", "The last group of a settings list"],
      web: ["Custom", "a native footer", "A footer with a nav for each group", "The browser's own links", "The layout"],
    },
    live: () => lay(760, footer()),
    states: [
      { label: "With room", size: "Its own words get twice the width", make: () => still(lay(760, footer())) },
      { label: "On a phone", size: "Links in two columns", make: () => still(lay(380, footer())), extent: [380, 400] },
    ],
    notes: [
      ["No tint", "Nothing here is meant to pull. The action was just above."],
      ["Real links", "Every line is a link of its own, 28 pt high with a mouse and 44 with a finger."],
      ["What has to be said", "Legal lines are small, but at full contrast of soft."],
    ],
    values: [
      ["Ground", "fill, over the whole width", "Foundations"],
      ["Padding", "64 pt", "Foundations"],
      ["Text", "small; the name strong", "Foundations"],
      ["Links", "28 pt high, 44 with a finger", "Foundations"],
    ],
    code: [
      { title: "Web", note: "Native elements and this system's styles. The live version on this page works this way.", file: "entries/site-footer/SiteFooter.web.txt" },
    ],
  });
})();
