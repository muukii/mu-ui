import { describe, expect } from "e2e";
import { test, webAndIOS } from "../parts.ts";

const code = "let one = 1\nlet two = 2";

describe("Code block", () => {
  test("shows the note and the code", webAndIOS, async ({ part, screen }) => {
    await part.open("code-block");
    await expect(screen.getByText("On iOS")).toBeVisible();
    await expect(screen.getByText(/let one = 1\s+let two = 2/)).toBeVisible();
  });

  test("copies all of it, says so, and is ready again", webAndIOS, async ({ part, browser, device }) => {
    await part.open("code-block");
    await part.button("Copy").tap();
    await expect(part.button("Copied")).toBeVisible();
    await expect(part.button("Copy")).toBeVisible();
    expect(device ? await device.clipboard() : await browser.evaluate(() => navigator.clipboard.readText())).toBe(code);
  });
});
