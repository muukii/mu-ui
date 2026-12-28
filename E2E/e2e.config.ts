import { defineConfig } from "e2e";
import { mobile } from "@e2e-dev/mobile";
import { web } from "@e2e-dev/web";

// One target for each platform. Every test runs on all of them, unless it names its own with `platforms`.
export default defineConfig({
  projectId: "mu-ui",
  targets: [
    {
      name: "web",
      engine: web(),
      app: {
        url: "http://127.0.0.1:0",
        command: { executable: "node", args: ["web/server.mjs", "{port}"] },
        permissions: { "clipboard-read": "grant", "clipboard-write": "grant" },
      },
    },
    {
      name: "ios",
      // A simulator of its own, made by run.sh, so that no setting of yours changes.
      engine: mobile({ platform: "ios", device: "MuUI E2E" }),
      app: { bundleId: "app.muukii.mu-ui.parts" },
    },
    {
      name: "android",
      engine: mobile({ platform: "android" }),
      app: { bundleId: "app.muukii.muui.parts" },
    },
  ],
  // A simulator or an emulator that has just been made is slow for minutes, and on GitHub it always has.
  ...(process.env.CI ? { timeout: 300_000, launchTimeout: 180_000, actionTimeout: 90_000, assertionTimeout: 20_000 } : {}),
});
