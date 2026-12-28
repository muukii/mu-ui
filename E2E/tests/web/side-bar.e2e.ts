import { describe, expect } from "e2e";
import { test, web } from "../parts.ts";

// It stands beside what it opens. On an iPhone the list is a screen of its own, see tests/ios.
describe("Side bar on the web", () => {
  test("a press leads to the place and moves the mark", web, async ({ part, browser }) => {
    await part.open("side-bar");
    await expect(browser.locator("[aria-current]")).toHaveText("Library");
    await part.link("Table").tap();
    await expect(part.place("Table")).toBeVisible();
    await expect(browser.locator("[aria-current]")).toHaveText("Table");
  });
});
