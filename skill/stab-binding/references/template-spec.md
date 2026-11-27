# Template PDFs (A4 landscape, one file per spine size)

Page 1 – thread diagram: lines, spine/edge/angled wraps (grey), grey triangles at angled-wrap points, dashed tie line, knot dot, every hole number; at 100 % if it fits, else scaled with "Diagram scaled to fit (n %); use the template page for punching". Notes: what the lines mean, triangles, copyright.

Page 2 – hole template:
- Spine edge at the bottom, head left, tail right. Solid line "SPINE EDGE – cut the template exactly on this line"; "head" and "tail" with drawn arrows (Libron has no arrow glyph) 2.3 mm above the line. Dutch: "RUGKANT – snijd het ponssjabloon precies op deze lijn", "kop" / "staart".
- Holes: crosshair (2.5 mm arms) with a centre dot. Numbers (7 pt) placed automatically: nearest their own hole, never over a crosshair or another number; grey triangles at angled-wrap points.
- Thread length ("Thread: cut 420 cm (20.0 × spine), 5 mm book block"; Dutch "Draad: 420 cm (ongeveer 20 × de rug)", the block thickness stays on the guide's front page) and the outermost-hole distances sit just above the head/tail labels, or above the hole band if there is no room.
- Finished-pattern preview top right (rules below).
- Scale bar 100 mm with "Scale check: bar = 100 mm, print at 100 % / Actual size", then notes: grid, nearest/deepest holes, head/tail distances, module pitch, spine-wrap positions, triangles, pattern notes, copyright.

**Finished-pattern preview** (always present, both spine sizes, both languages; `finished_drawing` in `template.py`):
- Content: the front cover as sewn: every cover line (the tie line like any other) plus every wrap (around the spine, angled, head/tail edge) as the thread diagram draws them, and a thin spine-edge line the full spine length beneath. No holes, crosshairs, numbers, grey triangles, knot dot or dashed styling. Never the back cover.
- Orientation: identical to the template: spine edge at the bottom, head left, tail right.
- Size: a uniform reduction, the drawing's spine = 0.43 × the real spine (90 mm on a 210 mm template); height follows from the pattern depth, never stretched. On 297 the width is capped at 90 mm (0.30 ×) so it clears the title.
- Colour and weight: thread lines in thread gold #B8860B at 0.25 mm; the spine-edge line dark grey #6B6B6B at 0.3 mm.
- Placement: right edge on the tail-side margin (4 mm from the tail cut line on 210, 10 mm on 297), top 6 mm below the top of the kept area, clear of the title, the thread/outer-hole lines and every hole by the usual 2 mm; the layout check treats it as a label box.
- Caption directly below, 3.5 mm down, Libron-Italic 7 pt, right-aligned to the drawing: "Finished pattern (not to scale)" / "Afgewerkt patroon (niet op schaal)".

297 mm (A4 portrait, long side): spine fills the page width; dashed centre line from the spine edge to the top, interrupted near holes; title, drawing, bar and notes anywhere (only the spine edge is cut).

210 mm (A5 / A4 landscape, short side): spine centred; head and tail edges as solid lines from the spine edge to the top, overrunning the corners 3 mm as cut marks, labelled "HEAD / TAIL – cut on this line" (Dutch "KOPKANT / STAARTKANT – snijd op deze lijn"), vertical. Everything the person keeps (title, labels, thread, distances, finished drawing) stays inside the 210 × 110 mm area, ≥ 2 mm from the cut lines and clear of holes. Below the spine edge: the one-line cutting note, then bar and notes.

Checked by script: every box inside the area, no box over a hole (3.2 mm clearance) or another box, numbers not over crosshairs. The renderer returns the problems; `template`/`finalise` print "layout check: passed/FAILED".

## Terminology (definitive, chosen 12 Oct 2026; the text tables in `template.py`, `guide.py` and `sequence.py` follow it)

English: hole template · title "Tornado – hole template (210 mm spine)" · wrap around the spine · wrap around the spine at an angle to the funnel point · thread needle under the twist · point needle RIGHT/LEFT · cross under the loop from 3, pull tight · hold with thumb · back along the stem · "20.0 × spine", "×", "book block" · Finished pattern (not to scale) · Scale check: bar = 100 mm, print at 100 % / Actual size · head / tail (cut lines and labels; the wrap verb keeps "wrap around the head edge") · module (not motif) · "the tie forms the line 1–5" · front cover / back cover.

Dutch: rugkant (never rugrand/ruglijn) · KOPKANT / STAARTKANT · ponssjabloon, ponsen · omslag, schuine omslag, rechte omslag (never wikkel) · "om de rug" / "om de kopkant" / "schuin om de rug naar het trechterpunt" in step lines · steek de naald onder de knoop door · kruis onder de lus van 3, trek aan · naald naar rechts/links · met je duim vasthouden · voorkant / achterkant (never voorplat) · Afgewerkt patroon (niet op schaal) · ware grootte · "Schaalcontrole: balk = 100 mm – print op 100% / Ware grootte" · "Draad: 420 cm (ongeveer 20 × de rug)" · begindraad (never staart/staartje for the thread end) · grijze driehoekjes · samenkomstpunt(en) as the generic word for angled-wrap points · Japanse binding · "de achterkant is het spiegelbeeld". Module and point names come from the pattern file's optional `names_nl` map (`{"funnel": "trechter", "funnel point": "trechterpunt"}`); without it the English name is kept.
