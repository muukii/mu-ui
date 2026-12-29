import { describe, expect } from "e2e";
import { ios, test } from "../parts.ts";

describe("Side bar on an iPhone", () => {
  test("the list is one step back, and a place one step in", ios, async ({ part, screen }) => {
    await part.open("side-bar");
    const back = screen.getByRole("navigation").getByRole("button", "Library");
    const section = screen.getByText(/^Components$/i);
    await back.tap();
    await expect(section).toBeVisible();
    await screen.getByText("Foundations").tap();
    await expect(back).toBeVisible();
    // The selected row and the detail both say "Foundations" during the push.
    await expect(section).toBeHidden();
    await expect(screen.getByText("Foundations")).toBeVisible();
  });
});
