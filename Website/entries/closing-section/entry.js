// Entry: closing section, a part of a landing page. Fields are described in the catalogue's README.md.
(function () {
  "use strict";
  const { h } = Catalog;
  // A part lies on the page's own ground and takes the width it is given; here that is a small page.
  const lay = (width, ...children) => h("div", { style: `width:${width}px;--tint-color:${Sample.TINT}` }, ...children);
  const still = (node) => { node.inert = true; return node; };
  function close(read) {
    const made = ClosingSection.create({ sentence: Sample.sentence, statement: Sample.words.closing, mark: Sample.mark(96), actions: [Sample.get()], read });
    const box = lay(760, made.element);
    box.closing = made;
    return box;
  }

  Catalog.add({
    id: "closing-section",
    component: "ClosingSection",
    title: "Closing section",
    kind: "Page part", uses: ["statement"],
    tags: {"Element": ["Text"], "Trigger": ["Scroll"]},
    words: ["closing", "cta", "call to action", "scroll", "words", "manifesto", "landing page"],
    extent: [760, 560],
    source: "Read from an existing landing page; the words and screens are made up",
    added: "2026-12-26",
    lead: "One last sentence that fills with ink as you read it, then the same action as at the start.",
    // On each platform: made as, the part in short, built from, leans on or sets, ours. "Web only" has what an app does instead.
    platforms: {
      ios: ["Web only", "", "A last screen with one .borderedProminent button"],
      android: ["Web only", "", "A last screen with one Button"],
      web: ["Custom", "a native section", "A section with a paragraph, the statement and the action", "The browser's own scrolling", "The filling, and the layout"],
    },
    live: () => close(0.5),
    controls: [
      { name: "Read", options: [["Start", 0], ["Half", 0.5], ["All", 1]], value: 0.5, apply: (box, read) => box.closing.setRead(read) },
    ],
    states: [
      { label: "Just seen", size: "All words soft", make: () => still(close(0)) },
      { label: "Read", size: "All words ink", make: () => still(close(1)) },
    ],
    notes: [
      ["It follows the page, not a clock", "The share that is ink follows how far the sentence has moved up. Scroll back and it goes back."],
      ["Always readable", "Words start in soft, which has at least 4.5 to 1. Someone who never scrolls slowly loses nothing."],
      ["The same words on the button", "The action is the one from the top of the page. A new one here would be a second question."],
    ],
    values: [
      ["Sentence", "statement, at most 960 pt wide", "Pages"],
      ["Words on their way", "Three at a time", "Chosen"],
      ["Filled", "Between 85% and 50% of the window's height", "Chosen"],
      ["Mark", "96 pt", "Chosen"],
      ["Reduce Motion", "All ink from the start", "Chosen"],
    ],
    code: [
      { title: "Web", note: "Native elements and this system's styles. The live version on this page works this way.", file: "entries/closing-section/ClosingSection.web.txt" },
    ],
  });
})();
