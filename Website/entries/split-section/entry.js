// Entry: split section, a part of a landing page. Fields are described in the catalogue's README.md.
(function () {
  "use strict";
  const { h } = Catalog;
  // A part lies on the page's own ground and takes the width it is given; here that is a small page.
  const lay = (width, ...children) => h("div", { style: `width:${width}px;--tint-color:${Sample.TINT}` }, ...children);
  const still = (node) => { node.inert = true; return node; };

  Catalog.add({
    id: "split-section",
    component: "SplitSection",
    title: "Split section",
    kind: "Page part", uses: ["segmented", "statement"],
    tags: {"Element": ["Container"], "Trigger": ["Press", "Scroll"], "Motion": ["Rise"]},
    words: ["section", "hero", "split", "alternate", "compare", "before", "after", "panel", "landing page"],
    extent: [880, 640],
    source: "Read from an existing landing page; the words and screens are made up",
    added: "2026-12-26",
    lead: "Words on one side and the thing itself on the other. The next one changes sides. With two views, a switch under the picture turns once by itself to show that it can.",
    // On each platform: made as, the part in short, built from, leans on or sets, ours. "Web only" has what an app does instead.
    platforms: {
      ios: ["Web only", "", "One screen per point in a TabView with .page"],
      android: ["Web only", "", "HorizontalPager with one point per page"],
      web: ["Custom", "native sections", "A section with the statement, a figure, and the segmented control of this system for two views", "UI SDK, through the segmented control", "The layout, the panels and the arrival"],
    },
    live: () => lay(880, SplitSection.create({ statement: Sample.words.plan, side: "start", views: [["Warm kitchen", Sample.phone("plan")], ["Cold kitchen", Sample.phone("plan", "cold")]] }).element),
    states: [
      { label: "Opening", size: "The picture on a panel, one action", make: () => still(lay(880, SplitSection.create({ statement: { ...Sample.words.hero, level: 2 }, actions: [Sample.get()], meta: "Free \u00b7 iPhone and Apple Watch", picture: Sample.phone("today"), panel: "picture" }).element)), extent: [880, 690] },
      { label: "The dark one", size: "At most once on a page", make: () => still(lay(880, SplitSection.create({ statement: Sample.words.system, panel: "whole", picture: FeatureGrid.create({ kind: "tiles", items: Sample.tiles }).element }).element)), extent: [880, 400] },
      { label: "On a phone", size: "Words first, whatever the side", make: () => still(lay(400, SplitSection.create({ statement: Sample.words.timer, side: "start", picture: Sample.phone("timer") }).element)), extent: [400, 960] },
    ],
    notes: [
      ["One point per part", "One statement, at most three points and one picture. A second point is a second part."],
      ["Sides change, order does not", "The words come first in the page's order on either side, so a phone and a screen reader get them first."],
      ["The switch turns once", "1.6 s after the picture is seen it shows the second view, unless you were faster. With Reduce Motion it waits for you."],
      ["Dark by scheme, not by hand", "The dark part sets the colour scheme for what is in it, and every colour brings its dark twin. On a dark page it is a raised panel instead."],
    ],
    values: [
      ["Columns", "Two of one width, 64 pt apart; one under 47 rem of room", "Pages"],
      ["Panel", "surface, corner 40 pt", "Pages"],
      ["Action", "32 pt under the words; the small line 16 pt under it", "Foundations"],
      ["Switch", "soft, 36 pt, 24 pt under the picture", "Foundations"],
      ["Arriving", "24 pt up, 70 ms from one line to the next", "Pages"],
    ],
    code: [
      { title: "Web", note: "Native elements and this system's styles. The live version on this page works this way.", file: "entries/split-section/SplitSection.web.txt" },
    ],
  });
})();
