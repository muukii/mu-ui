import { describe, expect } from "e2e";
import { test, webAndIOS } from "../parts.ts";

describe("Table", () => {
  test("shows every fact with its value and its basis", webAndIOS, async ({ part, screen }) => {
    await part.open("table");
    for (const words of ["Height", "44 pt", "Side padding", "24 pt", "Pressed", "97%", "Chosen"]) await expect(screen.getByText(words)).toBeVisible();
    await expect(screen.getByText("Foundations")).toHaveCount(2);
  });
});
