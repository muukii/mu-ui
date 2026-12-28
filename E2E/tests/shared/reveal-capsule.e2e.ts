import { describe, expect } from "e2e";
import { test, webAndIOS } from "../parts.ts";

describe("Reveal capsule", () => {
  test("has its name while it is closed, and answers to a press", webAndIOS, async ({ part }) => {
    await part.open("reveal-capsule");
    await part.button("Scroll to tab").tap();
    await expect(part.answer).toHaveText("Scroll to tab");
  });
});
