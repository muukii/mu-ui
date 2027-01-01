// The site around the components: a gallery, and one view per entry at #<id>.
// An entry is plain data; see README.md for its fields.
(function () {
  "use strict";
  const kit = DesignPlayground;
  const entries = [];
  const state = { q: "", tag: null, open: null, scroll: 0, tint: Tokens.tints[0], looks: { theme: "auto", text: "1", contrast: "auto" } };

  const h = (tag, props = {}, ...children) => {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(props)) {
      if (key in node && key !== "style") node[key] = value;
      else node.setAttribute(key, value);
    }
    node.append(...children.filter((child) => child != null && child !== false));
    return node;
  };
  const ARROW = { left: "M12.75 4.5L7.25 10L12.75 15.5", right: "M7.25 4.5L12.75 10L7.25 15.5" };
  const day = (iso) => { const [y, m, d] = iso.split("-").map(Number); return `${"Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ")[m - 1]} ${d}, ${y}`; };
  // What the parts are made of decides where they stand: foundations, then primitives, then components.
  const LEVELS = [
    ["Primitive", "Primitives", "One control each, made from the foundations alone."],
    ["Component", "Components", "Put together from primitives, or made for one job."],
    ["Page part", "Landing page parts", "What a page that presents one app is made of. For the web only.", ["See them together", "#sample"]],
  ];
  const tagsOf = (entry) => Object.values(entry.tags).flat();

  // MARK: Finding

  const plain = (text) => text.normalize("NFKC").toLowerCase();
  const matches = (entry) => (!state.tag || tagsOf(entry).includes(state.tag))
    && plain(state.q).split(/\s+/).filter(Boolean).every((word) => plain([entry.title, entry.kind, entry.lead, ...tagsOf(entry), ...(entry.words ?? [])].join(" ")).includes(word));

  // MARK: Gallery

  // Every entry is archived on one 4:3 card: a live component on a plain surface.
  const picture = (entry, content, size) => ({ id: entry.id, extent: entry.extent, content, size });
  const card = (entry) => Card.create({ ...picture(entry, entry.live({ speed: () => 1 }), "small"), title: entry.title, detail: tagsOf(entry).slice(0, 3).join(", "), href: `#${entry.id}` });
  /** The tags of all entries with how often each is used: first what things are, then what starts them, then how they move. */
  function tagCounts() {
    const counts = new Map();
    for (const kind of new Set(entries.flatMap((entry) => Object.keys(entry.tags)))) {
      for (const entry of entries) for (const tag of entry.tags[kind] ?? []) counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
    return counts;
  }

  function gallery() {
    const levels = LEVELS.map(([kind, title, lead, more]) => {
      const grid = h("div", { className: "grid" });
      return { kind, grid, element: h("section", { className: "level" }, h("h2", {}, title), h("p", {}, lead), more && h("p", {}, ActionButton.create({ ...Semantics.button("secondary", "row"), label: more[0], href: more[1] }).element), grid) };
    });
    const status = h("p", { className: "found", role: "status" });
    const filters = FilterChips.create({ ...Semantics.choice("filter"), label: "Filters", options: [["All", null, entries.length], ...[...tagCounts()].map(([tag, count]) => [tag, tag, count])], value: state.tag, onChange: (tag) => { state.tag = tag; fill(); } });
    filters.element.classList.add("filters");

    const fill = () => {
      const found = entries.filter(matches);
      const all = !state.tag && !state.q.trim();
      filters.select(state.tag);
      for (const { kind, grid, element } of levels) {
        const own = found.filter((entry) => entry.kind === kind);
        grid.replaceChildren(...own.map(card));
        element.hidden = !own.length;
      }
      if (all) levels.at(-1).grid.append(Card.note({ title: "Next component", detail: "A screenshot or recording of a UI is rebuilt with this system's colour, type, corners and motion, and added here." }));
      status.textContent = all ? "" : found.length ? `${found.length} found` : "Nothing matches. Try a shorter word or clear the filter.";
      Card.settle();
    };
    const view = h("div", { className: "gallery" },
      h("div", { className: "hero" }, h("h1", { tabIndex: -1 }, "Mu", h("wbr"), "Design", h("wbr"), "System"),
        h("p", {}, "UI worth keeping, measured, brought to one look and one way of moving, and rebuilt so you can touch it.")),
      filters.element, status, h("div", {}, ...levels.map(({ element }) => element)));
    view.fill = fill;
    fill();
    return view;
  }

  // MARK: One entry

  /** A named setting with a few choices. `options` is [[label, value], ...]. */
  const setting = (name, options, value, onChange) => h("div", { className: "choice" }, h("span", { "aria-hidden": "true" }, name),
    SegmentedControl.create({ ...Semantics.choice("setting"), label: name, options, value, onChange }).element);

  // MARK: Tint

  /** Every emphasised colour on the page follows this one variable. The start value is in tokens.js. */
  function setTint(tint) {
    state.tint = tint;
    document.documentElement.style.setProperty("--tint-color", `light-dark(${tint[1]}, ${tint[2]})`);
    for (const picker of pickers) picker.select(tint);
  }

  const OWN = "Your colour";
  /** The pickers that stand for the page's own tint: one in the bar, one on the foundations. */
  const pickers = new Set();
  function tintPicker(size) {
    for (const old of pickers) if (!old.element.isConnected) pickers.delete(old);
    const name = h("p", { "aria-hidden": "true" }); // the row says it itself
    const picker = ColorCapsules.create({
      label: "tintColor", size, custom: true,
      options: Tokens.tints.map((tint) => [tint[0], `light-dark(${tint[1]}, ${tint[2]})`, tint]),
      value: state.tint[0] === OWN ? state.tint[1] : state.tint,
      onChange: (value) => setTint(typeof value === "string" ? [OWN, value, value] : value),
    });
    const tell = ([title, light, dark]) => name.replaceChildren(title, h("span", {}, light === dark ? light : `${light} / ${dark}`));
    tell(state.tint);
    const element = h("div", { className: "tint-pick" }, name, picker.element);
    pickers.add({ element, select: (tint) => { picker.select(tint[0] === OWN ? tint[1] : tint); tell(tint); } });
    return element;
  }

  // MARK: Light and dark, text size, contrast

  // The page follows the device. These only stand in for its settings, to see what they do.
  const LOOKS = {
    theme: ["Mode", [["Device", "auto"], ["Light", "light"], ["Dark", "dark"]]],
    text: ["Text", [["100%", "1"], ["150%", "1.5"], ["200%", "2"]]],
    contrast: ["Contrast", [["Device", "auto"], ["More", "more"]]],
  };
  const lookControls = new Set();
  function setLook(name, value) {
    state.looks[name] = value;
    const root = document.documentElement;
    if (name === "text") root.style.fontSize = value === "1" ? "" : `${value * 100}%`;
    else if (value === "auto") delete root.dataset[name];
    else root.dataset[name] = value;
    for (const each of lookControls) if (each.name === name && each.control.value !== value) each.control.select(value);
    Card.settle();
  }
  /** The three settings in a row: in the bar's panel and on the foundations. */
  function lookPicker() {
    for (const each of lookControls) if (!each.control.element.isConnected) lookControls.delete(each);
    return h("div", { className: "looks" }, ...Object.entries(LOOKS).map(([name, [label, options]]) => {
      const control = SegmentedControl.create({ ...Semantics.choice("setting"), label, options, value: state.looks[name], onChange: (value) => setLook(name, value) });
      lookControls.add({ name, control });
      return h("div", { className: "choice" }, h("span", { "aria-hidden": "true" }, label), control.element);
    }));
  }

  /** A section has an address of its own inside its view: #foundations/spacing. */
  const slug = (title) => title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const section = (title, ...children) => h("section", { "data-part": slug(title) }, h("h2", { tabIndex: -1 }, title), ...children);
  const table = (heads, rows, options) => DataTable.create({ heads, rows, ...options }).element;
  const PLATFORMS = [["ios", "iOS"], ["android", "Android"], ["web", "Web"]];
  const wide = (label, content) => h("div", { className: "wide-table", tabIndex: 0, role: "region", "aria-label": label }, content);
  /** How the entry is made on each platform: a system part where there is one, ours where there is none. */
  const platforms = (entry) => section("On each platform",
    h("p", { className: "key" }, "In an app the system's own part comes first, and ours fills the gap. The web has no system parts, so there it is always ours. What you can touch on this page is the web version."),
    h("div", { className: "columns platforms" }, ...PLATFORMS.map(([key, name]) => {
      const [way, , ...facts] = entry.platforms[key];
      const terms = way === "Web only" ? ["In an app instead"] : ["Built from", "Leans on or sets", "Ours"];
      return h("div", {}, h("h3", {}, name), h("p", { className: "way" }, way),
        h("dl", {}, ...terms.map((term, i) => h("div", {}, h("dt", {}, term), h("dd", {}, facts[i])))));
    })));
  const pictures = (entry, items) => h("div", { className: "states" }, ...items.map(({ label, size, make, extent = entry.extent }) =>
    h("figure", {}, Card.stage({ ...picture(entry, make(), "small"), extent }), h("figcaption", {}, h("b", {}, label), h("span", {}, size)))));

  /**
   * The iOS version beside the web one, at the same scale: a point is as large on both. An item is a pair with
   * `web`, or a picture alone. `size` is in points, `on` the device. With `dark` the picture follows the page's mode.
   */
  const DEVICES = { newest: "iPhone 18 Pro, iOS 27", phone: "iPhone 17 Pro, iOS 26.5", pad: "iPad Pro 11-inch, iPadOS 26.5" };
  function besideIOS(entry) {
    // A picture with no dark version says so: it stays light when the page is dark.
    const taken = ({ on, dark }) => DEVICES[on] + (dark ? "" : ", light only");
    const figure = (content, extent, name, words) => h("figure", {}, Card.stage({ content, extent, size: "small" }), h("figcaption", {}, h("b", {}, name), h("span", {}, words)));
    const rem = ([width, height]) => `width:${width / 16}rem;height:${height / 16}rem`; // the card enlarges larger text less
    const screen = ({ picture, dark, size, alt }) => {
      const shot = (mode, name) => h("img", { className: mode, src: `entries/${entry.id}/ios/${name}.png`, alt, style: rem(size), loading: "lazy", decoding: "async" });
      return h("div", { className: "ios-screen", "data-corner": String(Tokens.corner.small[0]), style: rem(size) }, ...(dark ? [shot("in-light", picture), shot("in-dark", dark)] : [shot("", picture)]));
    };
    const [, start, startDark] = Tokens.tints[0]; // the colours of the pictures, whatever the page's own tint is
    const web = ({ web: make, size, alt }) => h("div", { role: "img", "aria-label": alt }, h("div", { inert: true, style: `display:flex;--tint-color:light-dark(${start}, ${startDark});${rem(size)}` }, h("div", { style: "margin:auto" }, make())));
    return section("Web and iOS",
      h("p", { className: "key" }, `The same thing in both versions, at the same scale. The web version is drawn by this page. The iOS version is a picture from the simulator, with the device under it.`),
      h("div", { className: "states" }, ...entry.ios.flatMap((item) => (item.web
        ? [figure(web(item), item.size, "Web", item.label), figure(screen(item), item.size, "iOS", [item.note, taken(item)].filter(Boolean).join(". "))]
        : [figure(screen(item), item.size, "iOS", `${item.label}. ${taken(item)}`)]))));
  }

  // MARK: Properties

  /** Tries a component's properties, and the meanings that set them. What you would write stands under it. */
  function playground({ component, play }) {
    const { spec } = window[component].properties, { start, samples = {}, semantics } = play;
    let now = { ...start }, said = null; // what is set, and the meaning it came from
    const stage = Card.stage({ content: h("i"), extent: play.extent, size: "large" });
    const code = CodeBlock.create({ note: "What you write", tone: "ground" });
    const literal = (value) => (Array.isArray(value) ? "[\u2026]" : JSON.stringify(value));
    const draw = () => {
      stage.querySelector(".scaled").replaceChildren(play.make({ ...now }));
      const set = said ? Semantics[semantics.call](...said) : {};
      const rest = Object.entries(now).filter(([name, value]) => !(name in set) && (name in start || value !== spec[name].start));
      code.setText(`${component}.create({ ${[said && `...Semantics.${semantics.call}(${said.map(literal).join(", ")})`, ...rest.map(([name, value]) => `${name}: ${literal(value)}`)].filter(Boolean).join(", ")} });`);
      kit.continuousCorners(stage);
    };
    const none = (name) => (spec[name].start === null ? [["None", null]] : []);
    const choicesOf = (name) => samples[name] ?? (spec[name].type === "choice" ? [...none(name), ...spec[name].values.map((value) => [value, value])] : spec[name].type === "flag" ? [["No", false], ["Yes", true]] : null);
    const controls = Object.keys(spec).filter((name) => choicesOf(name)).map((name) => {
      const control = SegmentedControl.create({ ...Semantics.choice("setting", "row"), label: name, options: choicesOf(name), value: now[name] ?? spec[name].start, onChange: (value) => { now[name] = value; said = null; show(); draw(); } });
      return { name, control, element: h("div", { className: "choice" }, h("span", { "aria-hidden": "true" }, name), control.element) };
    });
    const picks = [];
    const pick = (title, names, choose, at) => {
      const chips = FilterChips.create({ ...Semantics.choice("filter", "row"), label: title, options: names.map((name) => [name, name]), value: null, onChange: choose });
      picks.push({ chips, at });
      return h("div", { className: "choice wraps" }, h("span", {}, title), chips.element);
    };
    const show = () => {
      for (const { chips, at } of picks) chips.select(said?.[at]);
      for (const { name, control } of controls) { const value = now[name] === undefined ? spec[name].start : now[name]; if (control.value !== value) control.select(value); }
    };
    const mean = (next) => {
      said = next;
      now = { ...now, ...Object.fromEntries(Object.values(semantics.meanings).flatMap(({ set }) => Object.keys(set)).map((name) => [name, spec[name].start])), ...Semantics[semantics.call](...said) };
      if (semantics.labels) now.label = semantics.labels[said[0]];
      show();
      draw();
    };
    const meanings = semantics && [
      h("h3", {}, "Semantics"),
      pick("meaning", Object.keys(semantics.meanings), (name) => mean(semantics.places ? [name, said?.[1] ?? "page"] : [name]), 0),
      semantics.places && pick("place", Object.keys(semantics.places), (name) => mean([said?.[0] ?? Object.keys(semantics.meanings)[0], name]), 1),
    ];
    draw();
    return h("div", { className: "play-room" },
      h("div", {}, stage, code.element),
      h("div", { className: "play-controls" }, ...(meanings || []).filter(Boolean), h("h3", {}, "Properties"), ...controls.map(({ element }) => element)));
  }

  /** What can be set on a component, from its own list. */
  function properties(entry) {
    const ios = entry.onIOS;
    const rows = Properties.rows(window[entry.component].properties).map((row) => (ios ? [...row, ios[row[0]] ?? "\u2013"] : row));
    return [
      h("p", { className: "key" }, "How it can look, and what goes in it. Properties carry no meaning: that is said one layer up, in Semantics."),
      entry.play && playground(entry),
      wide("Properties", table(["Property", "Controls", "What it decides", "Values", "Starts as", ...(ios ? ["On iOS"] : [])], rows, { quiet: [1, 2] })),
    ].filter(Boolean);
  }

  function detail(entry) {
    let speed = 1;
    const large = Card.stage(picture(entry, entry.live({ speed: () => speed }), "large"));
    const scaled = large.querySelector(".scaled");
    const controls = h("div", { className: "controls" },
      setting("Scale", [["Fit card", false], ["Actual size", true]], false, (actual) => {
        large.classList.toggle("actual", actual);
        scaled.style.setProperty("--scale", actual ? "calc(1 / var(--fit))" : "var(--fitted)"); // some parts reach for the frame's edges with it
      }),
      // Only where the part takes a speed: its `live` then has an argument to read it from.
      entry.live.length > 0 && setting("Speed", [["Normal", 1], ["1/5", 0.2]], 1, (next) => { speed = next; }),
      ...(entry.controls ?? []).map(({ name, options, value, apply }) => setting(name, options, value, (next) => { apply(scaled.firstChild, next); kit.continuousCorners(large); })));

    const codes = [entry.code].flat().map(({ title, note, file }) => {
      const block = CodeBlock.create({ text: "Loading", note });
      fetch(file).then((r) => (r.ok ? r.text() : Promise.reject(r.status))).then(block.setText, () => block.setText(`Could not load ${file}.`));
      return section(title, block.element);
    });

    const at = entries.indexOf(entry);
    const step = (to, label, path) => entries[to] && ActionButton.create({ ...Semantics.button("secondary"), href: `#${entries[to].id}`, label: `${label}: ${entries[to].title}`, icon: path, iconOnly: true }).element;
    const links = (others) => others.map((other) => ActionButton.create({ ...Semantics.button("secondary", "row"), label: other.title, href: `#${other.id}` }).element);
    const parts = entries.filter((other) => entry.uses?.includes(other.id)), wholes = entries.filter((other) => other.uses?.includes(entry.id));
    const facts = [["Level", [entry.kind]], ...(parts.length ? [["Made of", links(parts)]] : []), ...(wholes.length ? [["Used in", links(wholes)]] : []), ...Object.entries(entry.tags).map(([name, tags]) => [name, tags.map((tag) => {
      return ActionButton.create({ ...Semantics.button("secondary", "row"), label: tag, onPress: () => { state.tag = tag; clearSearch(); state.scroll = 0; location.hash = ""; } }).element;
    })]), ["Source", [entry.source]], ["Added", [day(entry.added)]]];
    const back = ActionButton.create({ ...Semantics.button("secondary"), href: "#", label: "All", icon: ARROW.left }).element;
    back.classList.add("back");
    const related = entries.filter((other) => other !== entry && tagsOf(other).some((tag) => tagsOf(entry).includes(tag))).slice(0, 3);

    return h("div", { className: "detail" },
      h("nav", { className: "steps", "aria-label": "Between entries" },
        back,
        step(at - 1, "Previous", ARROW.left), step(at + 1, "Next", ARROW.right)),
      h("div", { className: "top" },
        h("div", {}, large, controls),
        h("div", { className: "intro" }, h("h1", { tabIndex: -1 }, entry.title), h("p", {}, entry.lead),
          h("dl", { className: "facts" }, ...facts.map(([name, values]) => h("div", {}, h("dt", {}, name), h("dd", {}, ...values)))))),
      entry.ios && besideIOS(entry),
      entry.component && section("Properties", ...properties(entry)),
      platforms(entry),
      entry.adapted && section("Adapted to the system", pictures(entry, entry.adapted.pictures),
        table(["Part", "Original", "This system"], entry.adapted.changes, { quiet: [1] })),
      section("States", pictures(entry, entry.states)),
      ...(entry.charts ?? []).map((chart) => chart()),
      section("What makes it work",
        h("dl", { className: "notes" }, ...entry.notes.map(([term, text]) => h("div", {}, h("dt", {}, term), h("dd", {}, text))))),
      section("Values", table(["Part", "Value", "Basis"], entry.values, { quiet: [2], strong: (cell) => cell === "Chosen" })),
      ...codes,
      related.length ? section("Related", h("div", { className: "grid" }, ...related.map(card))) : null);
  }

  // MARK: Moving between views

  // Views that are not entries, by address.
  const FOUNDATIONS = { id: "foundations", make: () => window.Catalog.foundations() };
  const SEMANTICS = { id: "semantics", make: () => window.Catalog.semantics() };
  const GRID = { id: "grid", make: () => window.Catalog.grid() };
  const SCREENS = { id: "screens", make: () => window.Catalog.screens() };
  const MAKING = { id: "making", make: () => window.Catalog.making() };
  const PAGES = { id: "pages", make: () => window.Catalog.pages() };
  const SKILL = { id: "skill", make: () => window.Catalog.skill(), reach: (part, arriving) => window.Catalog.skillFile(part, { arriving }) };
  const SAMPLE = { id: "sample", make: () => window.Catalog.sample(), bare: true }; // a page of its own, without this one's bar
  const PLAIN = { id: "llms", make: () => window.Catalog.plain() };
  const VIEWS = [FOUNDATIONS, SEMANTICS, GRID, SCREENS, MAKING, PAGES, SKILL, PLAIN, SAMPLE];
  let view = null, bar = null, side = null, search = null;
  const clearSearch = () => { state.q = ""; search.setValue(""); };
  const typing = () => document.activeElement?.id === "q"; // a search keeps its field
  /** To one section of the view that is open, or back to its top. */
  function reach(part, moved = false) {
    const target = part && [...view.querySelectorAll("section[data-part]")].find((each) => each.dataset.part === part);
    const still = !moved || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!target) { window.scrollTo(0, 0); return; }
    target.scrollIntoView({ block: "start", behavior: still ? "auto" : "smooth" });
    target.querySelector("h2").focus({ preventScroll: true });
  }
  /** On the foundations the sidebar follows the section that is being read. */
  let reading = 0;
  function follow() {
    if (reading || state.open !== FOUNDATIONS) return;
    reading = requestAnimationFrame(() => {
      reading = 0;
      if (state.open !== FOUNDATIONS) return;
      const past = [...view.querySelectorAll(":scope > section[data-part]")].filter((each) => each.getBoundingClientRect().top < 160).at(-1);
      side.setCurrent(past ? `#foundations/${past.dataset.part}` : "#foundations");
    });
  }

  function show({ first = false } = {}) {
    const main = document.getElementById("view");
    const [address, part] = location.hash.slice(1).split("/");
    const entry = [...VIEWS, ...entries].find(({ id }) => id === address) ?? null;
    const from = state.open;
    if (!first && !from && !entry) return;
    if (!first && from === entry) return entry?.reach ? entry.reach(part, false) : reach(part, true);
    if (!from) state.scroll = window.scrollY;
    const swap = () => {
      state.open = entry;
      view = entry?.make ? entry.make() : entry ? detail(entry) : gallery();
      side.setCurrent(entry ? `#${entry.id}` : "#");
      document.body.classList.toggle("bare", Boolean(entry?.bare));
      main.replaceChildren(view);
      Card.settle();
      if (entry?.bare) PageMotion.watch(view);
      if (part) return entry?.reach ? entry.reach(part, true) : reach(part);
      if (first) return;
      window.scrollTo(0, entry ? 0 : state.scroll);
      if (typing()) return;
      const target = entry ? view.querySelector("h1") : view.querySelector(`.grid > .card > .card-about a[href="#${from?.id}"]`) ?? view.querySelector("h1");
      target.focus({ preventScroll: true });
    };
    // The card's stage grows into the large one, and shrinks back into its card.
    const shared = (from && entry) ? null : (entry ?? from)?.id;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (first || still || typing() || !document.startViewTransition) return swap();
    const name = () => {
      const target = shared && main.querySelector(`[data-stage="${shared}"]`);
      if (target) target.style.viewTransitionName = "stage";
      return target;
    };
    name();
    let arrived = null;
    const transition = document.startViewTransition(() => { swap(); arrived = name(); });
    transition.finished.finally(() => { if (arrived) arrived.style.viewTransitionName = ""; });
  }

  function start() {
    const level = (entry) => LEVELS.findIndex(([kind]) => kind === entry.kind);
    entries.sort((a, b) => level(a) - level(b)); // the order inside each stays
    const panel = document.getElementById("tints");
    panel.querySelector("h2").after(tintPicker("compact"));
    panel.firstElementChild.append(lookPicker());
    panel.addEventListener("toggle", () => kit.continuousCorners(panel)); // has no size until it opens
    const hot = window.claude?.hot;
    Object.assign(state, hot?.data ?? {});
    hot?.snapshot?.(() => ({ q: state.q, tag: state.tag, tint: state.tint, looks: state.looks }));
    if (state.tint !== Tokens.tints[0]) setTint(state.tint);
    for (const [name, value] of Object.entries(state.looks)) if (value !== LOOKS[name][1][0][1]) setLook(name, value);
    search = SearchField.create({ label: "Search", id: "q", value: state.q, onInput: (text) => {
      state.q = text;
      if (state.open) { state.scroll = 0; location.hash = ""; } else view.fill();
    } });
    const tint = h("button", { type: "button", className: "tint", popovertarget: "tints", "aria-label": "Colour, text size and contrast" }, h("i", { className: "dot", "data-corner": "capsule" }));
    const drawer = document.getElementById("side");
    const onSelect = (href) => {
      if (drawer.matches(":popover-open")) drawer.hidePopover();
      // Pressed on the gallery itself, it starts again from everything.
      if (href !== "#" || state.open) return;
      state.tag = null;
      clearSearch();
      view.fill();
      window.scrollTo(0, 0);
    };
    const menu = ActionButton.create({ ...Semantics.button("quiet"), label: "Menu", icon: "M4 6.5H16M4 10H16M4 13.5H11", iconOnly: true });
    menu.element.classList.add("menu");
    menu.button.setAttribute("popovertarget", "side");
    bar = TopBar.create({ label: "Views", name: "MuDesignSystem", home: ["The whole library", "#"], leading: menu.element, search: search.element, trailing: tint, onSelect });
    document.getElementById("top").append(bar.element);
    side = SideBar.create({ label: "Everything", onSelect, groups: [
      { items: [["Library", "#"], ["Foundations", "#foundations"], ["Semantics", "#semantics"], ["Grid", "#grid"], ["Screens", "#screens"], ["Making a screen", "#making"], ["Landing pages", "#pages"], ["The skill", "#skill"], ["For AI", "#llms"]] },
      ...LEVELS.map(([kind, title]) => ({ title, items: [...entries.filter((entry) => entry.kind === kind).map((entry) => [entry.title, `#${entry.id}`]), ...(kind === "Page part" ? [["Sample page", "#sample"]] : [])] })),
      { title: "Foundations by section", items: window.Catalog.sections.map((title) => [title, `#foundations/${slug(title)}`]) },
    ] });
    drawer.firstElementChild.append(side.element);
    drawer.addEventListener("toggle", () => kit.continuousCorners(drawer)); // has no size until it opens
    kit.continuousCorners(drawer);
    addEventListener("scroll", follow, { passive: true });
    addEventListener("keydown", (event) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName)) return;
      event.preventDefault();
      search.input.focus();
    });
    addEventListener("hashchange", () => show());
    show({ first: true });
  }

  window.Catalog = { add: (entry) => entries.push(entry), entries, start, h, section, table, wide, tintPicker, lookPicker };
})();
