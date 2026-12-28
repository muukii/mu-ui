import { describe, expect } from "e2e";
import { test } from "../parts.ts";

describe("Button", () => {
  // Filled, soft, words alone, and floating above content with an icon.
  for (const label of ["Save", "Draft", "Close", "Add"]) {
    test(`"${label}" answers once to one press`, async ({ part }) => {
      await part.open("button");
      await part.button(label).tap();
      await expect(part.answer).toHaveText(`${label} 1`);
    });
  }

  test("does nothing while it is disabled", async ({ part, screen }) => {
    await part.open("button");
    const off = part.button("Not now");
    await expect(off).toBeDisabled();
    const { x, y, width, height } = (await off.boundingBox())!;
    await screen.tapAt({ x: x + width / 2, y: y + height / 2 });
    // The next press is the first that counts.
    await part.button("Save").tap();
    await expect(part.answer).toHaveText("Save 1");
  });
});
