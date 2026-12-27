#!/bin/sh
# The skill carries a copy of the package's Swift files, for an AI to read. This fails when one is out of date.
cd "$(dirname "$0")/.." || exit 1
copies=plugins/mu-design-system/skills/mu-design-system/assets/ios
status=0
for file in Sources/MuUI/*.swift Sources/MuUI/Generated/*.swift Examples/*.swift; do
  cmp -s "$file" "$copies/$(basename "$file")" || { echo "Out of date in the skill: $file"; status=1; }
done
[ $status -eq 0 ] && echo "The skill has the same Swift files."
exit $status
