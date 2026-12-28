// Entry: a row of colours whose chosen one is a capsule. Fields are described in the catalogue's README.md.
(function () {
  "use strict";
  const { h } = Catalog;
  const COLOURS = [["Graphite", "#33363a"], ["Sand", "#e6dccb"], ["Navy", "#1c3f7c"], ["Moss", "#7a8568"], ["Rose", "#f2b8c4"], ["Steel", "linear-gradient(90deg, #fafafa, #2a2a2a)"], ["Amber", "#f0a24a"]];
  const MANY = [...COLOURS, ["Clay", "#b5674a"], ["Sky", "#a9cbe6"], ["Olive", "#5b5f35"], ["Plum", "#5d3350"], ["Butter", "#f6e3a1"], ["Sea", "#2f7f86"], ["Lilac", "#c6b8e0"], ["Brick", "#8f2f2a"], ["Copper", "linear-gradient(90deg, #f3c9a8, #7a3f22)"]];
  const FEW = COLOURS.slice(0, 6); // with the circle for any other, as long as all seven
  const SYSTEM = [["Blue", "light-dark(#0088ff, #0091ff)"], ["Green", "light-dark(#34c759, #30d158)"], ["Orange", "light-dark(#ff8d28, #ff9230)"], ["White", "#ffffff"]]; // as in the picture of the iOS version
  const TINTS = Tokens.tints.map((tint) => [tint[0], `light-dark(${tint[1]}, ${tint[2]})`, tint]);
  const capsules = (options = {}, width = "19.5rem") => {
    const made = ColorCapsules.create({ label: "Sample colours", options: COLOURS, value: "Rose", ...options });
    const box = h("div", { style: `width:${width}` }, made.element);
    box.capsules = made;
    return box;
  };

  /** More than fit: the row runs to the edges of the card, as it would to those of a phone, and scrolls. */
  const toTheEdges = (box) => { box.style.setProperty("--cc-edge", "calc((400px / var(--scale, var(--fitted, 1)) - 19.5rem) / 2)"); return box; };

  /** The row and a name above it, put together the way a page would. */
  const withName = (options = {}) => {
    const name = h("p", { "aria-hidden": "true", style: "margin:0 0 var(--s4);font:var(--strong)" }, "Rose");
    const box = capsules({ onChange: (value) => { name.textContent = value; }, ...options });
    box.prepend(name);
    return box;
  };

  /** The one on the card, with a few colours or with many. */
  const live = ({ speed }) => {
    const now = { size: "regular", custom: true, options: FEW };
    const box = capsules({ speed, ...now });
    box.set = (name, value) => {
      now[name] = value;
      if (name !== "options") return box.capsules[{ size: "setSize", custom: "setCustom" }[name]](value);
      const next = capsules({ speed, ...now, value: box.capsules.value });
      box.capsules = next.capsules;
      if (value === MANY) toTheEdges(box); else box.style.removeProperty("--cc-edge");
      box.replaceChildren(next.capsules.element);
    };
    return box;
  };

  /** The row in the screenshot, as measured there, with a name of our own. */
  const original = () => {
    const box = h("div", { style: "line-height:0" });
    const paints = ["#313234", "#e8e0d3", "#143777", "#7a826d", "#f5c3cc", "url(#cc-steel)", "#f2a668"];
    box.innerHTML = `<svg width="312" height="64" viewBox="0 0 312 64" aria-hidden="true"><defs><linearGradient id="cc-steel"><stop stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient></defs>
      <text x="0" y="16.3" fill="#222" font-weight="600" font-size="16" font-family="-apple-system, system-ui, sans-serif">Rose</text>
      ${paints.map((paint, i) => `<rect x="${i * 40 + (i > 4 ? 36 : 0)}" y="28" width="${i === 4 ? 72 : 36}" height="36" rx="18" fill="${paint}"/>`).join("")}</svg>`;
    return box;
  };

  Catalog.add({
    id: "color-capsules",
    component: "ColorCapsules",
    title: "Colour capsules",
    kind: "Component",
    tags: { "Element": ["Choice"], "Trigger": ["Press"], "Motion": ["Expand", "Spring"] },
    words: ["colour", "color", "picker", "swatch", "palette", "tint", "tintColor", "variant", "product", "finish", "gradient", "circle", "capsule", "selection"],
    extent: [312, 36], // seven circles, one of them doubled
    source: "A screenshot and the page it is from",
    added: "2026-12-27",
    lead: "One colour out of a few, and any other if you like. The chosen one stretches from a circle into a capsule, so the choice shows without a ring or a tick. The dot in the bar opens the same component, and that one recolours the page.",
    // On each platform: made as, the part in short, built from, leans on or sets, ours.
    platforms: {
      ios: ["System + custom", "ColorPicker", "ColorPicker at the end of the row, for any other colour. iOS has nothing for a few chosen ones", "The label, and the picker as the system draws it", "The row: buttons with the selected trait, 44 pt to press, the shapes, the widths on one spring"],
      android: ["Custom", "", "Material 3 has no colour picker", "Radio button semantics for TalkBack, Material's ripple and 48 dp to press", "The shapes, the widths"],
      web: ["Custom", "UI SDK's Radio group", "Radio group of UI SDK, and the browser's colour input under a circle of ours", "The value, one stop for Tab, and the arrow keys come from UI SDK", "The shapes, the widths on one spring, bringing the choice into sight"],
    },
    live,
    adapted: {
      pictures: [
        { label: "Original", size: "As measured from the screenshot", make: original, extent: [312, 64] },
        { label: "This system", size: "The row, and a name the page puts above it", make: () => withName({ still: 4 }), extent: [312, 64] },
      ],
      changes: [
        ["Circles", "36 pt on a phone, 24 pt on a wide page", "regular, 36 pt"],
        ["Chosen", "72 pt wide, 52 pt on a wide page", "Two heights, 72 pt"],
        ["Between them", "4 pt", "4 pt"],
        ["Ends", "Half circles", "Continuous capsule"],
        ["Edge", "None: the white end of the metal melts into the page", "A faint line inside, ink at 12%"],
        ["Name", "About 16 pt semibold, #222", "Not part of the row. Put together with it here, in strong"],
        ["Mark on the choice", "None, only the shape", "Same"],
        ["More than fit", "Run off the edge", "Same; the choice comes into sight with a part of the next"],
        ["Change of shape", "Not visible in a still", "Spring close, chosen here"],
      ],
    },
    controls: [
      { name: "Colours", options: [["All fit", FEW], ["More than fit", MANY]], value: FEW, apply: (box, options) => box.set("options", options) },
      { name: "Size", options: [["Compact", "compact"], ["Regular", "regular"], ["Large", "large"]], value: "regular", apply: (box, size) => box.set("size", size) },
      { name: "Any other", options: [["Shown", true], ["Hidden", false]], value: true, apply: (box, shown) => box.set("custom", shown) },
    ],
    // The iOS version beside the web one. Pictures are cut by checks/ios-pictures.py.
    ios: [
      { label: "Blue chosen, and any other at the end", picture: "row-light", on: "newest", dark: "row-dark", size: [330, 240], alt: "A blue capsule, green, orange and white circles, and a circle for any other colour", web: () => capsules({ options: SYSTEM, value: "Blue", custom: true, still: 0 }, "auto") },
      { label: "It grows with the text", picture: "text-large", on: "newest", size: [402, 285], alt: "In large text: a blue capsule, green, orange and white circles, all larger, and a smaller colour well" },
    ],
    states: [
      { label: "A pale one", size: "The faint line holds its edge", make: () => capsules({ still: 1 }) },
      { label: "On its way", size: "Halfway between two", make: () => capsules({ still: 2.5 }) },
      { label: "A finish", size: "A paint can be a gradient", make: () => capsules({ still: 5 }) },
      { label: "Your own", size: "The last circle takes it", make: () => capsules({ still: 6, options: FEW, custom: true, value: "#0f9d9a" }) },
      { label: "For a setting", size: "Compact, as in this page's bar", make: () => capsules({ still: 1, options: TINTS, size: "compact", custom: true }) },
      { label: "With a name", size: "Live: a text of the page, set from onChange", make: () => withName(), extent: [312, 64] },
      { label: "More than fit", size: "Live: scroll it sideways, or press one at the edge", make: () => toTheEdges(capsules({ options: MANY })) },
    ],
    notes: [
      ["The shape says which", "Nothing is laid over the colour, so it is seen as it is, and the choice doesn't rest on telling two colours apart."],
      ["The name is the page's", "The row holds colours only. Whether the chosen one is named, where and in which words is up to the screen: put a text there and set it from onChange. A screen reader hears the names from the row itself."],
      ["The row keeps its length", "One gives up as much width as the other takes, on the same spring. The colours between them slide over; everything outside stays where it is."],
      ["More than fit", "The row runs off the edge and scrolls. A press on one that is partly hidden brings it into sight with a part of the next. Set --cc-edge to the margin of the page and the row runs to the edge of the screen, in line with the rest."],
      ["Never an oval", "While it changes it is always a capsule with full ends. It stops at the circle and does not swing past it."],
      ["A thing's colour or a setting", "The colour of a thing is the same in light and dark. A colour of the page, such as tintColor, has one for each, and its paint says so with light-dark()."],
      ["Any other colour", "The plus opens the browser's or the system's own picker. The colour that is picked fills the last circle, which stretches like the others. Another press changes it."],
      ["The real picker lies unseen on top", "Browsers draw a colour input in their own ways, an oval among them. Here the circle is drawn and the real input covers it, transparent."],
    ],
    values: [
      ["Circle", "36 pt (regular)", "Measured, and in the foundations"],
      ["Chosen", "72 pt, two heights", "Measured"],
      ["Between them", "4 pt", "Measured, and in the foundations"],
      ["Pressable area", "44 pt high with a finger", "Foundations"],
      ["Any other", "fill, with a plus of 16 pt in ink", "Foundations"],
      ["Edge", "ink at 12%, 1 pt", "Chosen"],
      ["Change of shape", "close, on both at once", "Foundations"],
      ["Pressed", "Shrinks to 97%", "Chosen"],
      ["Focus ring", "Inside the edge: ink 2 pt, then ground 2 pt", "Chosen"],
      ["Reduce Motion", "The widths change at once", "Chosen"],
    ],
    code: [
      { title: "iOS", note: "Custom: buttons in a row that scrolls. The picker for any other colour is the system's. Built with Xcode and seen in the simulator, not tried on a device yet.", file: "entries/color-capsules/ColorCapsules.swift.txt" },
      { title: "Web", note: "Vercel's UI SDK for behaviour, still in beta, and this system's styles. The live version on this page works this way.", file: "entries/color-capsules/ColorCapsules.web.txt" },
    ],
  });
})();
