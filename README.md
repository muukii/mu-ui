# mu-ui

MuDesignSystem for apps and for AI: a Swift package that an app imports, and a skill that knows how to
build with it.

Every web part can be touched on [the website](https://muukii.github.io/mu-ui/), which is made from `Website`
with each change on main. The design system grows on [its page](https://claude.ai/artifact/U8vmbqMHXnEryYa5k5CwUa). On iOS it uses the
system's own components first and adds only what is missing.

## In an app

```swift
.package(url: "https://github.com/muukii/mu-ui", branch: "main")
```

```swift
import MuUI

ActionButton("Save", action: save)
ActionButton("Cancel", .cancel, in: .box, action: close)

ContentView().tintColor(.blue) // recolours everything emphasised inside
```

iOS 17 or macOS 14. Building needs Xcode 26.

| In `MuUI` | What it is |
| --- | --- |
| `DS` | Values: `Colors`, `Meaning`, `Fonts`, `Space`, `Corner`, `Grid`, `Height`, `Motion`, and `Tint`, the colours worked out from the tint |
| `.tintColor(_:)` | The one colour, for a view and everything inside it |
| `ActionButton`, `.actionButton(_:size:shape:)` | The system's button, told what it means or how it looks |
| `.segments()` | The system's segmented picker, a menu at the largest text sizes |
| `FilterChips` | The system's toggles in a row, one on at a time |
| `ColorCapsules` | A row of colours, the chosen one a capsule |
| `Card`, `CodeBlock`, `RevealCapsule` | Parts that iOS does not have |
| `ColumnGrid`, `.onGrid(_:from:)` | 4, 8 or 12 columns by the room, for things of different widths side by side |

Search, tabs, sidebar, table and alert are the system's own, so there is nothing to import.
[Examples](Examples) shows them next to `MuUI`.

## MuUI Gallery

Run `mise install` with [mise](https://mise.jdx.dev) to install Tuist for the gallery.
The MuUI library itself only needs SwiftPM.

```sh
mise run gallery      # generate and open Gallery/MuUIGallery.xcworkspace
```

In the generated workspace, select `MuUIGallery` and an iPhone or iPad simulator.
Press ⌘R to run the app or open [GalleryScreen.swift](Gallery/Views/GalleryScreen.swift) for previews.

- **Library** has eight MuUI components and five SwiftUI examples. Change a setting to see the SwiftUI
  update, then copy the code. Use the half-filled circle to compare light and dark with the same settings.
  The palette changes the tint, appearance and text size across the gallery.
- **Foundations** shows the colours, their roles, type, dimensions and springs. Tap a colour to copy its
  hex value or Swift name. Type your own text to compare fonts.
- **Search** accepts names, Swift APIs, tokens and Japanese keywords. Try `FilterChips`, `DS.Space.s16` or `余白`.

For the website's fixed compositions, launch with `-page buttons`, `-page choices` or `-page containers`.
An optional `-tint blue` or `-tint yellow` also works in the interactive gallery.

## Working on it

```sh
mise run check        # build the package and gallery, run package tests and check the skill's copies
mise run screenshots  # every part on the simulator, into screenshots/
mise run e2e web      # what the parts do, tested on web, ios or android
```

Edit [Project.swift](Gallery/Project.swift) to change the app target and rerun `mise run gallery` after adding files.
Press ⌘U in the gallery scheme to test search and the bundled example sources.

## For an AI

In Claude Code:

```text
/plugin marketplace add FluidGroup/fluid-skill
/plugin install mu-design-system@fluid-skill
```

Or give any AI this address:

```text
https://raw.githubusercontent.com/muukii/mu-ui/main/plugins/mu-design-system/llms.txt
```

## Where to change what

| What | Where |
| --- | --- |
| Values, meanings, rules, the web version | On the page. `Generated`, `plugins/mu-design-system` and `Website` are made from it |
| What the parts have to do, on every platform | [E2E](E2E) |
| Swift parts and examples | Here, in `Sources/MuUI` and `Examples`. The page and the skill get a copy |

## Licence

[MIT](LICENSE). Two things in this repository keep the licence of the people who made them, Apache-2.0:
Vercel's [UI SDK](plugins/mu-design-system/skills/mu-design-system/assets/web/vendor), which the web parts run on,
and the Gradle wrapper in [E2E/android](E2E/android).
