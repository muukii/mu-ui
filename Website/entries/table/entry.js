// Entry: the table of values used on this page. Fields are described in the catalogue's README.md.
(function () {
  "use strict";
  const { h } = Catalog;
  const ROWS = [["Height", "44 pt", "Foundations"], ["Label", "control", "Foundations"], ["Pressed", "97%", "Chosen"]];
  const table = (options = {}) => h("div", { style: "width:21.5rem" },
    DataTable.create({ heads: ["Part", "Value", "Basis"], rows: ROWS, quiet: [2], strong: (cell) => cell === "Chosen", ...options }).element);

  Catalog.add({
    id: "table",
    component: "DataTable",
    title: "Table",
    kind: "Component",
    tags: { "Element": ["Container"] },
    words: ["table", "rows", "columns", "values", "comparison", "data", "list"],
    extent: [344, 188], // a head and three rows of one line
    source: "Made for this page",
    added: "2026-12-26",
    lead: "Short facts side by side. The values, the comparisons and the list of what is not used on this page are this table.",
    // On each platform: made as, the part in short, built from, leans on or sets, ours.
    platforms: {
      ios: ["System", "Table, List", "Table on iPad and Mac; List with LabeledContent on iPhone", "Text styles, and which columns step back", "Nothing"],
      android: ["Custom", "", "Material 3 has no table. A few facts are ListItems; more are a LazyColumn of rows", "ListItem's text styles and dividers, headings marked for TalkBack", "Columns of one width, on large screens"],
      web: ["Custom", "a native table", "A native table element. UI SDK has no plain table and none is needed", "The browser's own table semantics", "The look, and columns that step back"],
    },
    live: () => table(),
    // The iOS version beside the web one. Pictures are cut by checks/ios-pictures.py.
    ios: [
      { label: "Three facts", picture: "phone-light", dark: "phone-dark", on: "phone", size: [402, 292], alt: "Height 44 pt, Foundations; Side padding 24 pt, Foundations; Pressed 97%, Chosen", note: "On iPhone, a list", web: () => table({ rows: [["Height", "44 pt", "Foundations"], ["Side padding", "24 pt", "Foundations"], ["Pressed", "97%", "Chosen"]] }) },
      { label: "On iPad it has columns, here with large text", picture: "ipad-large", on: "pad", size: [1010, 714], alt: "The same facts in three columns: Part, Value and Basis" },
    ],
    states: [
      { label: "A quiet column", size: "The basis steps back", make: () => table() },
      { label: "Comparison", size: "The original steps back", make: () => table({ heads: ["Part", "Original", "This system"], rows: [["Height", "27 pt", "28 pt"], ["Corners", "Capsule", "Capsule"], ["Padding", "10.5 pt", "12 pt"]], quiet: [1] }) },
      { label: "Long text", size: "Wraps inside its column", make: () => table({ heads: ["Not used", "Instead"], rows: [["Ovals", "A circle or a continuous capsule, short ones included"], ["A second accent colour", "tintColor and the colours worked out from it"]], quiet: [] }) },
    ],
    notes: [
      ["Lines, and nothing else", "A thin line under each row is enough to follow it across. No boxes, no stripes, no colour behind the head."],
      ["Quiet columns", "The column that only explains is soft, so the eye goes to the one that answers."],
      ["One cell can speak up", "A single cell takes a heavier weight when it differs from the rest, such as a value that was chosen and not measured."],
      ["Digits of one width", "Numbers line up from row to row."],
    ],
    values: [
      ["Text", "small, digits of one width", "Foundations"],
      ["Cell padding", "12 pt above, below and after", "Foundations"],
      ["Line", "line, 1 pt", "Foundations"],
      ["Head and quiet columns", "soft", "Foundations"],
      ["The cell that speaks up", "Weight 600", "Chosen"],
    ],
    code: [
      { title: "iOS", note: "The system's table where there is room, its list where there is not. Built with Xcode and seen in the simulator, not tried on a device yet.", file: "entries/table/DataTable.swift.txt" },
      { title: "Web", note: "Native elements and this system's styles, with parts named as in UI SDK. The live version on this page works this way.", file: "entries/table/DataTable.web.txt" },
    ],
  });
})();
