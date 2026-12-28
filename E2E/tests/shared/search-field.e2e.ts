import { describe, expect } from "e2e";
import { test, webAndIOS } from "../parts.ts";

describe("Search field", () => {
  test("finds while it is typed in, whatever the case", webAndIOS, async ({ part, screen }) => {
    await part.open("search-field");
    await expect(screen.getByText("Table")).toBeVisible();
    await part.searchField.fill("CARD");
    await expect(screen.getByText("Card")).toBeVisible();
    await expect(screen.getByText("Table")).toBeHidden();
  });

  test("one press clears it", webAndIOS, async ({ part, screen }) => {
    await part.open("search-field");
    await part.searchField.fill("card");
    await expect(screen.getByText("Table")).toBeHidden();
    await part.clear.tap();
    await expect(part.searchField).toBeEmpty();
    await expect(screen.getByText("Table")).toBeVisible();
  });
});
