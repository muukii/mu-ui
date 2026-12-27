#!/bin/sh
# Scripts/screenshots.sh <folder>: builds the gallery for the iPhone simulator and pictures every page
# in light, dark and large text, and the buttons and choices in two more tints.
set -eu
out=$(mkdir -p "$1" && cd "$1" && pwd)
cd "$(dirname "$0")/.."
bundle=app.muukii.mu-ui.gallery

sdk=$(xcrun --sdk iphonesimulator --show-sdk-path)
arch=$(uname -m)
swift build --product MuUIGallery --sdk "$sdk" --triple "$arch-apple-ios17.0-simulator" --scratch-path .build/simulator
binary=$(swift build --product MuUIGallery --sdk "$sdk" --triple "$arch-apple-ios17.0-simulator" --scratch-path .build/simulator --show-bin-path)/MuUIGallery

app=.build/MuUIGallery.app
rm -rf "$app" && mkdir -p "$app" && cp "$binary" "$app/"
cat > "$app/Info.plist" <<P
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>CFBundleIdentifier</key><string>$bundle</string>
  <key>CFBundleExecutable</key><string>MuUIGallery</string>
  <key>CFBundleName</key><string>MuUI</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>CFBundleShortVersionString</key><string>1.0</string>
  <key>CFBundleVersion</key><string>1</string>
  <key>MinimumOSVersion</key><string>17.0</string>
  <key>UIDeviceFamily</key><array><integer>1</integer></array>
  <key>UILaunchScreen</key><dict/>
  <key>UIApplicationSceneManifest</key><dict><key>UIApplicationSupportsMultipleScenes</key><false/></dict>
</dict></plist>
P
codesign --force --sign - "$app"

# A simulator of its own, taken away at the end, so that no setting of yours changes.
# simctl does not promise an order. Prefer the newest Pro, then its newest available iOS.
pair=$(xcrun simctl list runtimes -j | python3 -c '
import json, re, sys

candidates = []
for runtime in json.load(sys.stdin)["runtimes"]:
    if not runtime["isAvailable"] or runtime["platform"] != "iOS":
        continue
    version = tuple(map(int, runtime["version"].split(".")))
    if version < (26,):
        continue
    for device in runtime["supportedDeviceTypes"]:
        match = re.fullmatch(r"iPhone ([0-9]+) Pro", device["name"])
        if match:
            candidates.append((int(match[1]), version, device["identifier"], runtime["identifier"]))

if not candidates:
    sys.exit("No iPhone Pro simulator is available on iOS 26 or later.")
_, _, kind, runtime = max(candidates)
print(kind, runtime)
')
read -r kind runtime <<EOF
$pair
EOF
device=$(xcrun simctl create MuUIGallery "$kind" "$runtime")
trap 'xcrun simctl shutdown "$device" || true; xcrun simctl delete "$device"' EXIT
echo "$kind on $runtime"
xcrun simctl boot "$device"
xcrun simctl bootstatus "$device" -b
xcrun simctl status_bar "$device" override --time 9:41 --batteryState charged --batteryLevel 100
xcrun simctl install "$device" "$app"

picture() { # name, page, tint
  xcrun simctl launch --terminate-running-process "$device" "$bundle" -page "$2" -tint "$3" >/dev/null
  sleep 3
  xcrun simctl io "$device" screenshot "$out/$1.png"
}
for mode in light dark large; do
  case $mode in
    light) xcrun simctl ui "$device" appearance light ;;
    dark) xcrun simctl ui "$device" appearance dark ;;
    large) xcrun simctl ui "$device" appearance light; xcrun simctl ui "$device" content_size accessibility-large ;;
  esac
  for page in buttons choices containers; do picture "$page-$mode" $page start; done
done
xcrun simctl ui "$device" content_size large
for tint in blue yellow; do for page in buttons choices; do picture "$page-$tint" $page $tint; done; done
