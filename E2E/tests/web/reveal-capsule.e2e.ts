import { describe, expect } from "e2e";
import { test, web } from "../parts.ts";

// It is made for a pointer. A finger on an iPhone never sees it open like this.
describe("Reveal capsule on the web", () => {
  test("opens under the pointer and closes when it leaves", web, async ({ part, screen, browser }) => {
    await part.open("reveal-capsule");
    const width = async () => browser.evaluate(() => document.querySelector(".rc-face")!.getBoundingClientRect().width);
    const closed = await width();
    await screen.getByRole("button", "Scroll to tab").hover();
    await expect.poll(width).toBeGreaterThan(closed + 40);
    await browser.mouse.move(600, 500);
    await expect.poll(width).toBeCloseTo(closed, 0);
  });
});
