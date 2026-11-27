#!/usr/bin/env bash
# Tai 63 asset "3 kingdom" mien phi tu polyfork.dev (ban GLB; dat FORMATS="glb fbx" de lay them FBX).
# Chay tung file mot, co nghi giua cac lan, lui lai khi gap 429. Chi dung ca nhan, khong dang lai.
# Giay phep: GLB dung theo CC BY 4.0 (ghi credit Polyfork) hoac giay phep Polyfork; xem https://polyfork.dev/licensing
set -u
OUT="${1:-polyfork-3kingdoms}"
FORMATS="${FORMATS:-glb}"
UA="personal-asset-download/1.0 (single user, sequential)"
mkdir -p "$OUT"

SLUGS="rammed-earth-farmhouse-6432fc wall-corner-tower-524c61 smithy-c5a4be stable-57d8b1 wine-inn-a41b12 river-barge-9b9f3d mounted-bed-crossbow-edb36f bamboo-grove-clump-7c747d governor-s-audience-hall-a4d777 terraced-rice-paddy-tile-abc89a timber-tower-house-494243 wall-watchtower-721547 market-drum-tower-f133f3 courtyard-residence-342ac2 city-gate-77d012 grain-sheaf-stack-808486 orchard-peach-tree-d20545 chinese-scholar-tree-059fce jujube-tree-0e69dd lacquer-tree-6b8e43 mulberry-tree-032f4e village-elm-310fe2 packed-earth-street-tile-dc6251 raised-granary-287b40 city-wall-run-1f4c31 que-pillar-tower-40d7f3 water-trip-hammer-mill-c301d5 commander-s-tent-c8b8b5 stake-palisade-run-548617 ox-cart-c12bca clay-wine-jar-8eea26 traction-trebuchet-1e5d18 silkworm-tray-rack-bf6067 war-drum-on-a-5fdf9d strategy-table-882a29 stone-guardian-beast-663ee9 arched-stone-bridge-9474cf weeping-willow-55e38c stone-flagged-courtyard-tile-529c20 han-weapon-rack-b51a33 official-s-horse-carriage-90d177 army-supply-cart-8cc498 wattle-fence-run-703830 windlass-well-ebc2fb general-base barded-war-horse-6e921e strategist-base soldiers-tent-4bd5b9 market-stall-9d0b29 twisted-pine-on-a-525dc7 farmer-base spear-soldier-base hemp-grain-sack-f91edc karst-limestone-peak-ee1b76 ji-halberd-1257ef crossbowman-base faction-banner-pole-39835b signal-beacon-tower-9c0d1a bronze-lamp-stand-59b9d2 camp-gate-2de13f leather-forge-bellows-7f6d42 ancestral-shrine-de7ed2 bamboo-notice-board-f1e26d"

ok=0; fail=0
for slug in $SLUGS; do
  for fmt in $FORMATS; do
    f="$OUT/$slug.$fmt"
    [ -s "$f" ] && { ok=$((ok+1)); continue; }
    for try in 1 2 3; do
      code=$(curl -sS -L -A "$UA" -w "%{http_code}" -o "$f.part" "https://polyfork.dev/dl/$slug.$fmt")
      if [ "$code" = "200" ]; then mv "$f.part" "$f"; ok=$((ok+1)); echo "OK   $slug.$fmt"; break
      elif [ "$code" = "429" ]; then echo "429, doi $((try*20))s..."; sleep $((try*20))
      else rm -f "$f.part"; fail=$((fail+1)); echo "LOI  $slug.$fmt (HTTP $code)"; break; fi
    done
    sleep 2
  done
done
echo "Xong: $ok file, $fail loi. Thu muc: $OUT"
