import { describe, expect } from "e2e";
import { test, webAndIOS } from "../parts.ts";

describe("Top bar", () => {
  test("a press leads to the place", webAndIOS, async ({ part }) => {
    await part.open("top-bar");
    await expect(part.place("Library")).toBeVisible();
    await part.link("Foundations").tap();
    await expect(part.place("Foundations")).toBeVisible();
  });
});
