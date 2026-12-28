import { describe, expect } from "e2e";
import { test, webAndIOS } from "../parts.ts";

describe("Filter chips", () => {
  test("each says how many it finds", webAndIOS, async ({ part }) => {
    await part.open("filter-chips");
    await expect(part.chip("All")).toHaveAccessibleName(/12/);
    await expect(part.chip("Motion")).toHaveAccessibleName(/5/);
  });

  test("one at a time is on", webAndIOS, async ({ part }) => {
    await part.open("filter-chips");
    await part.expectOn("chip", "All");
    await part.chip("Motion").tap();
    await part.expectOn("chip", "Motion");
    await part.expectOn("chip", "All", false);
    await part.expectOn("chip", "Input", false);
    await expect(part.answer).toHaveText("Motion");
  });

  test("the one that is on stays on", webAndIOS, async ({ part }) => {
    await part.open("filter-chips");
    await part.chip("Input").tap();
    await part.expectOn("chip", "Input");
    await part.chip("Input").tap();
    await part.expectOn("chip", "Input");
    await expect(part.answer).toHaveText("Input");
  });
});
