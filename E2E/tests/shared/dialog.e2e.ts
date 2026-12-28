import { describe, expect } from "e2e";
import { test, webAndIOS } from "../parts.ts";

describe("Dialog", () => {
  test("asks, and says what happens", webAndIOS, async ({ part, screen }) => {
    await part.open("dialog");
    await part.button("Ask").tap();
    await expect(part.dialog("Quit Loaf?")).toBeVisible();
    await expect(screen.getByText("A timer is still running.")).toBeVisible();
  });

  for (const answer of ["Quit", "Cancel"]) {
    test(`"${answer}" closes it and tells the app`, webAndIOS, async ({ part }) => {
      await part.open("dialog");
      await part.button("Ask").tap();
      await part.button(answer).tap();
      await expect(part.dialog("Quit Loaf?")).toBeHidden();
      await expect(part.answer).toHaveText(answer);
    });
  }
});
