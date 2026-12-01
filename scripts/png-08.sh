#!/usr/bin/env bash
# Plan 0.8, W10: elke pagina van elke PDF als PNG (docs/0.8/png/<kaart>/, 4 px per mm), en contactbladen per kaart met
# de pagina's van de legenda tot en met "Klaar" (docs/0.8/contact/<kaart>-<n>.png).
# LY8 (besluit gebruiker, STOP 2): de contactbladen zijn leesbaar: 6 px per mm (tekst van 2,8 mm ≥ 16 px), 2 × 3
# pagina's per blad, zo veel bladen als nodig. Kleuren: 256 per beeld, zonder dithering, ná het samenvoegen (met 128
# kleuren werd grijs karton olijfgroen).
# Gebruik: bash scripts/png-08.sh <map met svg/<kaart>/> (uit tests/h25-export-08.zwaar.test.ts, SVG08=...)
set -euo pipefail
SVG=${1:-docs/0.8/svg}
TMP=$(mktemp -d)
mkdir -p docs/0.8/png docs/0.8/contact
for d in "$SVG"/*/; do
  k=$(basename "$d")
  SCHAAL=1 node scripts/svg-naar-png.cjs "$d" "docs/0.8/png/$k"
  for f in docs/0.8/png/$k/*.png; do convert "$f" +dither -colors 256 "PNG8:$f"; done
  # de stappagina's: van de legenda tot en met Klaar (titels.json)
  mapfile -t nrs < <(node -e '
    const t = require(process.argv[1]);
    const a = t.findIndex((x) => /lees je de tekeningen|How to read/.test(x));
    const b = t.findIndex((x) => /^\d+\. Klaar|^\d+\. Done/.test(x));
    for (let i = a; i <= (b < 0 ? t.length - 1 : b); i++) console.log(String(i + 1).padStart(2, "0"));
  ' "$(realpath "$d/titels.json")")
  rm -rf "$TMP/svg" "$TMP/png" && mkdir -p "$TMP/svg"
  for n in "${nrs[@]}"; do cp "$d/$n.svg" "$TMP/svg/"; done
  SCHAAL=1.5 node scripts/svg-naar-png.cjs "$TMP/svg" "$TMP/png"
  bestanden=("$TMP"/png/*.png)
  bladen=$(( (${#bestanden[@]} + 5) / 6 ))
  for ((i = 0; i < bladen; i++)); do
    deel=("${bestanden[@]:$((i * 6)):6}")
    montage "${deel[@]}" -tile 2x3 -geometry +12+12 -background white -title "$k – blad $((i + 1)) van $bladen" -pointsize 36 "PNG24:$TMP/blad.png"
    convert "$TMP/blad.png" +dither -colors 256 "PNG8:docs/0.8/contact/$k-$((i + 1)).png"
  done
done
rm -rf "$TMP"
