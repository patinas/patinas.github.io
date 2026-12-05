#!/bin/sh
# Desktop + mobile render check before publish. Saves evidence screenshots to /tmp/drpackman-shots/.
# Inspect the PNGs before pushing. Usage: tools/screenshot-check.sh [file.html ...]
set -u
mkdir -p /tmp/drpackman-shots
files="${@:-index.html}"
for f in $files; do
  base=$(basename "$f" .html)
  google-chrome --headless --disable-gpu --no-sandbox --window-size=1440,1600 \
    --screenshot="/tmp/drpackman-shots/${base}-desktop.png" "file://$PWD/$f" >/dev/null 2>&1
  google-chrome --headless --disable-gpu --no-sandbox --window-size=390,844 \
    --screenshot="/tmp/drpackman-shots/${base}-mobile.png" "file://$PWD/$f" >/dev/null 2>&1
  echo "saved /tmp/drpackman-shots/${base}-{desktop,mobile}.png"
done
echo "Inspect the screenshots, then push."
