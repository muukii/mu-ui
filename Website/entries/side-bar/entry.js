// Entry: the list at the side of this page. Fields are described in the catalogue's README.md.
(function () {
  "use strict";
  const { h } = Catalog;
  const GROUPS = [
    { items: [["Library", "#library"], ["Foundations", "#shared"]] },
    { title: "Primitives", items: [["Search field", "#one"], ["Segmented control", "#two"], ["Button", "#three"]] },
  ];
  /** The places in the pictures of the iOS version. */
  const SAME = [{ items: [["Library", "#library"], ["Foundations", "#shared"]] }, { title: "Primitives", items: [["Search field", "#one"], ["Filter chip", "#two"], ["Button", "#three"]] }];
  const side = (current = "#library") => {
    const made = SideBar.create({ label: "Sample places", groups: GROUPS, current, onSelect: (href, event) => { event.preventDefault(); made.setCurrent(href); } });
    return h("div", { style: "width:13rem" }, made.element);
  };
  const still = (current) => h("div", { inert: true }, side(current));

  Catalog.add({
    id: "side-bar",
    component: "SideBar",
    title: "Sidebar",
    kind: "Component",
    tags: { "Element": ["Navigation"], "Trigger": ["Press"] },
    words: ["sidebar", "side", "navigation", "nav", "menu", "list", "links", "tree", "contents", "drawer"],
    extent: [208, 196],
    source: "Made for this page",
    added: "2026-12-27",
    lead: "Every place there is, in one list that stays while the page changes. The one beside this page is the same component.",
    // On each platform: made as, the part in short, built from, leans on or sets, ours.
    platforms: {
      ios: ["System", "NavigationSplitView", "NavigationSplitView with a List and its sections; TabView with .sidebarAdaptable where there are few places", "Titles, symbols and the tint. No background of our own, so that Liquid Glass shows", "Nothing"],
      android: ["System", "NavigationRail, navigation drawer", "On a large screen NavigationRail, or PermanentNavigationDrawer for many places; ModalNavigationDrawer on a phone", "Colours, through the theme", "Nothing"],
      web: ["Custom", "native links", "Native links and lists in a nav element, and a native popover when there is little room", "The browser's own links, history and focus", "The layout, and the mark on the current place"],
    },
    live: () => side(),
    // The iOS version beside the web one. Pictures are cut by checks/ios-pictures.py.
    ios: [
      { label: "The first place chosen", picture: "ipad-light", dark: "ipad-dark", on: "pad", size: [500, 378], alt: "Library, chosen, and Foundations; under the heading Primitives, Search field, Filter chip and Button", web: () => h("div", { style: "width:13rem" }, SideBar.create({ label: "Sample places", groups: SAME, current: "#library" }).element) },
      { label: "On iPhone it is the first screen", picture: "phone-light", dark: "phone-dark", on: "phone", size: [402, 326], alt: "A list with the title Library: Library and Foundations, then Primitives with Search field and Filter chip" },
    ],
    states: [
      { label: "First place", size: "Marked with the quiet tint", make: () => still() },
      { label: "Inside a group", size: "The mark moves, nothing else does", make: () => still("#two") },
    ],
    notes: [
      ["One mark", "The current place has a quiet tint behind it and tint-ink on it. Everything else is soft."],
      ["Places first, parts after", "The main places stand at the top without a heading, so they are always there. The groups follow in the order the system is built in."],
      ["It keeps up", "While you read Foundations, the mark follows the section you are in, and the list scrolls to keep it in view."],
      ["Little room", "Under 64 rem the list leaves the side and opens from a button in the bar. It closes when you choose."],
      ["Room to press", "Rows are 28 pt with a mouse and 44 pt with a finger."],
    ],
    values: [
      ["Row", "28 pt, 44 with a finger", "Foundations"],
      ["Text", "small; group titles 600", "Foundations"],
      ["Mark", "tint-fill and tint-ink, corner 8 pt", "Foundations"],
      ["Between groups", "24 pt", "Foundations"],
      ["Width here", "15 rem", "Chosen"],
    ],
    code: [
      { title: "iOS", note: "The system's split view and list. Needs iOS 17. Built with Xcode and seen in the simulator, not tried on a device yet.", file: "entries/side-bar/SideBar.swift.txt" },
      { title: "Web", note: "Native links and a native popover. The live version on this page works this way.", file: "entries/side-bar/SideBar.web.txt" },
    ],
  });
})();
