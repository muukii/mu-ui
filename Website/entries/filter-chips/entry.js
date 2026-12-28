// Entry: the filters above the gallery. Fields are described in the catalogue's README.md.
(function () {
  "use strict";
  const { h } = Catalog;
  const FILTERS = [["All", "all", 12], ["Motion", "motion", 5], ["Press", "press", 4], ["Drag", "drag", 2]];
  /** Two rows of two. */
  const group = (options) => {
    const { element } = FilterChips.create({ options: FILTERS, label: "Sample filters", ...options });
    element.style.justifyContent = "center";
    return h("div", { style: "width:13rem" }, element);
  };

  Catalog.add({
    id: "filter-chips",
    component: "FilterChips",
    title: "Filter chips",
    kind: "Component", uses: ["button"],
    tags: { "Element": ["Choice"], "Trigger": ["Press"], "Motion": ["Shrink"] },
    words: ["filter", "chip", "count", "toggle", "selection", "tintColor", "capsule"],
    extent: [208, 92], // two rows of large chips, 4 points apart
    source: "Made for this page",
    added: "2026-12-26",
    lead: "A row of buttons that stay on, one at a time. It narrows a list to one kind, and says how many there are before you press. The filters above the gallery are the same component.",
    // On each platform: made as, the part in short, built from, leans on or sets, ours.
    platforms: {
      ios: ["System + custom", "Toggle", "Toggle with .button for each, since iOS has no chip", "The tint, a capsule border shape, and the count in the label", "The row, and that one is always on"],
      android: ["System", "FilterChip", "A row of Material 3's FilterChip", "Colours, through the theme, and the count in the label. The corners stay Material's", "Nothing"],
      web: ["Custom", "UI SDK's Toggle", "The button of this system, one for each filter", "On, off and events come from UI SDK, through the button", "The row, and that one is always on"],
    },
    live: ({ speed }) => group({ speed }),
    // The iOS version beside the web one. Pictures are cut by checks/ios-pictures.py.
    ios: [
      { label: "One on", picture: "row-light", on: "newest", dark: "row-dark", size: [330, 240], alt: "All 12, Motion 5 and Input 3, with Motion on", web: () => FilterChips.create({ ...Semantics.choice("filter", "row"), options: [["All", "all", 12], ["Motion", "motion", 5], ["Input", "input", 3]], label: "Sample filters", value: "motion", still: "rest" }).element },
      { label: "Yellow as tintColor", picture: "yellow-light", dark: "yellow-dark", on: "phone", size: [330, 240], alt: "In yellow: All 12, Motion 5 and Input 3, with Motion on" },
      { label: "Blue as tintColor", picture: "blue-light", dark: "blue-dark", on: "phone", size: [330, 240], alt: "In blue: All 12, Motion 5 and Input 3, with Motion on" },
      { label: "With large text the row scrolls", picture: "text-large", on: "newest", size: [402, 285], alt: "In large text: All 12, Motion 5, and Input, which runs past the edge" },
    ],
    states: [
      { label: "One on", size: "A quiet tint, as on iOS", make: () => group({ still: "rest", value: "motion" }) },
      { label: "Pressed", size: "As the button", make: () => group({ still: "pressed", value: "motion" }) },
      { label: "Disabled", size: "Loses its colour", make: () => group({ still: "rest", disabled: true }) },
      { label: "Lower", size: "36 pt, for a row of settings", make: () => group({ still: "rest", size: "regular" }) },
    ],
    notes: [
      ["Buttons in a row", "Look, press and count all come from the button. What this adds is the row, and that one of them is on."],
      ["The number comes first", "Each chip carries its count in a lighter weight, so an empty or tiny result is no surprise."],
      ["One at a time", "Choosing a chip lets go of the others. All is a chip too, so there is always one on and always a way back."],
      ["A quiet mark", "The chip that is on has the soft face of tintColor, as on iOS and as the current place in the sidebar. The rest are words alone that step back, with the same room around them, so nothing moves."],
      ["Chips or a segmented control", "Use chips when the choices are many, differ in length or wrap to a second line. For two to four fixed choices, use the segmented control."],
    ],
    values: [
      ["Chip", "The button with chosen set: 28, 36, 44 pt", "Button"],
      ["Between chips", "4 pt", "Foundations"],
      ["Always one on", "The first, unless told otherwise", "Chosen"],
    ],
    code: [
      { title: "iOS", note: "The system's toggles in a row. Built with Xcode and seen in the simulator, not tried on a device yet.", file: "entries/filter-chips/FilterChips.swift.txt" },
      { title: "Web", note: "This system's button on Vercel's UI SDK, still in beta. The live version on this page works this way.", file: "entries/filter-chips/FilterChips.web.txt" },
    ],
  });
})();
