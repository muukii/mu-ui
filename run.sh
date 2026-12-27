#!/bin/sh
# run.sh <iPhone|iPad> <tests, separated by spaces>
set -u
family=$1; shift
out=$PWD/out/$family; mkdir -p "$out" /tmp/shots-$family
set -- $*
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
echo "$pair" | tee "$out/device.txt"
udid=$(xcrun simctl create "Lab$family" $pair)
xcrun simctl boot "$udid"; xcrun simctl bootstatus "$udid" -b
xcrun simctl status_bar "$udid" override --time 9:41 --batteryState charged --batteryLevel 100
open -a Simulator --args -CurrentDeviceUDID "$udid" || true; sleep 15
( while :; do t=$(python3 -c 'import time; print("%.3f" % time.time())'); xcrun simctl io "$udid" screenshot "/tmp/shots-$family/$t.png" >/dev/null 2>&1; screencapture -x "/tmp/shots-$family/screen-$t.png" >/dev/null 2>&1; done ) &
shots=$!
only=""; for t in "$@"; do only="$only -only-testing:LabUITests/LabTests/$t"; done
xcodebuild test-without-building -project Lab.xcodeproj -scheme Lab -derivedDataPath dd -destination "id=$udid" \
  -parallel-testing-enabled NO -resultBundlePath "out-$family.xcresult" $only > "$out/log.txt" 2>&1
echo "tests ended with $?"
kill $shots
grep -o "LAB .*" "$out/log.txt" > "$out/found.txt" || true
grep -E "error:|failed|passed" "$out/log.txt" | head -40 > "$out/result.txt"
python3 - "$out" "/tmp/shots-$family" <<'P'
import os, shutil, sys
out, shots = sys.argv[1:]
times = sorted(float(n[:-4]) for n in os.listdir(shots) if n.endswith(".png") and n[0].isdigit())
for line in open(out + "/found.txt"):
    if not line.startswith("LAB window"): continue
    _, _, name, a, b = line.split()
    a, b = float(a), float(b)
    # A press starts a little after the call: take pictures from the later half, before the finger lifts.
    inside = [t for t in times if a + (b - a) * 0.35 < t < b - 0.9]
    print(name, len(inside))
    for i, t in enumerate(inside[:4]): 
        shutil.copy(f"{shots}/{t:.3f}.png", f"{out}/{name}-{i}.png")
        mac = f"{shots}/screen-{t:.3f}.png"
        if os.path.exists(mac): shutil.copy(mac, f"{out}/mac-{name}-{i}.png")
P
cp /tmp/xcui-*.png "$out/" 2>/dev/null
tail -5 "$out/log.txt"
xcrun simctl shutdown "$udid"; xcrun simctl delete "$udid"
