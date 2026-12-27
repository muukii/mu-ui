// Entry: feature grid, a part of a landing page. Fields are described in the catalogue's README.md.
(function () {
  "use strict";
  const { h } = Catalog;
  // A part lies on the page's own ground and takes the width it is given; here that is a small page.
  const lay = (width, ...children) => h("div", { style: `width:${width}px;--tint-color:${Sample.TINT}` }, ...children);
  const still = (node) => { node.inert = true; return node; };

  Catalog.add({
    id: "feature-grid",
    component: "FeatureGrid",
    title: "Feature grid",
    kind: "Page part",
    tags: {"Element": ["Container"]},
    words: ["features", "grid", "tiles", "icons", "cards", "bento", "landing page"],
    extent: [760, 340],
    source: "Read from an existing landing page; the words and screens are made up",
    added: "2026-12-26",
    lead: "Several small things of equal weight, three to a row. With pictures for what has to be seen, as tiles for what only has to be known.",
    // On each platform: made as, the part in short, built from, leans on or sets, ours. "Web only" has what an app does instead.
    platforms: {
      ios: ["Web only", "", "LazyVGrid, or a List of Labels for tiles"],
      android: ["Web only", "", "LazyVerticalGrid, or ListItems for tiles"],
      web: ["Custom", "native articles", "Articles with a heading each", "The browser's own headings", "The frames, the tiles and the grid"],
    },
    live: () => lay(760, FeatureGrid.create({ items: Sample.features() }).element),
    controls: [
      { name: "Kind", options: [["Pictures", "pictures"], ["Tiles", "tiles"]], value: "pictures", apply: (box, kind) => box.replaceChildren(FeatureGrid.create({ kind, items: kind === "tiles" ? Sample.tiles : Sample.features() }).element) },
    ],
    states: [
      { label: "Pictures", size: "The screen runs out of the frame", make: () => still(lay(760, FeatureGrid.create({ items: Sample.features() }).element)) },
      { label: "Tiles", size: "A sign and a name", make: () => still(lay(560, FeatureGrid.create({ kind: "tiles", items: Sample.tiles }).element)), extent: [560, 150] },
    ],
    notes: [
      ["Equal weight", "No item is larger. What deserves more room gets a split section."],
      ["The picture runs out below", "A phone starts inside the frame and is cut at its edge, so its top half is large enough to read."],
      ["Name, then one line", "The line says what you get from it, not how it works."],
      ["Tiles for the known", "Things people already know from their phone need only a sign and a name."],
    ],
    values: [
      ["Columns", "Three, two under 47 rem; pictures one under 34, tiles under 25", "Pages"],
      ["Gaps", "24 pt between pictures, 48 pt between rows; tiles 12 pt", "Foundations"],
      ["Picture", "Square, surface, corner 22 pt", "Foundations"],
      ["Tile", "fill, corner 22 pt; the sign 14 pt, 8 pt in", "Foundations"],
      ["Text", "strong and small", "Foundations"],
    ],
    code: [
      { title: "Web", note: "Native elements and this system's styles. The live version on this page works this way.", file: "entries/feature-grid/FeatureGrid.web.txt" },
    ],
  });
})();
