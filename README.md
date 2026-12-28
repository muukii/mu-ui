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
| `DS` | Values: `Colors`, `Meaning`, `Fonts`, `Space`, `Corner`, `Height`, `Motion`, and `Tint`, the colours worked out from the tint |
| `.tintColor(_:)` | The one colour, for a view and everything inside it |
| `ActionButton`, `.actionButton(_:size:shape:)` | The system's button, told what it means or how it looks |
| `.segments()` | The system's segmented picker, a menu at the largest text sizes |
| `FilterChips` | The system's toggles in a row, one on at a time |
| `ColorCapsules` | A row of colours, the chosen one a capsule |
| `Card`, `CodeBlock`, `RevealCapsule` | Parts that iOS does not have |

Search, tabs, sidebar, table and alert are the system's own, so there is nothing to import.
[Examples](Examples) shows them next to `MuUI`.

To see every part, open the package in Xcode and look at the previews in [Gallery](Gallery).

## Working on it

Three commands, with [mise](https://mise.jdx.dev):

```sh
mise run check        # everything a pull request has to pass
mise run screenshots  # every part on the simulator, into screenshots/
mise run e2e web      # what the parts do, tested on web, ios or android
```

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
