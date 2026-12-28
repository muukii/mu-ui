import { describe, expect } from "e2e";
import { test, web } from "../parts.ts";

describe("Segmented control on the web", () => {
  test("the arrow keys move the choice", web, async ({ part }) => {
    await part.open("segmented");
    await part.choice("Week").press("ArrowRight");
    await part.expectOn("choice", "Month");
    for (const other of ["Day", "Week"]) await part.expectOn("choice", other, false);
    await expect(part.answer).toHaveText("Month");
  });

  // On iOS the marker can be dragged too, but that is Apple's to test.
  test("the marker can be dragged", web, async ({ part }) => {
    await part.open("segmented");
    await part.choice("Week").dragTo(part.choice("Day"));
    await part.expectOn("choice", "Day");
    for (const other of ["Week", "Month"]) await part.expectOn("choice", other, false);
    await expect(part.answer).toHaveText("Day");
  });
});
