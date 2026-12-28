import { expect, test as base, type Locator } from "e2e";
import type config from "../e2e.config.ts";

// Where a test runs. Without one of these it runs everywhere.
export const web = { platforms: ["web"] } as const;
export const ios = { platforms: ["ios"] } as const;
export const android = { platforms: ["android"] } as const;
/** For the parts that Android does not have yet. */
export const webAndIOS = { platforms: ["web", "ios"] } as const;

export const test = base.extend<{ part: Part }, {}, typeof config>({
  part: async ({ app, device, screen, platform }, use) => {
    const onWeb = platform === "web";
    const id = platform === "android" ? "app.muukii.muui.parts" : "app.muukii.mu-ui.parts";
    const one = (name: string) => new RegExp(`^${name}\\b`);

    await use({
      open: (name) => device
        ? device.openApp(id, { relaunch: true, launchArguments: { part: name } })
        : app.open(`/?part=${name}`),
      answer: screen.getByTestId("answer"),

      // The same thing has another role on each platform. That is written down here and nowhere else, so that
      // a test only says what the part does.
      // Android tells of a button and of the words in it. TalkBack puts the two together.
      button: (name) => (platform === "android" ? screen.getByRole("button").filter({ has: screen.getByText(name) }) : screen.getByRole("button", name)),
      choice: (name) => screen.getByRole(onWeb ? "radio" : "tab", name),
      chip: (name) => screen.getByRole(onWeb ? "button" : "switch", one(name)),
      colour: (name) => screen.getByRole(onWeb ? "radio" : "button", name),
      searchField: onWeb ? screen.getByRole("searchbox", "Search") : screen.getByRole("textbox"),
      clear: screen.getByRole("button", onWeb ? "Clear" : "Clear text"),
      dialog: (question) => screen.getByRole(onWeb ? "alertdialog" : "group", question),
      link: (name) => screen.getByRole(onWeb ? "link" : "tab", name),
      place: (name) => (onWeb ? screen.getByRole("heading", name) : screen.getByRole("navigation").filter({ has: screen.getByText(name) })),

      async expectOn(kind, name, on = true) {
        const node = this[kind](name);
        // A toggle is pressed on the web and checked on a device. One out of a few is checked there and selected here.
        if (onWeb && kind === "chip") await expect(node).toHaveAttribute("aria-pressed", String(on));
        else if (onWeb || kind === "chip") await expect(node).toBeChecked({ checked: on });
        else if (on) await expect(node).toBeSelected();
        else await expect(node).not.toBeSelected();
      },
    });
  },
});

interface Part {
  /** Starts the app anew with this part on the screen. */
  open(name: string): Promise<void>;
  /** What the part told the app last. */
  answer: Locator;
  button(name: string): Locator;
  /** One of the choices of a segmented control. */
  choice(name: string): Locator;
  /** A filter, by its words without the count. */
  chip(name: string): Locator;
  colour(name: string): Locator;
  searchField: Locator;
  /** What empties the search field. */
  clear: Locator;
  dialog(question: string): Locator;
  /** The way to a place, in a bar. */
  link(name: string): Locator;
  /** The place that is shown, by its heading. */
  place(name: string): Locator;
  /** Waits until a choice, a filter or a colour is on, or is not. */
  expectOn(kind: "choice" | "chip" | "colour", name: string, on?: boolean): Promise<void>;
}
