import { describe, expect } from "e2e";
import { test, web } from "../parts.ts";

// An iPhone shows the same facts as a list, without headings.
describe("Table on the web", () => {
  test("columns and rows have headings", web, async ({ part, screen }) => {
    await part.open("table");
    for (const column of ["Part", "Value", "Basis"]) await expect(screen.getByRole("columnheader", column)).toBeVisible();
    await expect(screen.getByRole("row", /Height/).getByRole("rowheader")).toHaveText("Height");
  });
});
