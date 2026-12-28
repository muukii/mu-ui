import { describe, expect } from "e2e";
import { ios, test } from "../parts.ts";

describe("Table on an iPhone", () => {
  test("is a list, without headings", ios, async ({ part, screen }) => {
    await part.open("table");
    await expect(screen.getByRole("listitem")).toHaveCount(3);
    await expect(screen.getByText("Basis")).toHaveCount(0);
  });
});
