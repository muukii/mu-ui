// Entry: the bar at the top of this page. Fields are described in the catalogue's README.md.
(function () {
  "use strict";
  const { h } = Catalog;
  const LINKS = [["Library", "#library"], ["Shared", "#shared"]];
  /** The bar without its search, or with nothing but it: at 344 points it is always the narrow layout. */
  const bar = ({ current = "#library", search = null, links = LINKS } = {}) => {
    const made = TopBar.create({ label: "Sample views", home: ["Sample home", "#library"], links, current,
      search: SearchField.create({ label: "Sample search", value: search ?? "" }).element,
      onSelect: (href, event) => { event.preventDefault(); made.setCurrent(href); } });
    return h("div", { style: "width:21.5rem" }, made.element);
  };
  const still = (options) => h("div", { inert: true }, bar(options));

  Catalog.add({
    id: "top-bar",
    component: "TopBar",
    title: "Top bar",
    kind: "Component", uses: ["search-field"],
    tags: { "Element": ["Navigation"], "Trigger": ["Press", "Type"] },
    words: ["bar", "header", "navigation", "nav", "links", "tabs", "search", "menu"],
    extent: [344, 68],
    source: "Made for this page",
    added: "2026-12-26",
    lead: "Where you are, where else you can go, and a search. The bar of this page is the same component, with a name in place of the links, since a sidebar holds them there. Press the search to see it open over the links.",
    // On each platform: made as, the part in short, built from, leans on or sets, ours.
    platforms: {
      ios: ["System", "TabView, NavigationStack", "TabView, with a tab of role .search; NavigationStack and .toolbar inside each tab", "Titles, symbols and the tint. No background of our own, so that Liquid Glass shows", "Nothing"],
      android: ["System", "TopAppBar, NavigationBar", "TopAppBar with NavigationBar, or NavigationRail on a large screen", "Colours, through the theme. At most five places", "Nothing"],
      web: ["Custom", "native links", "Native links in a nav element, and the search field of this system", "The browser's own links, history and focus", "The layout, and the search that opens over the links"],
    },
    live: () => bar(),
    // The iOS version beside the web one. Pictures are cut by checks/ios-pictures.py.
    ios: [
      { label: "Two places and a search", picture: "phone-light", dark: "phone-dark", on: "phone", size: [402, 285], alt: "Library, chosen, Foundations, and a search", note: "The system places it at the bottom", web: () => bar({ links: [["Library", "#library"], ["Foundations", "#shared"]] }) },
      { label: "On iPad the same tabs are a sidebar", picture: "ipad-light", dark: "ipad-dark", on: "pad", size: [500, 352], alt: "A sidebar with Library, chosen, Foundations and Search beside the content" },
    ],
    states: [
      { label: "First view", size: "The current link in ink", make: () => still() },
      { label: "Second view", size: "The others in soft", make: () => still({ current: "#shared" }) },
      { label: "Searching", size: "The search takes the links' place", make: () => still({ search: "Capsule" }) },
    ],
    notes: [
      ["Ink says where you are", "The current link is ink and the others are soft. Weight and size stay the same, so nothing shifts when you move."],
      ["No tint on the links", "The bar is always there, so it stays quiet. Only the mark takes tintColor."],
      ["Narrow, the search opens over the links", "It takes the room that is left and, while it is used, the links' place too. Clear it, and the links are back."],
      ["Many places", "Three or four links fit here. With more, a sidebar holds them, and the bar keeps the name and the search."],
      ["It goes by its own width", "The layout follows the space the bar has, not the size of the window. That is why this small one behaves like the bar on a phone."],
    ],
    values: [
      ["Height", "68 pt, links 44 pt", "Chosen"],
      ["Links", "strong; control when narrow", "Foundations"],
      ["Colour", "ink and soft on ground", "Foundations"],
      ["Mark", "28 pt, corner small, tint-color", "Foundations"],
      ["Gaps", "24 pt, 4 pt when narrow", "Foundations"],
      ["Narrow", "Up to 620 pt; the mark goes at 340 pt", "Chosen"],
      ["Search", "At most 340 pt wide", "Chosen"],
    ],
    code: [
      { title: "iOS", note: "The system's tabs and navigation. Needs iOS 18; what is new in iOS 26 is used where it exists. Built with Xcode and seen in the simulator, not tried on a device yet.", file: "entries/top-bar/TopBar.swift.txt" },
      { title: "Web", note: "Native links, and the search field, which is built on Vercel's UI SDK (still in beta). The live version on this page works this way.", file: "entries/top-bar/TopBar.web.txt" },
    ],
  });
})();
