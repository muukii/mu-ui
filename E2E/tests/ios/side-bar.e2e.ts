import { describe, expect } from "e2e";
import { ios, test } from "../parts.ts";

describe("Side bar on an iPhone", () => {
  test("the list is one step back, and a place one step in", ios, async ({ part, screen }) => {
    await part.open("side-bar");
    const back = screen.getByRole("navigation").getByRole("button", "Library");
    await back.tap();
    await screen.getByText("Foundations").tap();
    await expect(back).toBeVisible();
    await expect(screen.getByText("Foundations")).toBeVisible();
    await expect(screen.getByText("Components")).toBeHidden(); // the list has gone
  });
});
