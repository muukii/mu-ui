import { describe, expect } from "e2e";
import { test, web } from "../parts.ts";

describe("Button on the web", () => {
  for (const key of ["Enter", "Space"]) {
    test(`${key} presses it`, web, async ({ part, screen }) => {
      await part.open("button");
      await screen.getByRole("button", "Draft").press(key);
      await expect(part.answer).toHaveText("Draft 1");
    });
  }

  test("with an address it is a link", web, async ({ part, screen, browser }) => {
    await part.open("button-web");
    await screen.getByRole("link", "Read more").tap();
    await expect(browser).toHaveURL(/#more$/);
  });

  test("while its work goes on, no other press counts", web, async ({ part, screen }) => {
    await part.open("button-web");
    const send = screen.getByRole("button", "Send");
    await send.tap();
    await expect(part.answer).toHaveText("Working 1");
    const { x, y, width, height } = (await send.boundingBox())!;
    await screen.tapAt({ x: x + width / 2, y: y + height / 2 });
    await screen.getByRole("button", "Finish the work").tap();
    await expect(part.answer).toHaveText("Sent 1");
  });

  test("words alone get no face under the pointer", web, async ({ part, screen, browser }) => {
    await part.open("button");
    const close = screen.getByRole("button", "Close");
    await close.hover();
    const faces = await browser.evaluate(() => [...document.querySelectorAll(".action.plain, .action.plain *")]
      .filter((node) => node.matches(":hover") || node.closest(":hover"))
      .map((node) => getComputedStyle(node).backgroundColor));
    expect(faces.length).toBeGreaterThan(0);
    expect(new Set(faces)).toEqual(new Set(["rgba(0, 0, 0, 0)"]));
  });
});
