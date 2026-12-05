#!/bin/sh
# Post-deploy smoke test against the live site. Usage: tools/smoke-test.sh
set -u
fail=0
for p in "" blog.html home-lab-managed-ubuntu.html diskless-mint-netboot.html \
         cloud-gaming-rented-gpu.html past-forward-ai-documentaries.html \
         wardrobe-ai-outfit-planner.html better-xcloud-android-tv.html \
         android-tv-adb-access.html llms.txt sitemap.xml; do
  code=$(curl -s -o /dev/null -w '%{http_code}' "https://drpackman.xyz/$p")
  [ "$code" = 200 ] || { echo "FAIL $p -> $code"; fail=1; }
done
for p in "" blog.html home-lab-managed-ubuntu.html diskless-mint-netboot.html \
         cloud-gaming-rented-gpu.html past-forward-ai-documentaries.html \
         wardrobe-ai-outfit-planner.html better-xcloud-android-tv.html \
         android-tv-adb-access.html; do
  body=$(curl -s "https://drpackman.xyz/$p")
  en=$(printf '%s' "$body" | grep -o 'data-en=' | wc -l)
  da=$(printf '%s' "$body" | grep -o 'data-da=' | wc -l)
  [ "$en" = "$da" ] || { echo "FAIL $p data-en=$en data-da=$da"; fail=1; }
done
curl -s https://drpackman.xyz/ | grep -q 'application/ld+json' || { echo "FAIL index JSON-LD missing"; fail=1; }
[ "$fail" = 0 ] && echo "smoke test OK"
exit $fail
