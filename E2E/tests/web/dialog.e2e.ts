import { describe, expect } from "e2e";
import { test, web } from "../parts.ts";

describe("Dialog on the web", () => {
  test("Return says yes", web, async ({ part, screen, browser }) => {
    await part.open("dialog");
    await screen.getByRole("button", "Ask").tap();
    await expect(screen.getByRole("button", "Quit")).toBeFocused();
    await browser.keyboard.press("Enter");
    await expect(part.answer).toHaveText("Quit");
  });

  test("Return never deletes", web, async ({ part, screen, browser }) => {
    await part.open("dialog");
    await screen.getByRole("button", "Ask about a deletion").tap();
    await expect(screen.getByRole("button", "Cancel")).toBeFocused();
    await browser.keyboard.press("Enter");
    await expect(part.answer).toHaveText("Cancel");
  });

  test("Escape leaves, and gives the focus back", web, async ({ part, screen, browser }) => {
    await part.open("dialog");
    await screen.getByRole("button", "Ask").tap();
    await expect(screen.getByRole("alertdialog", "Quit Loaf?")).toBeVisible();
    await browser.keyboard.press("Escape");
    await expect(part.answer).toHaveText("Cancel");
    await expect(screen.getByRole("button", "Ask")).toBeFocused();
  });

  test("a press outside is no answer", web, async ({ part, screen }) => {
    await part.open("dialog");
    await screen.getByRole("button", "Ask").tap();
    await expect(screen.getByRole("alertdialog", "Quit Loaf?")).toBeVisible();
    await screen.tapAt({ x: 5, y: 5 });
    await screen.getByRole("button", "Quit").tap();
    await expect(part.answer).toHaveText("Quit");
  });
});
