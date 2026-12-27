// The view at #semantics: the three layers, and what every meaning becomes. Read from semantics.js.
(function () {
  "use strict";
  const { h, section, table, wide } = Catalog;
  const PLUS = "M10 4V16M4 10H16";
  const LABELS = { primary: "Save", secondary: "Draft", quiet: "Close", confirm: "Quit", cancel: "Cancel", destructive: "Delete" };

  const spec = (name, value, use) => h("div", { className: "spec" }, h("b", {}, name), h("span", {}, value), h("small", {}, use));
  const tile = (node, ...words) => h("div", {}, h("div", { className: "sample", "data-corner": String(Tokens.corner.medium[0]) }, node), spec(...words));
  const inWords = (set) => Object.entries(set).map(([name, value]) => `${name}: ${value}`).join(", ");
  const key = (text) => h("p", { className: "key" }, text);

  const LAYERS = [
    ["Semantics", "What it means", "primary, cancel, destructive, in a dialog, text-secondary. The only layer a screen has to speak."],
    ["Properties", "How it can look", "kind, size, shape. Every component has its own, and they carry no meaning."],
    ["Foundations", "The values", "tintColor, 36 pt, a corner of 11 pt. They know nothing about buttons."],
  ];

  /** The values a button's properties come down to. */
  function values({ kind, size, shape }) {
    const [face, words] = { filled: ["emphasis", "on-emphasis"], soft: ["emphasis-soft", "emphasis-text"], plain: [null, "emphasis-text"], floating: ["over", "on-over"] }[kind];
    const of = (name) => (name ? `${name}, which is ${Semantics.colors[name][0]}` : "None");
    return [["Face", of(face)], ["Label", of(words)], ["Height", `${Tokens.height[size][0]} pt`], ["Corner", shape === "rounded" ? `${Tokens.rounded[size]} pt` : "Half the height"]];
  }

  /** One button, followed from its meaning down to its values. */
  function follow() {
    let now = { meaning: "cancel", place: "box" };
    const stage = h("div", { className: "sample tall", "data-corner": String(Tokens.corner.medium[0]) });
    const lists = LAYERS.map(() => h("dl", {}));
    const fill = (list, rows) => list.replaceChildren(...rows.map(([term, text]) => h("div", {}, h("dt", {}, term), h("dd", {}, text))));
    const pick = (what, names) => {
      return FilterChips.create({ ...Semantics.choice("filter", "row"), label: what, options: names.map((name) => [name, name]), value: now[what], onChange: (name) => { now[what] = name; draw(); } }).element;
    };
    const meaning = pick("meaning", Object.keys(Semantics.actions)), place = pick("place", Object.keys(Semantics.places));
    function draw() {
      const set = Semantics.button(now.meaning, now.place);
      stage.replaceChildren(ActionButton.create({ ...set, label: LABELS[now.meaning], icon: now.place === "over" ? PLUS : null }).element);
      DesignPlayground.continuousCorners(stage);
      fill(lists[0], [["Meaning", now.meaning], ["Place", now.place]]);
      fill(lists[1], Object.entries(set));
      fill(lists[2], values(set));
    }
    draw();
    return [
      key("Pick a meaning and a place, and follow it down."),
      h("div", { className: "picks" }, h("span", {}, "Meaning"), meaning, h("span", {}, "Place"), place),
      h("div", { className: "layers" }, stage, ...LAYERS.map(([name, what], i) => h("div", {}, h("h3", {}, name), h("p", {}, what), lists[i]))),
    ];
  }

  const layers = () => [
    h("div", { className: "columns" }, ...LAYERS.map(([name, what, text]) => h("div", {}, h("h3", {}, name), h("p", {}, `${what}: ${text}`)))),
    key("Each layer speaks only to the one below it. A screen says cancel; semantics turns that into soft and rounded; the button turns those into colours and points. So a look can change without touching a screen, and a screen can be read without seeing it."),
  ];

  const actions = () => [
    key("What a button does for the person. Two meanings may look alike and still stay apart: a destructive button is filled like a primary one here, but an iPhone is told that it is destructive."),
    h("div", { className: "tokens wide" }, ...Object.entries(Semantics.actions).map(([name, { use, set }]) => tile(ActionButton.create({ ...Semantics.button(name), label: LABELS[name] }).element, name, inWords(set), use))),
    h("div", { className: "after" }, wide("Actions on each platform", table(["Meaning", "On this system", "iOS", "Android"], Object.entries(Semantics.actions).map(([name, { set, ios, android }]) => [name, inWords(set), ios, android])))),
  ];
  const places = () => [
    key("Where it stands. The place decides size and shape, and has the last word over the meaning."),
    h("div", { className: "tokens wide" }, ...Object.entries(Semantics.places).map(([name, { use, set }]) => tile(ActionButton.create({ ...Semantics.button("primary", name), label: name === "over" ? "Add" : "Save", icon: name === "over" ? PLUS : null }).element, name, inWords(set), use))),
  ];
  const choices = () => {
    const options = { view: [["Day", 0], ["Week", 1]], setting: [["Fit", 0], ["Actual", 1]], filter: [["All", 0, 12], ["New", 1, 3]] };
    const names = { SegmentedControl: "Segmented control", FilterChips: "Filter chips" };
    return [h("div", { className: "tokens wide" }, ...Object.entries(Semantics.choices).map(([name, { use, part }]) =>
      tile(window[part].create({ ...Semantics.choice(name), label: name, options: options[name] }).element, name, names[part], use)))];
  };
  const colors = () => [
    key("A colour is named for what it says, never for how it looks. Components use these names only. Several may share a value today and part tomorrow."),
    h("div", { className: "tokens" }, ...Object.entries(Semantics.colors).map(([name, [value, use]]) =>
      h("div", {}, h("div", { className: "swatch", "data-corner": String(Tokens.corner.medium[0]), style: `background:var(--color-${name});box-shadow:inset 0 0 0 1px var(--color-separator)` }), spec(name, value === "tint-color" ? "tintColor" : value, use)))),
    h("div", { className: "after" }, wide("Colours on each platform", table(["Meaning", "On the web", "Value", "Colour role in Material 3"], Object.entries(Semantics.colors).map(([name, [value, , android]]) => [name, `--color-${name}`, value, android])))),
  ];

  const own = () => [
    key("Every property of every component, from the components themselves. The page of each one says what they do, and lets you try them."),
    wide("Properties", table(["Component", ...Object.values(Properties.groups).slice(0, 3)], Catalog.entries.filter((entry) => entry.component && entry.kind !== "Page part").map((entry) => {
      const rows = Properties.rows(window[entry.component].properties);
      return [entry.title, ...["Look", "State", "Content"].map((group) => rows.filter((row) => row[1] === group).map(([name]) => name).join(", ") || "\u2013")];
    }))),
  ];

  const RULES = [
    ["Say the meaning first", "Look for a meaning and a place that fit. That is enough for almost everything."],
    ["Set a property where none fits", "One screen may need something of its own. Properties given after the meaning win."],
    ["Name it the second time", "The same properties for the same reason in two places are a meaning without a name. Give it one here."],
    ["Name what it says", "cancel, not grey. text-secondary, not light. The name has to stay true when the look changes."],
  ];
  const rules = () => [h("ol", { className: "steps-list" }, ...RULES.map(([name, text]) => h("li", {}, h("b", {}, name), h("p", {}, text)))),
    h("div", { className: "after" }, CodeBlock.create({ note: "On the web: the meaning is spread first, the rest follows.", text: 'ActionButton.create({ ...Semantics.button("cancel", "box"), label: "Cancel" });\n\n.note { color: var(--color-text-secondary); }' }).element)];

  const SECTIONS = [
    ["Three layers", layers],
    ["From meaning to look", follow],
    ["Actions", actions],
    ["Places", places],
    ["Choices", choices],
    ["Colours by meaning", colors],
    ["Properties of each component", own],
    ["Using and adding meanings", rules],
    ["Semantics on iOS", () => [CodeBlock.create({ note: "The same layer for iOS. Not compiled yet.", text: Semantics.swift() }).element]],
  ];

  Catalog.semantics = () => h("div", { className: "detail" },
    h("div", { className: "lead" }, h("h1", { tabIndex: -1 }, "Semantics"),
      h("p", {}, "The layer on top. It gives looks and colours their meaning, so that a screen says what a thing is and the system decides how that looks.")),
    ...SECTIONS.map(([title, make]) => section(title, ...make())));
})();
