import { describe, expect } from "e2e";
import { test, webAndIOS } from "../parts.ts";

describe("Segmented control", () => {
  test("shows the choice it starts with", webAndIOS, async ({ part }) => {
    await part.open("segmented");
    await part.expectOn("choice", "Week");
    for (const other of ["Day", "Month"]) await part.expectOn("choice", other, false);
    await expect(part.answer).toHaveText("Nothing yet");
  });

  test("a press moves the choice and tells the app", webAndIOS, async ({ part }) => {
    await part.open("segmented");
    await part.choice("Month").tap();
    await part.expectOn("choice", "Month");
    for (const other of ["Day", "Week"]) await part.expectOn("choice", other, false);
    await expect(part.answer).toHaveText("Month");
  });
});
