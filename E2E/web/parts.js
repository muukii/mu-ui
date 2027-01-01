// One part at a time, as /?part=button. The same names, words and answers as in ios and android.
(function () {
  "use strict";
  const main = document.querySelector("main");
  const el = (tag, ...children) => { const node = document.createElement(tag); node.append(...children); return node; };

  // What the part told the app last. The tests read it here.
  const answer = el("p", "Nothing yet");
  answer.dataset.testid = "answer";
  const say = (text) => { answer.textContent = text; };

  // A place to go to, for the parts that lead somewhere.
  const place = el("h1", "Library");
  const go = (name) => (_, event) => { event.preventDefault(); place.textContent = name; };

  const button = (meaning, label, more) => ActionButton.create({ ...Semantics.button(meaning), label, ...more }).element;

  const parts = {
    button() {
      let presses = 0;
      const press = (label) => () => say(`${label} ${++presses}`);
      return [
        button("primary", "Save", { onPress: press("Save") }),
        button("secondary", "Draft", { onPress: press("Draft") }),
        button("quiet", "Close", { onPress: press("Close") }),
        ActionButton.create({ ...Semantics.button("primary", "over"), label: "Add", icon: "M10 4V16M4 10H16", onPress: press("Add") }).element,
        button("primary", "Not now", { disabled: true, onPress: press("Not now") }),
        answer,
      ];
    },
    // Only on the web: what a page asks of a button and an app does not.
    "button-web"() {
      let starts = 0, finish;
      const work = () => { say(`Working ${++starts}`); return new Promise((resolve) => { finish = resolve; }); };
      return [
        button("secondary", "Read more", { href: "#more" }),
        button("primary", "Send", { onPress: work }),
        el("div", Object.assign(el("button", "Finish the work"), { onclick: () => { say(`Sent ${starts}`); finish(); } })),
        answer,
      ];
    },
    segmented: () => [
      SegmentedControl.create({ label: "Span", options: [["Day", "Day"], ["Week", "Week"], ["Month", "Month"]], value: "Week", onChange: say }).element,
      answer,
    ],
    "filter-chips": () => [
      FilterChips.create({ label: "Filters", options: [["All", "All", 12], ["Motion", "Motion", 5], ["Input", "Input", 3]], value: "All", onChange: say }).element,
      answer,
    ],
    "color-capsules": () => [
      ColorCapsules.create({ label: "Colour", options: [["Navy", "#1c3f7c"], ["Rose", "#f2b8c4"], ["Steel", "#9aa3ad"]], value: "Navy", custom: true, onChange: say }).element,
      answer,
    ],
    card() {
      const card = Card.create({ title: "Pancakes", detail: "20 min", href: "#pancakes", extent: [90, 44], content: button("primary", "Like", { onPress: () => say("Like") }) });
      card.style.width = "300px";
      addEventListener("hashchange", () => main.replaceChildren(el("h1", "Pancakes, step by step")));
      return [card, answer];
    },
    "code-block": () => [CodeBlock.create({ note: "On iOS", text: "let one = 1\nlet two = 2" }).element],
    "search-field"() {
      const names = ["Button", "Card", "Code block", "Filter chip", "Table"], list = el("ul");
      const show = (query) => list.replaceChildren(...names.filter((name) => name.toLowerCase().includes(query.toLowerCase())).map((name) => el("li", name)));
      show("");
      return [SearchField.create({ onInput: show }).element, list];
    },
    dialog() {
      const make = (question) => Dialog.create({ ...question, onAnswer: (value) => say(value ?? "Cancel") });
      const quit = make({ title: "Quit Loaf?", text: "A timer is still running.", answers: [{ label: "Cancel", meaning: "cancel" }, { label: "Quit", meaning: "confirm" }] });
      const remove = make({ title: "Delete this recipe?", text: "Your notes on it go too.", answers: [{ label: "Cancel", meaning: "cancel" }, { label: "Delete", meaning: "destructive" }] });
      return [button("secondary", "Ask", { onPress: quit.open }), button("secondary", "Ask about a deletion", { onPress: remove.open }), answer, quit.element, remove.element];
    },
    table: () => [DataTable.create({
      heads: ["Part", "Value", "Basis"], quiet: [2],
      rows: [["Height", "44 pt", "Foundations"], ["Side padding", "24 pt", "Foundations"], ["Pressed", "97%", "Chosen"]],
    }).element],
    "top-bar": () => {
      const bar = TopBar.create({ label: "Main", home: ["Everything", "#"], links: [["Library", "#library"], ["Foundations", "#foundations"]], onSelect: (href, event) => { bar.setCurrent(href); go(href === "#foundations" ? "Foundations" : "Library")(href, event); } });
      return [bar.element, place];
    },
    "side-bar": () => {
      const names = (...all) => all.map((name) => [name, `#${name}`]);
      const bar = SideBar.create({
        label: "Everything", current: "#Library", onSelect: (href, event) => { bar.setCurrent(href); go(href.slice(1))(href, event); },
        groups: [{ items: names("Library", "Foundations") }, { title: "Primitives", items: names("Search field", "Filter chip", "Button") }, { title: "Components", items: names("Top bar", "Card", "Table") }],
      });
      return [bar.element, place];
    },
    // Only on the web for now: what is checked is where things lie, and the package has its own tests for that.
    grid() {
      const cell = (meaning, name, more) => ({ ...Semantics.cell(meaning), ...more, content: el("p", name) });
      const grid = Grid.create({ lines: true, cells: [
        cell("label", "Essay"),
        cell("title", "Time is the fifth ingredient", { span: [4, 8, 9], start: [1, 1, 4] }),
        cell("note", "Written in a cold kitchen.", { start: 1 }),
        cell("reading", "A dough that is hurried tastes of flour.", { start: [1, 1, 4] }),
        cell("label", "Flour", { start: 1 }), ...["Water", "Starter", "Salt"].map((name) => cell("label", name)),
      ] }).element;
      grid.style.width = "100%";
      return [grid];
    },
    sheet() {
      const at = (row, rows, more) => ({ row, rows, start: 1, span: 4, ...more });
      const sheet = Grid.create({ rows: 8, ratio: "4 / 5", cells: [
        { ...at(1, 2), content: el("p", "Bread") },
        { ...at(5, 2), content: el("p", "Mix in the evening, then sleep.") },
        { ...at(7, 2), content: el("p", "Winter") },
      ] }).element;
      sheet.style.width = "100%";
      return [sheet];
    },
    "reveal-capsule": () => [RevealCapsule.create({ label: "Scroll to tab", icon: '<circle cx="8" cy="8" r="5"/>', onPress: () => say("Scroll to tab") }).element, answer],
  };

  const name = new URLSearchParams(location.search).get("part");
  if (!(name in parts)) throw new Error(`No part is called "${name}". There are ${Object.keys(parts).join(", ")}`);
  main.append(...parts[name]());
  Card.settle();
})();
