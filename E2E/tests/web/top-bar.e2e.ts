import { describe, expect } from "e2e";
import { test, web } from "../parts.ts";

describe("Top bar on the web", () => {
  test("the place you are in is marked, one at a time", web, async ({ part, browser }) => {
    await part.open("top-bar");
    await expect(browser.locator("[aria-current]")).toHaveText("Library");
    await part.link("Foundations").tap();
    await expect(browser.locator("[aria-current]")).toHaveText("Foundations");
  });
});
