// Entry: phone frame, a part of a landing page. Fields are described in the catalogue's README.md.
(function () {
  "use strict";
  const { h } = Catalog;
  // A part lies on the page's own ground and takes the width it is given; here that is a small page.
  const lay = (width, ...children) => h("div", { style: `width:${width}px;--tint-color:${Sample.TINT}` }, ...children);
  const still = (node) => { node.inert = true; return node; };

  Catalog.add({
    id: "phone-frame",
    component: "PhoneFrame",
    title: "Phone frame",
    kind: "Page part",
    tags: {"Element": ["Container"]},
    words: ["phone", "device", "mockup", "screenshot", "screen", "bezel", "landing page"],
    extent: [280, 580],
    source: "Read from an existing landing page; the words and screens are made up",
    added: "2026-12-26",
    lead: "A plain phone to show a screen in. It is nobody's product: a rim, a bezel and a screen whose corners share one centre.",
    // On each platform: made as, the part in short, built from, leans on or sets, ours. "Web only" has what an app does instead.
    platforms: {
      ios: ["Web only", "", "The app itself. In its first screens show the real view, not a phone"],
      android: ["Web only", "", "The app itself. In its first screens show the real view, not a phone"],
      web: ["Custom", "one labelled element", "One element with the role of a picture and a sentence that describes it", "The browser's accessible name", "Everything drawn"],
    },
    live: () => lay(280, Sample.phone("today")),
    controls: [
      { name: "Screen", options: [["Today", "today"], ["Plan", "plan"], ["Timer", "timer"], ["Starter", "starter"]], value: "today", apply: (box, name) => box.replaceChildren(Sample.phone(name)) },
    ],
    states: [
      { label: "A list", size: "The next step takes the tint", make: () => still(lay(280, Sample.phone("plan"))) },
      { label: "One large thing", size: "Read from across a room", make: () => still(lay(280, Sample.phone("timer"))) },
    ],
    notes: [
      ["Three corners, one centre", "52 pt outside, 50 for the bezel, 42 for the screen. Each is the one around it minus the gap."],
      ["No maker's marks", "No buttons, island or logo. The screen is the point, and the page does not promise a certain phone."],
      ["Live, not a picture file", "The screen is made of elements, so it follows the tint and dark mode with the rest of the page."],
      ["Said in words", "For a screen reader the whole phone is one picture, with a sentence that says what is on it."],
    ],
    values: [
      ["Size", "280 × 580 pt; the screen is 260 × 560 pt", "Chosen"],
      ["Corners", "52, 50 and 42 pt, concentric", "Foundations"],
      ["Rim and bezel", "2 and 8 pt, a grey and near black that never take the tint", "Pages"],
      ["Text size", "Does not follow the reader's, as in any picture", "Chosen"],
    ],
    code: [
      { title: "Web", note: "Native elements and this system's styles. The live version on this page works this way.", file: "entries/phone-frame/PhoneFrame.web.txt" },
    ],
  });
})();
