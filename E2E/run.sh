#!/bin/sh
# E2E/run.sh <web|ios|android> [options of `e2e run`]: builds the parts for one platform and runs its tests.
#   web      needs Node
#   ios      needs a Mac with Xcode 26; makes a simulator of its own, "MuUI E2E", and keeps it
#   android  needs the Android SDK and a running emulator; with more than one, say --device and its name or serial
set -eu
platform=${1:?Say web, ios or android}
shift
cd "$(dirname "$0")"
export E2E_TELEMETRY_DISABLED=1
# The parts have to be installed where the tests will run.
device= last=
for option; do
  case $last in --device) device=$option ;; esac
  case $option in --device=*) device=${option#*=} ;; esac
  last=$option
done
[ -e node_modules/.package-lock.json ] && [ ! package-lock.json -nt node_modules/.package-lock.json ] || npm ci

case $platform in
  web) ;;
  ios)
    triple="$(uname -m)-apple-ios18.0-simulator"
    build() { swift build --package-path ios --product PartsApp --sdk "$(xcrun --sdk iphonesimulator --show-sdk-path)" --triple "$triple" "$@"; }
    build
    app=ios/.build/Parts.app
    rm -rf "$app" && mkdir "$app" && cp "$(build --show-bin-path)/PartsApp" ios/Info.plist "$app/"
    codesign --force --sign - "$app"
    # The first iPhone Pro that the newest iOS here can be.
    name=${device:-MuUI E2E}
    is_new=
    if [ -z "$device" ] && ! xcrun simctl list devices available | grep -q "$name ("; then
      is_new=yes
      runtime=$(xcrun simctl list runtimes available | sed -n 's/^iOS .* - \(com\.apple.*\)$/\1/p' | tail -1)
      kind=$(xcrun simctl list devicetypes | sed -n 's/^iPhone 17 Pro (\(.*\))$/\1/p')
      xcrun simctl create "$name" "$kind" "$runtime"
    fi
    xcrun simctl bootstatus "$name" -b
    xcrun simctl install "$name" "$app"
    # A new one is busy with itself for minutes, and nothing answers in time. Wait for a calm Mac, ten minutes at most.
    if [ "$is_new" ]; then
      for _ in $(seq 120); do
        sysctl -n vm.loadavg hw.ncpu | awk 'NR == 1 { load = $2 } NR == 2 { exit load >= $1 }' && break
        sleep 5
      done
      echo "The simulator is ready, load $(sysctl -n vm.loadavg)"
    fi
    ;;
  android)
    (cd android && ./gradlew --quiet :app:assembleDebug)
    adb="${ANDROID_HOME:?Set it to the Android SDK}/platform-tools/adb"
    # The tests take a name too, as in "Pixel 7". adb knows only serials.
    if [ "$device" ]; then
      plain() { tr -d '\r' | tr '_A-Z' ' a-z'; }
      ANDROID_SERIAL=
      for serial in $("$adb" devices | awk '$2 == "device" { print $1 }'); do
        case $serial in
          emulator-*) called=$("$adb" -s "$serial" emu avd name | head -1) ;;
          *) called=$("$adb" -s "$serial" shell getprop ro.product.model) ;;
        esac
        if [ "$serial" = "$device" ] || [ "$(echo "$called" | plain)" = "$(echo "$device" | plain)" ]; then
          ANDROID_SERIAL=$serial
          break
        fi
      done
      [ "$ANDROID_SERIAL" ] || { echo "$device is not running. These are:" >&2; "$adb" devices >&2; exit 2; }
      export ANDROID_SERIAL
      set -- "$@" --device "$ANDROID_SERIAL"
    fi
    "$adb" wait-for-device shell 'while [ -z "$(getprop sys.boot_completed)" ]; do sleep 1; done'
    "$adb" install -r android/app/build/outputs/apk/debug/app-debug.apk
    ;;
  *) echo "No platform is called $platform" >&2; exit 2 ;;
esac

# A folder for each platform, since a run clears the one it writes to.
npx e2e run --target "$platform" --output ".e2e/$platform" "$@"
