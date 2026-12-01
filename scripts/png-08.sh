#!/usr/bin/env bash
# Plan 0.8, W10: elke pagina van elke PDF als PNG (docs/0.8/png/<kaart>/), en één contactblad per kaart met de
# pagina's van de legenda tot en met "Klaar" (docs/0.8/contact/<kaart>.png).
# Gebruik: bash scripts/png-08.sh <map met svg/<kaart>/> (uit tests/h25-export-08.zwaar.test.ts, SVG08=...)
set -euo pipefail
SVG=${1:-docs/0.8/svg}
mkdir -p docs/0.8/png docs/0.8/contact
for d in "$SVG"/*/; do
  k=$(basename "$d")
  SCHAAL=1 node scripts/svg-naar-png.cjs "$d" "docs/0.8/png/$k"
  for f in docs/0.8/png/$k/*.png; do convert "$f" +dither -colors 128 "PNG8:$f"; done
  # de stappagina's: van de legenda tot en met Klaar (titels.json)
  mapfile -t nrs < <(node -e '
    const t = require(process.argv[1]);
    const a = t.findIndex((x) => /lees je de tekeningen|How to read/.test(x));
    const b = t.findIndex((x) => /^\d+\. Klaar|^\d+\. Done/.test(x));
    for (let i = a; i <= (b < 0 ? t.length - 1 : b); i++) console.log(String(i + 1).padStart(2, "0"));
  ' "$(realpath "$d/titels.json")")
  bestanden=(); for n in "${nrs[@]}"; do bestanden+=("docs/0.8/png/$k/$n.png"); done
  montage "${bestanden[@]}" +dither -geometry 396x280+6+6 -tile 6x -label '%t' -pointsize 14 -title "$k" "PNG8:docs/0.8/contact/$k.png"
done
