# Tests of the parts

One set of tests for what a part does, run on the web, iOS and Android with [e2e](https://e2e.com). What only one
platform has is tested only there.

| Folder | Runs on |
| --- | --- |
| `tests/shared` | Every platform that has the part |
| `tests/web`, `tests/ios` | That one platform. Android has nothing of its own yet: its button is Material's |

Each platform has a small app that shows one part at a time, with the same names, words and answers: [web](web),
[ios](ios), [android](android). They use the parts themselves, not copies: `Sources/MuUI` and `Examples` on iOS, and
the skill's `assets/web` and `assets/android`.

## Run them

```sh
E2E/run.sh web
E2E/run.sh ios      # a Mac with Xcode 26. Makes a simulator "MuUI E2E" and keeps it
E2E/run.sh android  # the Android SDK, and an emulator that is running
```

Anything after the platform goes to `e2e run`, such as `--headed` or `tests/shared/button.e2e.ts`. Node 24.8 or
newer, or 22.22.3 on Node 22.

On GitHub a pull request runs the web, and the simulator and the emulator when something on them has changed. Each
job's summary lists its tests. A failed one leaves a trace with the screen at that moment, in the job's artifact or
in `E2E/.e2e/<platform>`.

No test asks an AI, so none needs a key.

## Write one

```ts
test("a press moves the choice and tells the app", webAndIOS, async ({ part }) => {
  await part.open("segmented");
  await part.choice("Month").tap();
  await part.expectOn("choice", "Month");
  await expect(part.answer).toHaveText("Month");
});
```

1. Show the part in each app, under one name.
2. Write what it promises on every platform in `tests/shared`. `web`, `ios`, `android` or `webAndIOS` after the title
   says where a test runs; without one it runs everywhere.
3. The same thing can have another role on each platform: a choice is a radio button on the web and a tab on iOS.
   That goes into [tests/parts.ts](tests/parts.ts), so that a shared test never asks where it is.
4. What the system itself does, such as dragging Apple's segmented control, needs no test.

What a part is made of on each platform stands in its `platforms`, in `Website/entries/<part>/entry.js`.
