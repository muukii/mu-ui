// Entry: the system's button, with one kind taken from a capture. Fields are described in the catalogue's README.md.
(function () {
  "use strict";
  const { h } = Catalog;
  const LABELS = { filled: "Save", soft: "Draft", plain: "Close", floating: "Add" };
  const PLUS = "M10 4V16M4 10H16";
  const row = (buttons) => {
    const box = h("div", { style: "display:grid;gap:12px;width:10.5rem;justify-items:stretch" }, ...buttons.map(({ element }) => element));
    box.buttons = buttons;
    return box;
  };
  const kinds = (options) => row(ActionButton.kinds.map((kind) => ActionButton.create({ kind, label: LABELS[kind], icon: kind === "floating" ? PLUS : null, ...options })));
  /** The button in the capture, as measured. */
  const original = () => {
    const kit = DesignPlayground, box = h("div", { style: "line-height:0" });
    box.innerHTML = `<svg width="67" height="29" viewBox="0 0 67 29" aria-hidden="true"><path fill="#b57700" d="${kit.continuousPath(67, 29, Infinity)}"/><path fill="#9b6805" d="${kit.continuousPath(67, 29, Infinity, { inset: 1 })}"/>`
      + '<path d="M18 9V20M12.5 14.5H23.5" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/><text x="32.5" y="19" fill="#fff" style="font:600 13px -apple-system, system-ui, sans-serif">Add</text></svg>';
    return box;
  };
  const adapted = () => h("div", { style: "--tint-color:#f5a90a" }, ActionButton.create({ kind: "floating", size: "compact", label: "Add", icon: PLUS, still: "rest" }).element);
  /** The gallery of the iOS package, made of the web's buttons. */
  const said = (label, meaning, place = "page", more = {}) => ActionButton.create({ ...Semantics.button(meaning, place), label, still: "rest", ...more }).element;
  const group = (name, ...buttons) => h("div", { style: "display:flex;flex-direction:column;gap:8px;align-items:flex-start" }, h("p", { style: "margin:0;font:var(--small);color:var(--color-text-secondary)" }, name), ...buttons);
  const line = (...buttons) => h("div", { style: "display:flex;gap:8px;align-items:center" }, ...buttons);
  const onPage = () => group("On a page", said("Primary", "primary"), said("Secondary", "secondary"), said("Quiet", "quiet"), said("Not now", "primary", "page", { disabled: true }));
  const places = () => h("div", { style: "display:flex;flex-direction:column;gap:24px" },
    group("In a row", line(said("Primary", "primary", "row"), said("Secondary", "secondary", "row"), said("Quiet", "quiet", "row"))),
    group("In a box", line(said("Cancel", "cancel", "box"), said("Save", "confirm", "box"))),
    group("Over content", ActionButton.create({ kind: "floating", size: "regular", label: "Add", icon: PLUS, still: "rest" }).element));
  const every = (action) => (box, value) => { for (const button of box.buttons) action(button, value); };

  Catalog.add({
    id: "button",
    component: "ActionButton",
    title: "Button",
    kind: "Primitive",
    tags: { "Element": ["Button"], "Trigger": ["Press"], "Motion": ["Shrink", "Spring"] },
    words: ["button", "filled", "soft", "plain", "floating", "add", "plus", "rim", "gold", "tint", "tintColor", "press", "disabled", "text button", "alignment", "hit area", "capsule", "shape", "rounded", "rounded rectangle", "corner", "key", "shortcut", "toggle", "on", "off", "count", "tag"],
    extent: [168, 188], // three large buttons and one of words alone, 12 points apart
    source: "Made for this system, plus two screenshots",
    added: "2026-12-26",
    lead: "Three strengths, and one kind that lies above content, in two shapes. It can also stay on, and say how many there are. All colour comes from tintColor: change it with the dot in the bar. The buttons on this page are the same component.",
    // On each platform: made as, the part in short, built from, leans on or sets, ours.
    platforms: {
      ios: ["System", "Button", "Button with .borderedProminent (filled), .bordered (soft), .borderless (plain) and, from iOS 26, .glassProminent (floating). One that stays on is Toggle with .button", "The tint, the border shape, the control size, and a black label on pale tints", "Nothing. Drawing, press, hover and focus are the system's"],
      android: ["System", "Button, FilledTonalButton, TextButton", "Material 3: Button (filled), FilledTonalButton (soft), TextButton (plain), ExtendedFloatingActionButton (floating). One that stays on is ToggleButton", "Colours, through the theme's colour roles. The shape is Material's own full one or the theme's medium corner; heights and ripple stay Material's", "Nothing"],
      web: ["Custom", "UI SDK's Button", "Button of UI SDK, around a native button. One that stays on is its Toggle", "Pressing, on and off, disabled and pending come from UI SDK", "The look: faces, two continuous shapes, three heights, press spring"],
    },
    onIOS: { kind: ".buttonStyle", size: ".controlSize", shape: ".buttonBorderShape", iconOnly: ".labelStyle(.iconOnly)", key: ".keyboardShortcut", chosen: "Toggle, isOn:", disabled: ".disabled", label: "Text", icon: "Label", count: "Text in the label", href: "Link", onPress: "action" },
    play: {
      extent: [150, 44],
      start: { label: "Save" },
      samples: { icon: [["None", null], ["Plus", PLUS]], chosen: [["None", null], ["Off", false], ["On", true]], count: [["None", null], ["5", 5]] },
      semantics: { call: "button", meanings: Semantics.actions, places: Semantics.places, labels: { primary: "Save", secondary: "Draft", quiet: "Close", confirm: "Quit", cancel: "Cancel", destructive: "Delete" } },
      make: (properties) => {
        let { chosen = null } = properties;
        const made = ActionButton.create({ ...properties, onPress: () => { if (chosen === null) return; chosen = !chosen; made.setChosen(chosen); } });
        return made.element;
      },
    },
    live: ({ speed }) => kinds({ speed }),
    adapted: {
      pictures: [
        { label: "Original", size: "As measured from the screenshot", extent: [80, 40], make: original },
        { label: "This system", size: "floating, tintColor set to a near gold", extent: [80, 40], make: adapted },
      ],
      changes: [
        ["Face", "Deep gold #9b6805", "float (a deep shade of tintColor)"],
        ["Rim", "Bright gold #b57700, about 1 pt inside", "rim, 1 pt inside"],
        ["Label", "White, 13 pt, fairly heavy", "on-float, label"],
        ["Height", "About 29 pt", "compact 28 pt (36 and 44 pt too)"],
        ["Side padding", "About 12.5 pt", "12 pt"],
        ["Corners", "Capsule", "Continuous capsule"],
        ["Pressed", "Not visible in a screenshot", "Same as the other buttons"],
      ],
    },
    // The iOS version beside the web one. Pictures are cut by checks/ios-pictures.py.
    ios: [
      { label: "On a page", picture: "page-light", on: "newest", dark: "page-dark", size: [330, 240], alt: "Primary, a filled capsule; Secondary, a soft one; Quiet, words alone; Not now, disabled", web: () => onPage() },
      { label: "In a row, in a box, over content", picture: "places-light", on: "newest", dark: "places-dark", size: [354, 258], alt: "Primary, Secondary and Quiet in a row, Cancel and Save with rounded corners in a box, and Add over content", web: () => places() },
      { label: "Yellow as tintColor: black words, a deep face over content", picture: "tint-yellow", on: "newest", size: [354, 258], alt: "In yellow: Primary, Secondary and Quiet in a row, Cancel and Save in a box, and Add on glass" },
      { label: "Blue as tintColor", picture: "tint-blue", on: "newest", size: [354, 258], alt: "In blue: Primary, Secondary and Quiet in a row, Cancel and Save in a box, and Add on glass" },
    ],
    states: [
      { label: "Kinds", size: "filled, soft, plain, floating", make: () => kinds({ still: "rest" }) },
      { label: "Pressed", size: "97%, opacity 80%; words alone 20%", make: () => kinds({ still: "pressed" }) },
      { label: "Disabled", size: "Loses its colour", make: () => kinds({ still: "rest", disabled: true }) },
      { label: "Stays on", size: "Off, on, each with a count", make: () => row([false, true].map((chosen) => ActionButton.create({ label: "Motion", count: 5, chosen, still: "rest" }))) },
      { label: "Rounded", size: "Corners of 8, 11, 14 pt", make: () => row(ActionButton.sizes.map((size) => ActionButton.create({ size, label: "Save", shape: "rounded", still: "rest" }))) },
      { label: "Heights", size: "28, 36, 44 pt", make: () => row(ActionButton.sizes.map((size) => ActionButton.create({ size, label: "Save", still: "rest" }))) },
      { label: "Icon only", size: "A circle, icon in the centre", make: () => h("div", { style: "display:flex;gap:12px;align-items:center" }, ...ActionButton.kinds.map((kind) => ActionButton.create({ kind, label: "Add", icon: PLUS, iconOnly: true, still: "rest" }).element)) },
    ],
    notes: [
      ["Strength is in the face", "filled is tintColor itself, soft a thin mix of it, plain no face at all. Size and weight never carry the difference."],
      ["Words alone stay words", "plain never gets a face, not under a pointer and not while pressed: the words change their shade, and while pressed they fade to 20%, as iOS does it. So it is as large as its words and stands in line with a heading above it, with nothing to set."],
      ["Room to press, unseen", "Around plain, what can be pressed goes 12 pt past the words and is 44 pt high. It takes no room in the layout, so leave 24 pt between two of them and at least 12 to a face."],
      ["Above content: deep face, lit rim", "floating puts a deep shade of tintColor inside a slightly brighter rim of the same colour. The face is deep enough for white text, even with yellow. The hover capsule uses the same colours."],
      ["Meaning before look", "kind, size and shape are properties: they say how a button looks. What it is for is said one layer up, in Semantics, and a place there decides the shape: rounded in a box such as a dialog, a capsule elsewhere."],
      ["Stays on, or not", "chosen makes it a button that is on or off. Off it is words that step back, on it has the soft face, as on iOS. A row of them where one is on is the filter chips."],
      ["The label fits the colour", "tintColor stays exactly as picked and the label adapts: white as long as white is seen better, black on bright colours such as yellow."],
      ["Pale tints still read", "Labels of soft and plain are the tint made darker in light mode and lighter in dark mode, until they read."],
      ["Disabled means no tint", "If it has the tint, it can be pressed. That holds across the whole screen."],
      ["Small but easy to hit", "At 28 and 36 pt the look stays the same while the area a finger can press grows to 44 pt."],
    ],
    values: [
      ["Height", "compact 28 pt, regular 36 pt, large 44 pt", "Foundations"],
      ["Side padding", "12, 16, 24 pt; one that stays on 12, 12, 16; plain none", "Foundations"],
      ["Room to press around plain", "12 pt past the words, 44 pt high, not seen", "Chosen"],
      ["Under a pointer, plain", "tint-ink-over: a colour a step stronger, black and white a step weaker", "Foundations"],
      ["Label to count", "8 pt, the count in regular weight", "Foundations"],
      ["Label", "label at 28 pt, control at 36 and 44 pt", "Foundations"],
      ["Shape: capsule", "Continuous. On the web at least 1.8 times as wide as high; on iOS the system's own width", "Foundations"],
      ["Shape: rounded", "Continuous, 8, 11, 14 pt by height: about a third of it, as measured in a dialog", "Foundations"],
      ["Icon only", "As wide as it is high, no side padding: a circle, or a rounded square", "Chosen"],
      ["Colour", "tint-color, on-tint-color, tint-fill, tint-ink, float, rim, on-float; off: fill and ink", "Foundations"],
      ["Names of the kinds", "filled, soft, plain, floating", "Chosen"],
      ["Pressed", "Shrinks to 97%, opacity 80%; plain only fades, at once, to 20%, as measured on iOS", "Chosen"],
      ["Press spring", "press", "Foundations"],
      ["Disabled", "Face fill, label soft", "Chosen"],
      ["Reduce Motion", "No shrinking, only opacity", "Chosen"],
    ],
    code: [
      { title: "iOS", note: "The system's button styles, named after the four kinds. Built with Xcode and seen in the simulator, not tried on a device yet.", file: "entries/button/ActionButton.swift.txt" },
      { title: "Android", note: "Material 3's buttons, coloured by the theme (Android values, in the foundations). Not compiled or tried on a device yet.", file: "entries/button/ActionButton.kt.txt" },
      { title: "Web", note: "Vercel's UI SDK for behaviour, still in beta, and this system's styles. The live version on this page works this way.", file: "entries/button/ActionButton.web.txt" },
    ],
  });
})();
