// Entry: the block that shows code on this page. Fields are described in the catalogue's README.md.
(function () {
  "use strict";
  const { h } = Catalog;
  const CODE = 'Button("Save", action: save)\n  .actionButton()\n  .tintColor(.blue)';
  const block = (options = {}) => h("div", { style: "width:20rem" }, CodeBlock.create({ text: CODE, note: "On iOS", tone: "surface", ...options }).element);
  const still = (options) => h("div", { inert: true }, block(options));

  Catalog.add({
    id: "code-block",
    component: "CodeBlock",
    title: "Code block",
    kind: "Component", uses: ["button"],
    tags: { "Element": ["Container"], "Trigger": ["Press"] },
    words: ["code", "snippet", "copy", "clipboard", "monospace", "pre", "Swift"],
    extent: [320, 169], // the note and button, and three lines
    source: "Made for this page",
    added: "2026-12-26",
    lead: "Code to take away: a line that says what it is, a button that copies all of it, and the code itself. The iOS, Android and web versions on this page are shown in it.",
    // On each platform: made as, the part in short, built from, leans on or sets, ours.
    platforms: {
      ios: ["Custom", "a system Button", "iOS has no code block. The copy button is the system's", "Text that can be selected, in the system's monospaced design, and a system ScrollView", "The surface and its order: note, button, code"],
      android: ["Custom", "a Material Button", "Material 3 has no code block. The copy button is Material's", "SelectionContainer and the system's monospaced family", "The surface and its order: note, button, code"],
      web: ["Custom", "UI SDK's Button", "Native pre, and Button of UI SDK", "Selection and scrolling are the browser's; pressing comes from UI SDK", "The surface, and Copied in place of Copy"],
    },
    live: () => block(),
    // The iOS version beside the web one. Pictures are cut by checks/ios-pictures.py.
    ios: [
      { label: "Two lines, one of them long", picture: "block-light", on: "newest", dark: "block-dark", size: [402, 285], alt: "A note, a copy button and two lines of code that run past the edge", web: () => h("div", { style: "width:23.125rem" }, CodeBlock.create({ note: "On iOS", tone: "surface", text: 'ActionButton("Save", action: save)\nActionButton("Cancel", .cancel, in: .box, action: close)' }).element) },
    ],
    states: [
      { label: "On a surface", size: "The block takes fill", make: () => still() },
      { label: "Long lines", size: "Code scrolls sideways", make: () => still({ text: `${CODE}\n// A line that is longer than the block is wide scrolls` }) },
      { label: "Text to read", size: "wrap: long lines go on below", make: () => still({ note: "In Markdown", wrap: true, text: "A line that is longer than the block is wide goes on below." }) },
    ],
    notes: [
      ["Copying is the main thing", "The button is filled, the strongest there is, because most people come here for the code and not to read it."],
      ["It says that it worked", "Copy becomes Copied for 1.6 seconds. If the browser doesn't allow copying, it asks you to select the text."],
      ["Long code stays short", "The block stops at 480 pt and scrolls inside, from the keyboard too. A text that is read can wrap and take the height it needs."],
      ["One colour", "The code isn't coloured. tintColor marks what can be pressed, and code can't be."],
    ],
    values: [
      ["Corners", "medium, 14 pt, continuous", "Foundations"],
      ["Colour", "surface on the page, fill on a surface", "Foundations"],
      ["Padding", "24 pt", "Foundations"],
      ["Code", "The system's monospaced font, 13 pt, leading 1.65", "Chosen"],
      ["Highest", "480 pt", "Chosen"],
      ["Copied stays", "1.6 s", "Chosen"],
    ],
    code: [
      { title: "iOS", note: "Custom, around the system's button. Built with Xcode and seen in the simulator, not tried on a device yet.", file: "entries/code-block/CodeBlock.swift.txt" },
      { title: "Web", note: "Vercel's UI SDK for behaviour, still in beta, and this system's styles. The live version on this page works this way.", file: "entries/code-block/CodeBlock.web.txt" },
    ],
  });
})();
