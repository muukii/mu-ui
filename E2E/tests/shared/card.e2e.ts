import { describe, expect } from "e2e";
import { test, webAndIOS } from "../parts.ts";

describe("Card", () => {
  test("a press on it opens its page", webAndIOS, async ({ part, screen }) => {
    await part.open("card");
    await screen.getByText("Pancakes").tap();
    await expect(screen.getByText("Pancakes, step by step")).toBeVisible();
  });

  test("a button on it still works, and opens nothing", webAndIOS, async ({ part, screen }) => {
    await part.open("card");
    await part.button("Like").tap();
    await expect(part.answer).toHaveText("Like");
    await expect(screen.getByText("20 min")).toBeVisible();
  });
});
