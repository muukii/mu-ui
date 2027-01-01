// The columns a page stands on. It has no look of its own: things lie on it, and say how many columns they take.
// Needs tokens.js, semantics.js and properties.js.
//
//   Grid.create({ cells: [
//     { ...Semantics.cell("label"), content: "Essay" },
//     { ...Semantics.cell("reading"), start: [null, null, 4], content: text },
//   ] }).element
//
// A number per step is [compact, medium, expanded]. One number alone holds for all three. With one column
// only, on a narrow page or with very large text, everything takes it, in the order it was given.
(function (root, factory) {
  const made = factory(root.Tokens);
  if (typeof module === "object" && module.exports) module.exports = made;
  else {
    root.Grid = made;
    const style = document.createElement("style");
    style.textContent = made.css();
    document.head.prepend(style);
  }
})(typeof self === "undefined" ? this : self, function (Tokens) {
  "use strict";
  const { steps, rows: ROWS, between, width } = Tokens.grid;
  const NAMES = Object.keys(steps), WIDE = NAMES.slice(1); // those with more than one column
  const el = (tag, className, ...children) => { const node = document.createElement(tag); node.className = className; node.append(...children); return node; };
  const rem = (points) => `${points / 16}rem`;

  const { properties, cell } = (() => {
    const { define, flag, number, list, part, other, NEEDED } = typeof Properties === "undefined" ? require("../properties.js") : Properties;
    return {
      properties: define("Grid", {
        rows: number(`Equal rows for a sheet whose height is set, usually ${ROWS}. None on a page that scrolls`, null, "look"),
        ratio: other("Width / height, per step", null, "The shape of a sheet. It grows taller when its words need it", "look"),
        lines: flag("The columns can be seen, to check what stands on them", "state"),
        cells: list("What lies on it, in the order it is read", "[{ content, span, start, ... }, ...]"),
      }),
      cell: define("A cell of Grid", {
        span: { ...other("Columns, per step", [4, 8, 12], "How wide it is. Semantics.cell gives it from a meaning", "look"), startsAs: "The whole width" },
        start: other("A column, per step", null, "The column it begins at. None: the next free one", "look"),
        row: other("A row, per step", null, "On a sheet: the row it begins at", "look"),
        rows: other("Rows, per step", 1, "On a sheet: how many it takes", "look"),
        align: other("start or end, per step", "start", "On a sheet: at the top of its rows or at the bottom", "look"),
        hang: flag("For large words: the first letter itself meets the column, not the room beside it", "look"),
        content: part("Words, an element, or several of them one under the other", NEEDED),
      }),
    };
  })();

  const per = (value) => (Array.isArray(value) ? value : WIDE.map(() => value));

  /** The step for this much room in points. `text` is the reader's text size, 1 when it is normal. */
  const stepFor = (room, text = 1) => NAMES.findLast((name) => room >= steps[name].from * text);

  function place(given) {
    const { content, hang, ...rest } = cell.read(given);
    const [span, start, row, rows, align] = ["span", "start", "row", "rows", "align"].map((name) => per(rest[name]));
    const node = el("div", "gr-cell", ...[content].flat().map((each) => (typeof each === "string" ? el("p", "", each) : each)));
    WIDE.forEach((name, i) => {
      const { columns } = steps[name], wide = Math.min(span[i], columns);
      if (start[i] && start[i] + wide - 1 > columns) throw new RangeError(`Grid: ${wide} columns from column ${start[i]} do not fit on ${columns} (${name})`);
      if (!["start", "end"].includes(align[i])) throw new TypeError(`Grid: align is start or end, not "${align[i]}"`);
      for (const [key, value] of [["align", align[i] === "end" ? "end" : "stretch"], ["span", wide], ["start", start[i] ?? "auto"], ["row", row[i] ?? "auto"], ["rows", rows[i]]]) node.style.setProperty(`--gr-${key}-${name}`, String(value));
    });
    if (hang) node.dataset.hang = "";
    return node;
  }

  /**
   * Large letters have room on their left that grows with them, so they seem to stand in from the column.
   * Takes that room off, for the first letter, as a share of the size, so that it holds when the size changes.
   * It is read from the drawn letter: Safari's engine gives no figure for it.
   */
  function hang(node) {
    const words = node.firstElementChild, style = getComputedStyle(words), size = parseFloat(style.fontSize);
    const pen = size && style.direction === "ltr" && Object.assign(document.createElement("canvas"), { width: 300, height: 300 }).getContext("2d", { willReadFrequently: true });
    if (!pen) return;
    pen.font = `${style.fontWeight} 200px ${style.fontFamily}`;
    pen.fillText([...words.textContent.trim()][0] ?? "", 50, 220);
    const { data } = pen.getImageData(0, 0, 300, 300), at = Array.from({ length: 300 }, (_, x) => x).findIndex((x) => { for (let i = x * 4 + 3; i < data.length; i += 1200) if (data[i] > 127) return true; return false; });
    if (at >= 0) words.style.marginInlineStart = `${((50 - at) / 200).toFixed(4)}em`;
  }
  const watch = typeof ResizeObserver === "undefined" ? null : new ResizeObserver((all) => {
    for (const { target } of all) { watch.unobserve(target); hang(target); } // once it is on the page and has its type
  });

  function create(given) {
    const { rows, ratio, lines, cells } = properties.read(given);
    const many = (n, tag) => Array.from({ length: n }, () => document.createElement(tag));
    const behind = [el("div", "gr-lines", ...many(steps[NAMES.at(-1)].columns, "i"))];
    if (rows) behind.push(el("div", "gr-lines gr-rows", ...many(rows, "i")));
    for (const layer of behind) layer.setAttribute("aria-hidden", "true");
    const placed = cells.map(place), sheet = el("div", "gr-sheet", ...behind, ...placed);
    if (rows) { sheet.dataset.rows = String(rows); sheet.style.setProperty("--gr-rows", String(rows)); }
    per(ratio).forEach((value, i) => { if (value) sheet.style.setProperty(`--gr-ratio-${WIDE[i]}`, value); });
    const element = el("div", "gr", sheet);
    element.dataset.slot = "grid";
    const setLines = (on) => element.toggleAttribute("data-lines", Boolean(on));
    setLines(lines);
    for (const node of placed) if ("hang" in node.dataset) watch?.observe(node);
    return { element, cells: placed, setLines };
  }

  function css() {
    const set = ({ columns, margin, gutter }) => `--gr-columns: ${columns}; --gr-margin: ${margin}px; --gr-gutter: ${gutter}px;`;
    const wide = WIDE.map((name) => `@container mu-grid (min-width: ${rem(steps[name].from)}) {
  .gr-sheet { ${set(steps[name])} }
  .gr-sheet > .gr-cell { grid-column: var(--gr-start-${name}) / span var(--gr-span-${name}); }
  .gr-sheet[data-rows] { aspect-ratio: var(--gr-ratio-${name}, auto); grid-template-rows: repeat(var(--gr-rows), minmax(min-content, 1fr)); row-gap: var(--gr-gutter); }
  .gr-sheet[data-rows] > .gr-cell { grid-row: var(--gr-row-${name}) / span var(--gr-rows-${name}); align-self: var(--gr-align-${name}); }
  .gr-lines:not(.gr-rows) > i:nth-child(-n + ${steps[name].columns}) { display: block; }
}`);
    return `.gr { container: mu-grid / inline-size; }
.gr-sheet { ${set(steps.single)} position: relative; isolation: isolate; box-sizing: border-box; display: grid; grid-template-columns: repeat(var(--gr-columns), minmax(0, 1fr)); gap: ${rem(between)} var(--gr-gutter); max-width: ${rem(width)}; margin-inline: auto; padding-inline: var(--gr-margin); }
.gr-sheet[data-rows] { max-width: none; padding-block: var(--gr-margin); row-gap: ${rem(between / 2)}; }
.gr-cell { min-width: 0; overflow-wrap: break-word; }
@container mu-grid (width < ${rem(steps.compact.from)}) { .gr-cell { hyphens: auto; } }
/* Letters of different sizes meet at the height of their capitals, and end on the line they stand on, not at the edge of their lines. */
:where(.gr-cell > :is(p, h1, h2, h3, h4, h5, h6)) { margin: 0; }
.gr-cell > :is(p, h1, h2, h3, h4, h5, h6):first-child { text-box: trim-start cap alphabetic; } .gr-cell > :is(p, h1, h2, h3, h4, h5, h6):last-child { text-box: trim-end cap alphabetic; } .gr-cell > :is(p, h1, h2, h3, h4, h5, h6):only-child { text-box: trim-both cap alphabetic; }
.gr-lines { position: absolute; z-index: -1; inset: 0; display: grid; grid-template-columns: inherit; column-gap: inherit; max-width: inherit; padding-inline: var(--gr-margin); opacity: 0; pointer-events: none; transition: opacity .2s ease-out; }
[data-lines] > .gr-sheet > .gr-lines { opacity: 1; }
.gr-lines > i { display: none; background: color-mix(in srgb, var(--color-emphasis-text) 10%, transparent); } .gr-lines > i:first-child { display: block; }
.gr-rows { display: none; }
@container mu-grid (min-width: ${rem(steps.compact.from)}) { .gr-rows { display: grid; grid-template: repeat(var(--gr-rows), minmax(0, 1fr)) / 1fr; gap: var(--gr-gutter); padding-block: var(--gr-margin); } .gr-rows > i { display: block; } }
${wide.join("\n")}
@media (prefers-reduced-motion: reduce) { .gr-lines { transition: none; } }
@media print { .gr-lines { opacity: 0; } }
`;
  }

  return { create, stepFor, steps: NAMES, properties, cell, css };
});
