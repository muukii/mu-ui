import { describe, expect } from "e2e";
import { test, web } from "../parts.ts";

describe("Search field on the web", () => {
  test("Escape clears it and leaves the focus in it", web, async ({ part, screen }) => {
    await part.open("search-field");
    const field = part.searchField;
    await field.fill("card");
    await field.press("Escape");
    await expect(field).toBeEmpty();
    await expect(field).toBeFocused();
    await expect(screen.getByText("Table")).toBeVisible();
  });
});
