// The view at #grid: the columns a page stands on, to see with and without them, and how to place things.
// It stands beside the parts and is not one of them: a part lies on it.
(function () {
  "use strict";
  const { h, section, table, wide } = Catalog;
  const { steps, fields, rows: ROWS, between, width } = Tokens.grid;
  const WIDE = ["compact", "medium", "expanded"];
  const key = (text) => h("p", { className: "key" }, text);
  const cell = (meaning, content, more) => ({ ...Semantics.cell(meaning), content, ...more });
  const say = (className, text, tag = "p") => h(tag, { className }, text);

  // MARK: Two samples, of an app that does not exist. See sample.js.

  /** The loaf of the sample app on a plain face in the tint, in place of a photo. */
  function picture(label) {
    const mark = Sample.mark(28);
    mark.classList.replace("lf-mark", "gs-loaf");
    mark.firstElementChild.remove();
    return h("div", { className: "gs-picture", role: "img", "aria-label": label, "data-corner": String(Tokens.corner.medium[0]) }, mark);
  }

  /** A sheet: its height is set, so there are rows too. Two sizes of type, one colour, and a field left free. */
  const sheet = () => Grid.create({ rows: ROWS, ratio: ["4 / 5", "16 / 10", "16 / 10"], cells: [
    cell("label", say("gs-label", "Loaf"), { start: 1, row: 1 }),
    cell("label", say("gs-label", "Issue 4"), { span: [2, 2, 2], start: [3, 3, 5], row: 1 }),
    cell("label", say("gs-label", "Notes for patient bakers"), { start: [1, 5, 7], row: [2, 1, 1] }),
    cell("label", say("gs-label", "Winter"), { start: [3, 7, 10], row: [2, 1, 1] }),
    cell("title", say("gs-cover", "Slow bread", "h3"), { start: 1, row: [3, 2, 2], rows: [2, 4, 4], hang: true }),
    cell("label", say("gs-label", "Method"), { span: [1, 2, 3], start: 1, row: [5, 7, 7] }),
    cell("note", say("gs-note", "Mix in the evening, then sleep. Most of the work is done by morning, and none of it by you."), { span: [3, 4, 3], start: [2, 3, 4], row: [5, 7, 7], rows: 2 }),
    cell("picture", picture("A loaf with three cuts"), { span: [2, 2, 3], start: [3, 7, 10], row: 7, rows: 2 }),
  ] });

  const figure = (name, amount, more) => cell("label", [say("gs-amount", amount), say("gs-label gs-quiet", name)], more);
  /** A page that scrolls: no rows, the words decide how tall it gets. */
  const page = () => Grid.create({ cells: [
    cell("label", say("gs-label", "Essay")),
    cell("title", say("gs-title", "Bread is mostly waiting", "h3"), { span: [4, 8, 9], start: [1, 1, 4], hang: true }),
    cell("note", say("gs-note", "Written in a cold kitchen, with a dough that took all night."), { start: 1 }),
    cell("reading", [
      say("gs-text", "A dough that is hurried tastes of flour. Left alone in a cool place, the same dough tastes of something, and nobody had to do anything for it."),
      say("gs-text", "So the plan starts from the hour you want to eat, and counts back. What lies between two steps is yours.")], { start: [1, 1, 4] }),
    figure("Flour", "500 g", { start: 1 }), figure("Water", "350 g"), figure("Starter", "100 g"), figure("Salt", "10 g"),
  ] });

  // MARK: The stage

  const ROOMS = [["Here", 0], ["Phone", 390], ["Tablet", 720], ["Desktop", 1184]];
  const textSize = () => (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16) / 16;

  /** Both samples, in a room of any width. One that is wider than the page is drawn smaller, as a whole. */
  function stage() {
    const made = [["A sheet", sheet(), ROWS], ["A page that scrolls", page()]].map(([name, grid, rows]) => {
      const paper = h("div", { className: `gs-paper${rows ? "" : " gs-page"}`, "data-corner": String(Tokens.corner.card[0]) }, grid.element);
      paper.style.setProperty("--tint-color", Sample.TINT);
      const frame = h("div", { className: "gs-frame" }, paper);
      return { grid, paper, frame, rows, figure: h("figure", {}, frame, h("figcaption", {}, h("b", {}, name), h("span", {}, rows ? `${rows} rows, because its height is set` : "No rows: what is on it decides how tall it gets"))) };
    });
    const sum = h("p", { className: "sum", role: "status" });
    let room = 0;
    const fit = () => {
      for (const { paper, frame } of made) {
        const there = frame.clientWidth, scale = room && there ? Math.min(1, there / room) : 1;
        paper.style.width = room ? `${room}px` : "";
        paper.style.transform = scale < 1 ? `scale(${scale})` : "";
        frame.style.height = scale < 1 ? `${paper.offsetHeight * scale}px` : "";
      }
      const at = room || made[0].frame.clientWidth, name = Grid.stepFor(at, textSize());
      if (at) sum.textContent = `${Math.round(at)} pt wide: ${name}, ${steps[name].columns === 1 ? "1 column" : `${steps[name].columns} columns`}`;
    };
    const sizes = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(fit);
    for (const { paper, frame } of made) { sizes?.observe(frame); sizes?.observe(paper); }
    const lines = SegmentedControl.create({ ...Semantics.choice("setting"), label: "Columns", options: [["Hidden", 0], ["Shown", 1]], value: 0, onChange: (on) => { for (const { grid } of made) grid.setLines(on); } });
    const rooms = SegmentedControl.create({ ...Semantics.choice("setting"), label: "Room", options: ROOMS, value: 0, onChange: (next) => { room = next; fit(); } });
    fit();
    return h("div", { className: "gs" },
      h("div", { className: "gs-controls" }, h("div", { className: "choice" }, h("span", { "aria-hidden": "true" }, "Columns"), lines.element), h("div", { className: "choice" }, h("span", { "aria-hidden": "true" }, "Room"), rooms.element), sum),
      ...made.map((each) => each.figure));
  }

  // MARK: What is said about it

  const one = (name) => steps[name];
  const COLUMNS = () => table(["Step", "From", "Columns", "One field", "Margin", "Gutter", "Usually"], Object.entries(steps).map(([name, { from, columns, margin, gutter }]) => [name, from ? `${from} pt` : "0", String(columns), columns === 1 ? "The whole width" : `${columns / fields} column${columns === fields ? "" : "s"}`, `${margin} pt`, `${gutter} pt`,
    { single: "A phone with very large text", compact: "A phone", medium: "A tablet, half a window", expanded: "A desktop, a wide tablet" }[name]]), { quiet: [6] });

  const MEANINGS = () => table(["Meaning", "What it is", ...WIDE.map((name) => `${name}, of ${one(name).columns}`)], Object.entries(Semantics.cells).map(([name, { use, set }]) => [name, use, ...set.span.map(String)]), { quiet: [1] });

  const RULES = [
    ["Begin at a field", `There are always ${fields} fields. What begins at one of them keeps its place when the columns change from 12 to 8 to 4. Only a label may begin between two fields.`],
    ["Line up what is seen", "Words line up by their words, a button with a face by its face, a picture by its edge. The first letter of a large title is moved onto the line, because its own room would hold it back."],
    ["Capitals meet in a row", "Large and small words begin at the height of their capitals, level with the top of a picture. On a sheet the last line can stand on the same line as a picture's lower edge."],
    ["Two sizes, far apart", "One thing is large, everything else is small. On a sheet the large one is cover, at least four times the small text. A size in between makes both look like a mistake."],
    ["Leave a field free", "At least one of the four stays empty beside or under the large thing. Room is part of the arrangement, not what is left of it."],
    ["One thing in tintColor", "A face or a picture. Words stay ink."],
    ["From the left, never justified", "Lines end where the words end. Stretched words tear holes into narrow columns."],
    ["The order is the order of reading", "First the label, then what it names. Each thing takes the next free columns, and what should begin a new row begins at column 1. A phone shows the same order, one under the other."],
    ["Inside a part, the part decides", "A button, a card or a dialog takes columns as a whole. What is in it follows its own rules, and its corners stay concentric."],
  ];
  const CHANGES = [
    ["Less room", "12 columns become 8, then 4. The fields stay. A note of one field takes two, then all four; labels stand in pairs on a phone."],
    ["Larger text", "The room is counted in the reader's text size. At 150% a window of 1200 pt has room for 800: it takes 8 columns, and nothing gets narrower than it can be read."],
    ["Very large text on a phone", "One column. Everything takes the whole width, in the order it is read. The cover stops growing before a word breaks, other long words are hyphenated where the browser can. The room between rows grows with the text."],
    ["A sheet with too many words", "It grows taller. Nothing is cut off, and nothing gets smaller to fit."],
    ["More room than it needs", `From ${width} pt on the columns stop growing and the margins take the rest. A sheet fills the room it is given.`],
    ["Part of a page", "The columns follow the room the grid itself has, not the window. Beside a sidebar it takes the step that fits there."],
  ];
  const PLATFORMS = [
    ["Margin", "The system's: scenePadding, or the margins of the list or scroll view. The grid adds none", "The screen's own, from Scaffold's padding and Material's margins for the window", "Ours, in the table above"],
    ["Steps", "By the room the grid has, as Apple asks: not by device or orientation. compact is an iPhone, expanded a full iPad", "Material's window size classes: compact, medium from 600 dp, expanded from 840 dp. The same numbers", "The same, as container queries in rem"],
    ["Columns and gutter", "ColumnGrid, ours. For equal things in rows the system's LazyVGrid, for one row of them containerRelativeFrame", "Compose's Grid with these columns and gaps, still experimental in 1.12. For equal things LazyVerticalGrid", "Grid, ours, on CSS grid"],
    ["Larger text", "Dynamic Type, through ScaledMetric. At the accessibility sizes an iPhone has one column", "sp. Divide the width by the font scale before choosing the step", "rem"],
    ["Right to left", "Leading and trailing", "start and end", "The columns begin at the right. The first letter is not moved"],
    ["Height of capitals", "Not done: a row lines up by the top of its views", "Not done", "text-box. A browser without it lines up by the top of the lines"],
    ["Rows", "Not in the package. A sheet is a picture or a page", "Rows of the same Grid", "For a sheet only"],
  ];
  const READ = [
    ["Columns", "12, seen as four groups of three: words and the block begin at 1, 4, 7 and 10, one date at 5", "12 in four fields", "Measured"],
    ["Margin", "2.3% of the width, 13 of 576", `${one("expanded").margin} pt on a sheet of 1120, 2.9%`, "Near it, from Spacing"],
    ["Gutter", "1.1%, about 6: half the margin", `${one("expanded").gutter} pt: half the margin, at every step`, "Measured"],
    ["Rows", "The block takes two of eight, with the gutter between", `${ROWS}`, "Fits one block, so it is a guess"],
    ["Sizes", "Two, about twelve to one", "Two: cover and small, up to nine to one", "Chosen, so that small text can be read"],
    ["Colour", "One, for all words and the block", "ink for words, tintColor for the picture", "One thing in tintColor"],
    ["Large title", "Its first letter stands 5 in from the column", "On the column", "Chosen"],
    ["Small text", "Justified", "From the left", "Chosen"],
    ["Block", "Sharp corners", `${Tokens.corner.medium[0]} pt, continuous`, "Corners"],
    ["Medium, compact, one column", "Not shown there", "8, 4 and 1", "Chosen. Where they begin is Material's"],
  ];

  Catalog.grid = () => {
    const code = (title, note, file) => {
      const block = CodeBlock.create({ text: "Loading", note });
      fetch(file).then((r) => (r.ok ? r.text() : Promise.reject(r.status))).then(block.setText, () => block.setText(`Could not load ${file}.`));
      return section(title, block.element);
    };
    return h("div", { className: "detail" },
      h("div", { className: "lead" }, h("h1", { tabIndex: -1 }, "Grid"),
        h("p", {}, "The columns a page stands on. It is not a part: parts, words and pictures lie on it, and that is why they belong together.")),
      section("With and without the columns", key("Two samples made for this page. Show the columns, or give them less room. They are for Loaf, an app that does not exist."), stage()),
      section("Columns", key(`Four fields at every width. What changes is how finely they are divided. The gutter is half the margin, and ${between} pt lie between one row of things and the next.`), wide("Columns", COLUMNS())),
      section("What takes how much", key("Say what a thing is, and it knows its columns. Set another number where the page needs one. A title that begins at the second field takes nine."), wide("Meanings on the grid", MEANINGS())),
      section("Placing things", h("dl", { className: "notes" }, ...RULES.map(([name, text]) => h("div", {}, h("dt", {}, name), h("dd", {}, text))))),
      section("When the room changes", h("dl", { className: "notes" }, ...CHANGES.map(([name, text]) => h("div", {}, h("dt", {}, name), h("dd", {}, text))))),
      section("When to use it", h("div", { className: "columns" },
        h("div", {}, h("h3", {}, "For"), h("p", {}, "Pages that present or tell something, covers and sheets, a dashboard, and any screen where things of different widths stand beside each other.")),
        h("div", {}, h("h3", {}, "Not for"), h("p", {}, "A list, a form, settings, one column of text. There the system's margin is enough. Equal things in rows are a plain grid of cards.")),
        h("div", {}, h("h3", {}, "Rows"), h("p", {}, "Only for a sheet: a cover, a slide, a picture to share. On a page that scrolls, distances come from Spacing.")))),
      section("On each platform", key("The columns are the same everywhere. The margin belongs to the platform."), wide("On each platform", table(["", "iOS", "Android", "Web"], PLATFORMS))),
      section("Properties", key("Of the grid, and of each thing on it. A value per step is written [compact, medium, expanded]; one value alone holds for all three."),
        wide("Properties of the grid", table(["Property", "Controls", "What it decides", "Values", "Starts as"], Properties.rows(Grid.properties), { quiet: [1, 2] })),
        h("div", { className: "after" }, wide("Properties of a cell", table(["Of a cell", "Controls", "What it decides", "Values", "Starts as"], Properties.rows(Grid.cell), { quiet: [1, 2] })))),
      section("As read, and here", key("Measured on a sheet in the Swiss manner, 576 points wide. Its words, name and picture are not used."), wide("As read, and here", table(["Part", "As read", "Here", "Basis"], READ, { quiet: [1] }))),
      code("On the web", "Say what each thing is, in the order it is read.", "grid/Grid.web.txt"),
      code("On iOS", "ColumnGrid, in the package MuUI.", "grid/ColumnGrid.swift.txt"));
  };
})();
