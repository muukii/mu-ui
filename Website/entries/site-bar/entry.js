// Entry: site bar, a part of a landing page. Fields are described in the catalogue's README.md.
(function () {
  "use strict";
  const { h } = Catalog;
  // A part lies on the page's own ground and takes the width it is given; here that is a small page.
  const lay = (width, ...children) => h("div", { style: `width:${width}px;--tint-color:${Sample.TINT}` }, ...children);
  const still = (node) => { node.inert = true; return node; };
  function bar(floating, { quiet = false, speed } = {}) {
    const made = SiteBar.create({ name: "Loaf", mark: Sample.mark(), links: [["Plan", "#sample"], ["Bake", "#sample"], ["Questions", "#sample"]], action: Sample.get("row"), floating, still: quiet, speed, onSelect: (href, event) => event.preventDefault() });
    const box = lay(760, made.element);
    box.bar = made;
    return box;
  }

  Catalog.add({
    id: "site-bar",
    component: "SiteBar",
    title: "Site bar",
    kind: "Page part",
    tags: {"Element": ["Navigation"], "Trigger": ["Scroll"], "Motion": ["Slide", "Spring"]},
    words: ["bar", "header", "navigation", "sticky", "floating", "glass", "scroll", "capsule", "landing page"],
    extent: [760, 72],
    source: "Read from an existing landing page; the words and screens are made up",
    added: "2026-12-26",
    lead: "At the top it is part of the page. Once the page moves, it draws in to a floating capsule and lets the page through. Open the sample page and scroll to see it.",
    // On each platform: made as, the part in short, built from, leans on or sets, ours. "Web only" has what an app does instead.
    platforms: {
      ios: ["Web only", "", "NavigationStack and .toolbar, which float and show glass by themselves"],
      android: ["Web only", "", "TopAppBar with a scroll behaviour"],
      web: ["Custom", "a native header and nav", "A header with native links, and the button of this system", "The browser's own links and scrolling", "The drawing in, the glass and the edge"],
    },
    live: ({ speed }) => bar(true, { speed }),
    controls: [
      { name: "Page", options: [["At the top", false], ["Scrolled", true]], value: true, apply: (box, floating) => box.bar.setFloating(floating) },
    ],
    states: [
      { label: "At the top", size: "As wide as the page", make: () => still(bar(false, { quiet: true })) },
      { label: "Floating", size: "700 pt at most, 12 pt from the top", make: () => still(bar(true, { quiet: true })) },
    ],
    notes: [
      ["One number moves all of it", "Width, distance from the top, glass and edge follow the same value from 0 to 1, so nothing arrives before the rest."],
      ["It turns back midway", "Scroll up while it draws in and it opens again from where it is."],
      ["The button sits in the curve", "36 pt high in a bar of 56, 10 pt from the edge: the two capsules share a centre."],
      ["The mark stays clear of the curve", "The mark has no capsule of its own, so it starts 22 pt in, more than the button's 10. That is where it sits evenly once it is blurred; see Balance without a shared centre, in Foundations."],
      ["Little room", "On a phone only the name and the action stay. The page is short enough to be its own menu."],
      ["Less glass", "With Reduce Transparency the floating bar is solid."],
    ],
    values: [
      ["Height", "56 pt", "Pages"],
      ["Width", "The page's, then 700 pt at most", "Pages"],
      ["Floats after", "32 pt of scrolling, 12 pt from the top", "Pages"],
      ["Spring", "close", "Foundations"],
      ["Glass", "surface at 78%, blur 20 pt", "Chosen"],
      ["Edge", "line, 1 pt", "Foundations"],
      ["Inside, floating", "22 pt before the mark, 10 pt after the button", "Foundations"],
      ["Action", "filled, 36 pt", "Foundations"],
    ],
    code: [
      { title: "Web", note: "Native elements and this system's styles. The live version on this page works this way.", file: "entries/site-bar/SiteBar.web.txt" },
    ],
  });
})();
