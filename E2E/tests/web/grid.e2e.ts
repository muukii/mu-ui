import { describe, expect } from "e2e";
import { test, web } from "../parts.ts";

/** What lies on the grid, as [words, first column, last column, row], read off the columns that are drawn. */
const read = () => {
  const box = (node: Element) => node.getBoundingClientRect();
  const columns = [...document.querySelectorAll(".gr-lines > i")].map(box).filter(({ width }) => width > 0);
  const near = (edge: "left" | "right", at: number) => columns.findIndex((column) => Math.abs(column[edge] - at) < 1) + 1;
  const cells = [...document.querySelectorAll(".gr-cell")], tops = [...new Set(cells.map((cell) => Math.round(box(cell).top)))].sort((a, b) => a - b);
  return { columns: columns.length, cells: cells.map((cell) => [cell.textContent!.split(" ")[0], near("left", box(cell).left), near("right", box(cell).right), tops.indexOf(Math.round(box(cell).top)) + 1].join(" ")) };
};

describe("Grid on the web", () => {
  // The page leaves 24 points on each side of it.
  test("things stand on 4, 8 or 12 columns, by the room there is", web, async ({ part, browser }) => {
    await browser.setViewport({ width: 1168, height: 800 });
    await part.open("grid");
    await expect.poll(() => browser.evaluate(read)).toEqual({ columns: 12, cells: ["Essay 1 3 1", "Time 4 12 1", "Written 1 3 2", "A 4 9 2", "Flour 1 3 3", "Water 4 6 3", "Starter 7 9 3", "Salt 10 12 3"] });
    await browser.setViewport({ width: 768, height: 800 });
    await expect.poll(() => browser.evaluate(read)).toEqual({ columns: 8, cells: ["Essay 1 2 1", "Time 1 8 2", "Written 1 4 3", "A 1 6 4", "Flour 1 2 5", "Water 3 4 5", "Starter 5 6 5", "Salt 7 8 5"] });
    await browser.setViewport({ width: 438, height: 800 });
    await expect.poll(() => browser.evaluate(read)).toEqual({ columns: 4, cells: ["Essay 1 2 1", "Time 1 4 2", "Written 1 4 3", "A 1 4 4", "Flour 1 2 5", "Water 3 4 5", "Starter 1 2 6", "Salt 3 4 6"] });
  });

  test("larger text takes room from the columns", web, async ({ part, browser }) => {
    await browser.setViewport({ width: 1168, height: 800 });
    await part.open("grid");
    const columns = async (size: string) => {
      await browser.evaluate((to: string) => (document.documentElement.style.fontSize = to), size);
      return (await browser.evaluate(read)).columns;
    };
    await expect.poll(() => columns("150%")).toBe(8);
    await browser.setViewport({ width: 438, height: 800 });
    await expect.poll(() => columns("200%")).toBe(1);
  });

  test("a sheet grows with its words, and nothing runs into what is below", web, async ({ part, browser }) => {
    await browser.setViewport({ width: 438, height: 800 });
    await part.open("sheet");
    // The sheet is 390 wide. The last number is the room between the note and what stands under it.
    const measure = (words: number) => browser.evaluate((words: number) => {
      const [, note, last] = [...document.querySelectorAll<HTMLElement>(".gr-cell")];
      note.firstElementChild!.textContent = "Mix in the evening. ".repeat(words);
      const sheet = document.querySelector(".gr-sheet")!.getBoundingClientRect();
      return { taller: sheet.height > sheet.width * 1.25 + 1, clear: last.getBoundingClientRect().top >= note.firstElementChild!.getBoundingClientRect().bottom, inside: last.getBoundingClientRect().bottom <= sheet.bottom };
    }, words);
    await expect.poll(() => measure(1)).toEqual({ taller: false, clear: true, inside: true });
    await expect.poll(() => measure(60)).toEqual({ taller: true, clear: true, inside: true });
  });
});
