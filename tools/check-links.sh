#!/bin/sh
# Link checker: internal links must point to files that exist; external links must answer 2xx/3xx.
# Usage: tools/check-links.sh   (run from repo root)
set -u
fail=0
# Design floor first (offline, deterministic): pairs, contrast, text size, labels, focus, motion.
if command -v node >/dev/null 2>&1; then node tools/design-check.mjs || fail=1; else echo "FAIL design check needs node"; fail=1; fi
UA='Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Safari/537.36'
for f in *.html; do
  grep -oE 'href="[^"]+"' "$f" | sed 's/href="//; s/"$//' | while read -r url; do
    case "$url" in
      '#'*) continue ;;
      mailto:*|tel:*) continue ;;
      http*)
        code=$(curl -s -o /dev/null -w '%{http_code}' -L --max-time 15 -A "$UA" "$url")
        case "$code" in
          2*|3*) : ;;
          999|403) echo "WARN bot-blocked ($code): $url  in $f (check by hand once)" ;;
          *) echo "BROKEN external ($code): $url  in $f"; exit 1 ;;
        esac ;;
      *)
        path=$(echo "$url" | sed 's/#.*//; s|^/||')
        [ -z "$path" ] && continue
        [ -e "$path" ] || { echo "BROKEN internal: $url  in $f"; exit 1; } ;;
    esac
  done || fail=1
done
for u in $(grep -oE '<loc>[^<]+' sitemap.xml | sed 's|<loc>https://drpackman.xyz/||'); do
  [ -z "$u" ] && u="index.html"
  [ -e "$u" ] || { echo "BROKEN sitemap: $u"; fail=1; }
done
[ "$fail" = 0 ] && echo "link check OK"
exit $fail
