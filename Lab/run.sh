#!/bin/sh
# run.sh <iPhone|iPad> <tests>
set -u
family=$1; shift; mkdir -p /tmp/shots out
pair=$(xcrun simctl list runtimes -j | python3 -c '
import json, re, sys
want = {"iPhone": r"iPhone ([0-9]+) Pro", "iPad": r"iPad Pro 11-inch \(M([0-9]+)\).*"}[sys.argv[1]]
found = []
for r in json.load(sys.stdin)["runtimes"]:
    v = tuple(map(int, r["version"].split(".")))
    if not r["isAvailable"] or r["platform"] != "iOS" or v < (26,): continue
    for d in r["supportedDeviceTypes"]:
        m = re.fullmatch(want, d["name"])
        if m: found.append((v, int(m[1]), d["identifier"], r["identifier"]))
print(*max(found)[2:])' "$family")
echo "$family $pair" | tee -a out/device.txt
udid=$(xcrun simctl create "Shots$family" $pair)
xcrun simctl boot "$udid"; xcrun simctl bootstatus "$udid" -b
xcrun simctl status_bar "$udid" override --time 9:41 --batteryState charged --batteryLevel 100 --wifiBars 3 --cellularBars 4
( while :; do for mode in light dark; do if [ -e "/tmp/shots/appearance-$mode" ]; then xcrun simctl ui "$udid" appearance $mode; sleep 1; rm "/tmp/shots/appearance-$mode"; fi; if [ -e "/tmp/shots/pressing-$mode" ]; then rm "/tmp/shots/pressing-$mode"; sleep 4; for n in 1 2; do xcrun simctl io "$udid" screenshot "/tmp/shots/iphone-reveal-open-$mode-$n.png"; done; fi; done; sleep 0.3; done ) >/dev/null 2>&1 &
watcher=$!
only=""; for t in "$@"; do only="$only -only-testing:LabUITests/Shots/$t"; done
xcodebuild test-without-building -project Lab.xcodeproj -scheme Lab -derivedDataPath dd -destination "id=$udid" -parallel-testing-enabled NO $only > "out/$family.log" 2>&1
result=$?
kill $watcher; grep -E "error:|failed|passed" "out/$family.log" | head -30; tail -3 "out/$family.log"
cp /tmp/shots/*.png out/ 2>/dev/null
xcrun simctl shutdown "$udid"; xcrun simctl delete "$udid"
exit $result
