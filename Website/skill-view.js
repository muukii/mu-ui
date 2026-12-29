// The view at #skill: the skill made from this page, file by file as it is, and as a zip. The list comes from
// skill.json, which skill/build.js writes; a file the page serves already is only named there.
(function () {
  "use strict";
  const { h, section } = Catalog;
  const NAME = "mu-design-system";
  const GROUPS = [
    ["Start", /^(?!references\/|assets\/)/, ""],
    ["References", /^references\/[^/]+$/, "references/"],
    ["Parts", /^references\/components\//, "references/components/"],
    ["iOS", /^assets\/ios\//, "assets/ios/"],
    ["Android", /^assets\/android\//, "assets/android/"],
    ["Web", /^assets\/web\//, "assets/web/"],
  ];
  const USES = [
    ["By address", "Nothing to install. Give an AI the address below, and it fetches what it needs."],
    ["As a plugin", "It updates by itself once automatic updates are on for the marketplace. The marketplace FluidGroup/fluid-skill only lists it, and it comes from muukii/mu-ui, the same as the address above."],
    ["As a folder", "Unpack the zip into .claude/skills in a project, or into .claude/skills in your home folder for all of them. It stays as it is until you replace it."],
    ["One file", "Every file below can be copied. SKILL.md says which of the others to read, and when."],
  ];
  const address = (path) => `#skill/${path.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  const AT_ONCE = 6, TRIES = 3, PAUSE = 400;
  const pause = (time) => new Promise((done) => setTimeout(done, time));
  /** One file. A request can be lost on the way, so it is asked for again, a little later each time. */
  async function text(address, tries = TRIES) {
    try {
      const answer = await fetch(address);
      if (!answer.ok) throw new Error(`${address}: ${answer.status}`);
      return await answer.text();
    } catch (error) {
      if (tries <= 1) throw error;
      await pause(PAUSE * (TRIES - tries + 1));
      return text(address, tries - 1);
    }
  }
  /** Does `work` for every item, a few at a time, and keeps their order. */
  async function each(list, work) {
    const made = new Array(list.length);
    let next = 0;
    const lane = async () => { while (next < list.length) { const at = next++; made[at] = await work(list[at]); } };
    await Promise.all(Array.from({ length: AT_ONCE }, lane));
    return made;
  }
  const whole = (words) => (words.endsWith("\n") ? words : `${words}\n`);

  let loading = null;
  /** [{ path, text } or { path, from }], SKILL.md first. */
  const files = () => (loading ??= text("skill.json").then((list) => JSON.parse(list).sort((a, b) => (b.path === "SKILL.md") - (a.path === "SKILL.md"))).catch((error) => { loading = null; throw error; }));
  const read = async (file) => (file.text ??= whole(await text(file.from)));

  // MARK: Zip

  const CRC = Uint32Array.from({ length: 256 }, (_, n) => { for (let i = 0; i < 8; i++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n; });
  const crc = (bytes) => { let sum = -1; for (const byte of bytes) sum = CRC[(sum ^ byte) & 255] ^ (sum >>> 8); return ~sum >>> 0; };
  /** Packs [[name, text], ...] without compressing: a header before each file, then a list of them all. */
  function zip(list, now = new Date()) {
    const encoder = new TextEncoder(), parts = [], index = [];
    const time = now.getHours() << 11 | now.getMinutes() << 5 | now.getSeconds() >> 1, day = now.getFullYear() - 1980 << 9 | now.getMonth() + 1 << 5 | now.getDate();
    // [size in bytes, value], one after the other, the low byte first.
    const pack = (fields) => { const bytes = new Uint8Array(fields.reduce((sum, [size]) => sum + size, 0)), view = new DataView(bytes.buffer); let at = 0; for (const [size, value] of fields) { if (size === 2) view.setUint16(at, value, true); else view.setUint32(at, value, true); at += size; } return bytes; };
    let at = 0;
    for (const [name, content] of list) {
      const title = encoder.encode(name), data = encoder.encode(content);
      const about = [[2, 20], [2, 0x0800], [2, 0], [2, time], [2, day], [4, crc(data)], [4, data.length], [4, data.length], [2, title.length], [2, 0]];
      parts.push(pack([[4, 0x04034b50], ...about]), title, data);
      index.push(pack([[4, 0x02014b50], [2, 20], ...about, [2, 0], [2, 0], [2, 0], [4, 0], [4, at]]), title);
      at += 30 + title.length + data.length;
    }
    const size = index.reduce((sum, part) => sum + part.length, 0);
    return new Blob([...parts, ...index, pack([[4, 0x06054b50], [2, 0], [2, 0], [2, list.length], [2, list.length], [4, size], [4, at], [2, 0]])], { type: "application/zip" });
  }
  const packed = async () => zip(await each(await files(), async (file) => [`${NAME}/${file.path}`, await read(file)]));

  /** The button, once this view may save a file. Elsewhere a line says what to do instead. */
  function download() {
    const place = h("div", { className: "lead-action" }), said = h("p", { role: "status" });
    const instead = "This view cannot save files. Install the plugin, or copy the files below.";
    // Outside claude.ai a page saves a file by itself.
    const plain = { save: async ({ filename, data }) => { const link = h("a", { href: URL.createObjectURL(data), download: filename }); link.click(); setTimeout(() => URL.revokeObjectURL(link.href), 60000); } };
    Promise.resolve(window.claude ? window.claude.use?.("downloads") : plain).catch(() => null).then((downloads) => {
      if (!downloads) { said.textContent = instead; return; }
      let ready = packed();
      ready.catch(() => {}); // said when it is pressed
      const button = ActionButton.create({ ...Semantics.button("primary"), label: "Download zip", onPress: async () => {
        said.textContent = "";
        try {
          const data = await ready;
          await downloads.save({ filename: `${NAME}.zip`, data });
          said.textContent = "Saved.";
        } catch (error) {
          if (error?.code === "declined") return;
          ready = packed();
          ready.catch(() => {});
          said.textContent = error?.code === "rate_limited" ? "Another file is being saved. Try again in a moment." : error?.code === "host_unavailable" ? "This app cannot save files. Open the page in a browser." : error?.code ? instead : "Not every file could be loaded. Try again.";
        }
      } });
      place.prepend(h("div", { className: "button-row" }, button.element));
      DesignPlayground.continuousCorners(place);
    });
    place.append(said);
    return place;
  }

  // MARK: The files

  const size = (words) => { const bytes = new TextEncoder().encode(words).length; return bytes < 1000 ? `${bytes} bytes` : `${Math.round(bytes / 1000)} KB`; };
  function browser() {
    const list = h("div", { className: "skill-list", "data-scrolls": "" }), page = h("div", { className: "skill-file", role: "region", "aria-label": "The file" });
    const element = h("div", {}, h("p", { className: "key", role: "status" }, "Loading"));
    let all = [], chips = null, side = null, group = null, open = null;
    const of = (name) => { const [, fits] = GROUPS.find(([title]) => title === name); return all.filter(({ path }) => fits.test(path)); };
    async function show(file) {
      open = file;
      const own = GROUPS.find(([, fits]) => fits.test(file.path));
      if (group !== own[0]) {
        group = own[0];
        chips.select(group);
        side = SideBar.create({ label: group, across: true, groups: [{ items: of(group).map(({ path }) => [path.slice(own[2].length), address(path)]) }] });
        list.replaceChildren(side.element);
        list.scrollTop = 0;
      }
      side.setCurrent(address(file.path));
      const words = await read(file).catch(() => null);
      if (open !== file) return; // another one was chosen meanwhile
      const prose = file.path.endsWith(".md");
      page.replaceChildren(CodeBlock.create({ note: words === null ? file.path : `${file.path}, ${size(words)}`, text: words ?? "This file could not be loaded.", wrap: prose, whole: prose }).element);
      DesignPlayground.continuousCorners(element);
    }
    const ready = files().then((found) => {
      all = found;
      chips = FilterChips.create({ ...Semantics.choice("filter", "row"), label: "Kinds of files", options: GROUPS.map(([title]) => [title, title, of(title).length]), value: null, onChange: (title) => { location.hash = address(of(title)[0].path); } });
      element.replaceChildren(chips.element, h("div", { className: "skill-files" }, list, page));
    }, () => { element.firstChild.textContent = "The files could not be loaded. Reload the page to try again."; });
    /** The file with this address, or SKILL.md. */
    const choose = (part) => ready.then(() => { if (all.length) return show(all.find(({ path }) => address(path) === `#skill/${part}`) ?? all[0]); });
    return { element, choose };
  }

  let current = null;
  Catalog.skill = () => {
    current = browser();
    current.choose(null);
    return h("div", { className: "detail" },
      h("div", { className: "lead" }, h("h1", { tabIndex: -1 }, "The skill"),
        h("p", {}, "This system for Claude and other AIs, to build with it in any project. It is made from this page, so nothing is written twice: when the page changes, the skill is made again."),
        download()),
      section("Use it", h("dl", { className: "notes" }, ...USES.map(([name, words]) => h("div", {}, h("dt", {}, name), h("dd", {}, words)))),
        Catalog.skillAddress(),
        h("div", { className: "after" }, CodeBlock.create({ note: "In Claude Code", text: `/plugin marketplace add FluidGroup/fluid-skill\n/plugin install ${NAME}@fluid-skill` }).element)),
      section("The files", h("p", { className: "key" }, "Word for word, as Claude reads them."), current.element));
  };
  /** One file has an address of its own, such as #skill/references-making-md. */
  Catalog.skillFile = (part, { arriving = false } = {}) => {
    if (!part) { window.scrollTo(0, 0); return current.choose(null); }
    if (arriving) current.element.closest("section").scrollIntoView({ block: "start" });
    return current.choose(part);
  };
  Catalog.zip = zip;
})();
