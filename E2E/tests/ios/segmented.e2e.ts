import { describe, expect } from "e2e";
import { ios, test } from "../parts.ts";

describe("Segmented control on iOS", () => {
  test("is a menu where the text is too large for words side by side", ios, async ({ part, screen, device }) => {
    const { client, selection } = device.unstable_raw;
    const textSize = (state: "large" | "accessibility-large") => client.settings.update({ ...selection, setting: "text-size", state });
    await textSize("accessibility-large");
    try {
      await part.open("segmented");
      await screen.getByRole("button", /Week/).tap();
      await screen.getByRole("button", "Month").tap();
      await expect(part.answer).toHaveText("Month");
    } finally {
      await textSize("large"); // the simulator keeps it otherwise
    }
  });
});
