// Entry: the segmented control. Fields are described in the catalogue's README.md.
(function () {
  "use strict";
  const { h } = Catalog;
  const DAYS = [["Day", "day"], ["Week", "week"], ["Month", "month"]];
  const days = (options) => {
    const { element } = SegmentedControl.create({ options: DAYS, equal: true, ...options });
    element.style.width = "100%";
    return h("div", { style: "width:15rem" }, element);
  };

  Catalog.add({
    id: "segmented",
    component: "SegmentedControl",
    title: "Segmented control",
    kind: "Primitive",
    tags: { "Element": ["Choice"], "Trigger": ["Press", "Drag"], "Motion": ["Slide", "Spring"] },
    words: ["segmented", "segmented control", "picker", "tab", "toggle", "selection", "highlight", "capsule"],
    extent: [240, 44],
    source: "Made for this system",
    added: "2026-12-26",
    lead: "One choice out of a few. A quiet highlight marks it, and every label keeps its colour. Press a choice and the highlight slides there, or drag it. On a keyboard, use the arrow keys.",
    // On each platform: made as, the part in short, built from, leans on or sets, ours.
    platforms: {
      ios: ["System", "Picker", "Picker with .segmented; .menu at the accessibility text sizes", "The labels. The marker keeps the system's colour", "Nothing"],
      android: ["System", "Connected button group", "Material 3's connected button group, built from ToggleButton; it replaces the older segmented button", "Colours, through the theme", "Nothing"],
      web: ["Custom", "UI SDK's Segmented control", "Segmented control of UI SDK", "The value, one stop for Tab, and the arrow keys come from UI SDK", "The highlight, which can be dragged, and the lines between the choices"],
    },
    onIOS: { size: ".controlSize", equal: "Always, by the system", disabled: ".disabled", value: "selection:", options: "The tagged content", label: "The title", onChange: ".onChange(of:)" },
    play: {
      extent: [240, 44],
      start: { label: "Span", options: DAYS },
      semantics: { call: "choice", meanings: Semantics.choices, places: { page: Semantics.places.page, row: Semantics.places.row } },
      make: (properties) => SegmentedControl.create(properties).element,
    },
    live: ({ speed }) => days({ speed }),
    // The iOS version beside the web one. Pictures are cut by checks/ios-pictures.py.
    ios: [
      { label: "One choice out of three", picture: "control-light", on: "newest", dark: "control-dark", size: [402, 285], alt: "Day, Week and Month, with Week chosen", web: () => days({ still: 1 }) },
      { label: "At the accessibility text sizes it becomes a menu", picture: "text-large", on: "newest", size: [402, 285], alt: "The word Week with arrows up and down" },
    ],
    states: [
      { label: "Chosen", size: "A step lighter than the track", make: () => days({ still: 0 }) },
      { label: "On its way", size: "The line it passes is gone", make: () => days({ still: 0.5 }) },
      { label: "Disabled", size: "The words step back", make: () => days({ still: 0, disabled: true }) },
      { label: "Heights", size: "28, 36 pt", make: () => h("div", { style: "display:grid;gap:16px" }, days({ still: 0, size: "compact" }), days({ still: 0, size: "regular" })) },
    ],
    notes: [
      ["A highlight, not a fill", "The chosen one is only a step lighter than the track, so words and icons on it need no other colour. tintColor is left for what matters more, like the main button."],
      ["Lines between the others", "A thin line parts two choices when neither is chosen. It fades as the highlight comes near, and returns behind it."],
      ["Press or drag", "The highlight stays right under the finger, and settles on the nearest choice when let go."],
      ["The highlight fits each word", "When words differ in length, the width changes on the way. Choices can also share one width."],
      ["When it has to be clearer", "With more contrast asked for, the highlight gets an outline and the lines their full strength. A screen reader is told which one is chosen."],
      ["Change your mind midway", "Press another choice while it moves and it turns from where it is, at the speed it has."],
    ],
    values: [
      ["Height", "compact 28 pt, regular 36 pt, large 44 pt", "Foundations"],
      ["Gap around the highlight", "4 pt, concentric with the track", "Foundations"],
      ["Highlight width", "The word and 16 pt on each side, on the web at least 1.8 times the height", "Foundations"],
      ["Label", "label at 28 pt, control at 36 and 44 pt", "Foundations"],
      ["Colour", "lift on fill; every label in ink", "Foundations"],
      ["Slide spring", "close (the one that does not overshoot)", "Foundations"],
      ["Lines", "1 pt wide, half the height, soft at 35%; gone beside the highlight, whole from 12 pt away", "Chosen"],
      ["Held", "The highlight shrinks to 96%", "Chosen"],
      ["Drag starts", "After 4 pt", "Chosen"],
      ["Reduce Motion", "The highlight moves at once", "Chosen"],
    ],
    code: [
      { title: "iOS", note: "The system's picker, with nothing drawn over it. Built with Xcode and seen in the simulator, not tried on a device yet.", file: "entries/segmented/SegmentedControl.swift.txt" },
      { title: "Web", note: "Vercel's UI SDK for behaviour, still in beta, and this system's styles. The live version on this page works this way.", file: "entries/segmented/SegmentedControl.web.txt" },
    ],
  });
})();
