// Entry: the 4:3 card that everything here is archived on. Fields are described in the catalogue's README.md.
(function () {
  "use strict";
  const { h } = Catalog;
  const button = (still = null) => ({ content: ActionButton.create({ label: "Save", still }).element, extent: [84, 44] });
  const sample = (options = {}) => h("div", { style: "width:15rem" }, Card.create({ title: "Button", detail: "Button, Press", href: "#button", heading: "h3", tone: "surface", ...button(), ...options }));
  const still = (node) => h("div", { inert: true, style: "width:15rem" }, node);

  Catalog.add({
    id: "card",
    component: "Card",
    title: "Card",
    kind: "Component",
    tags: { "Element": ["Container"], "Trigger": ["Press"] },
    words: ["card", "4:3", "preview", "gallery", "grid", "link", "archive", "container"],
    extent: [240, 216], // a 240 x 180 picture and one line under it
    source: "Made for this page",
    added: "2026-12-26",
    lead: "One thing on a plain 4:3 surface, live, with its name under it. The gallery, the large view and every state on this page are this card at different sizes.",
    // On each platform: made as, the part in short, built from, leans on or sets, ours.
    platforms: {
      ios: ["Custom", "", "iOS has no card. In a list, use the system's rows instead", "A NavigationLink around it, so press, focus and the way back are the system's", "The surface with continuous corners, concentric with what lies inside, and the 4:3 stage"],
      android: ["System + custom", "Card", "Card of Material 3", "Colours, through the theme, the shape and the click", "The 4:3 stage inside"],
      web: ["Custom", "a native article", "An article with one native link that covers it. UI SDK has no card and none is needed", "The browser's own link", "The surface, the stage and its scale"],
    },
    live: () => sample(),
    // The iOS version beside the web one. Pictures are cut by checks/ios-pictures.py.
    ios: [
      { label: "A button on a card", picture: "card-light", on: "newest", dark: "card-dark", size: [450, 330], alt: "A 4:3 card with the button Save on it, and the words Button and Press under it", web: () => h("div", { style: "width:23.125rem" }, Card.create({ title: "Button", detail: "Press", href: "#button", heading: "h3", tone: "surface", ...button("rest") })) },
    ],
    states: [
      { label: "Picture", size: "Live, scaled as a whole", make: () => still(sample(button("rest"))) },
      { label: "Note", size: "Words where the picture would be", make: () => still(Card.note({ title: "Next component", detail: "What comes here next." })) },
    ],
    notes: [
      ["One composition at every size", "What is on the card is laid out on 400 × 300 pt and scaled as a whole. A card and its large view show the same picture, so one can grow into the other."],
      ["Small things come closer", "A component is enlarged at most twice, and never past a margin of 28 pt."],
      ["Two things to press", "The whole card is a link, but the component on it stays live: pressing the component uses it, pressing beside it opens the page."],
      ["Nothing behind the component", "The surface is plain. On the page it is surface; on a surface it takes fill, so that the card still shows."],
    ],
    values: [
      ["Shape", "4:3", "Chosen"],
      ["Corners", "card, 22 pt, continuous", "Foundations"],
      ["Colour", "surface on the page, fill on a surface", "Foundations"],
      ["Margin inside", "28 of 400 pt", "Chosen"],
      ["Largest scale", "Twice the actual size", "Chosen"],
      ["Name", "strong, 12 pt under the picture", "Foundations"],
      ["Detail", "small, in soft", "Foundations"],
      ["Focus ring", "ink, 2 pt, 6 pt inside the picture", "Chosen"],
    ],
    code: [
      { title: "iOS", note: "Custom, since iOS has no card. Built with Xcode and seen in the simulator, not tried on a device yet.", file: "entries/card/Card.swift.txt" },
      { title: "Web", note: "Native elements and this system's styles, with parts named as in UI SDK. The live version on this page works this way.", file: "entries/card/Card.web.txt" },
    ],
  });
})();
