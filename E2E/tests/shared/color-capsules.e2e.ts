import { describe, expect } from "e2e";
import { test, webAndIOS } from "../parts.ts";

describe("Colour capsules", () => {
  test("a press chooses the colour", webAndIOS, async ({ part }) => {
    await part.open("color-capsules");
    await part.expectOn("colour", "Navy");
    await part.colour("Steel").tap();
    await part.expectOn("colour", "Steel");
    await part.expectOn("colour", "Navy", false);
    await expect(part.answer).toHaveText("Steel");
  });

  test("the chosen one is a capsule, twice as wide, and the row keeps its length", webAndIOS, async ({ part }) => {
    await part.open("color-capsules");
    const box = async (name: string) => (await part.colour(name).boundingBox())!;
    const length = async () => { const last = await box("Steel"); return last.x + last.width - (await box("Navy")).x; };
    const before = await length();
    await part.colour("Rose").tap();
    await expect.poll(async () => (await box("Rose")).width / (await box("Navy")).width).toBeCloseTo(2, 1);
    expect(await length()).toBeCloseTo(before, 0);
  });

  test("any other colour can be picked too", webAndIOS, async ({ part, screen }) => {
    await part.open("color-capsules");
    await expect(screen.getByLabel("Choose your own colour")).toBeVisible();
  });
});
