---
name: stab-binding
description: Toolkit and rules for Japanese stab binding patterns - hole templates, sewing sequences, thread lengths and sewing guides built from one pattern file per design. Use this skill whenever the conversation is about stab binding, book binding patterns, hole templates, sewing sequences, spine wraps, bridges, angled wraps, weaving on a book cover, or the stage words draft, reconstruct, template, finalise and sewn, even if the person only shares a photo of a bound book or a sketch of a motif. Also use it to recalculate a thread length, to log a sewn test, or to read a pattern file embedded in a template PDF.
---

# Stab binding

Everything is generated from one pattern file per design (JSON). Never hand-draw a
template or hand-write a sequence: write or edit the pattern file, then run the command line.
The command line is `scripts/bound.mjs` (one file, built from Bound 0.7, the app's own TypeScript core; needs
Node.js 18 or later, nothing to install). Fonts (Libron, DejaVu Sans for arrows) are in `assets/fonts`.

```
node scripts/bound.mjs stab check     PATTERN.json [--size 210]            # expand, write the sequence, all checks, thread table
node scripts/bound.mjs stab sketch    PATTERN.json [--size 210] -o s.svg   # draft sketch (SVG) + draft notes
node scripts/bound.mjs stab template  PATTERN.json -o OUTDIR               # stage "template": sequence .txt + template PDFs + checks + index lines
node scripts/bound.mjs stab finalise  PATTERN.json -o OUTDIR [--lang nl] [--front]   # stage "finalise": two-page guides
node scripts/bound.mjs stab thread    PATTERN.json --size 297 --block 5 10 [--cut 475 --left 178]   # lengths / calibration
node scripts/bound.mjs stab verify    PATTERN.json SEQUENCE.txt [--size N] # check an existing sequence file
node scripts/bound.mjs stab renumber  INSTANCE.json                        # figure patterns: number holes in order of first use
node scripts/bound.mjs stab extract   template.pdf -o pattern.json         # pattern file embedded in a PDF
node scripts/bound.mjs stab steps     PATTERN.json -o OUTDIR [--sizes 210] [--cols 2 3]   # step sheets: one drawn frame per step
node scripts/bound.mjs stab motif     NAME_motif.json [--count 3]          # validate a motif file (motif-format.md v3)
```

Every command takes `--hidden-knot` where it makes files (start and end inside the block) and the thread margins
`--slack`, `--start-tail`, `--end-tail`. The output (reports, sequences, file names) is the same as the earlier
Python `jsb`; `photo` and `stylerefs` are gone (reading a photo is done by you, `references/photo-reading.md`).

Output file names: `<pattern>_template_<size>.pdf`, `<pattern>_sequence_<size>.txt`,
`<pattern>_guide_<size>.pdf` (`_handleiding_` for Dutch), `<pattern>_steps_<size>[_3col].pdf`, `<pattern>_pattern.json`. Every PDF
carries the pattern file as an attachment, so a later chat can `extract` it. Deliver the files
from the output directory (`-o`) and present them.

## Stage words

| word | do | deliver |
|---|---|---|
| **draft** | write a draft pattern file, run `sketch`, show the SVG inline (Visualizer) with the printed draft notes | sketch + notes, no files |
| **reconstruct** | read the photo or schematic (see `references/photo-reading.md`), write the pattern file, then as draft, stating what is uncertain | sketch + notes, no files |
| **template** | `template` for both sizes unless told otherwise; paste the check report and the PROJECT UPDATES block | sequence .txt + template PDF per size, pattern file |
| **finalise [nl]** | `finalise` and deliver the PDF straight away, no preview round: a two-page guide (sequence page + template). `--front` only when the person asks for the front page | guide PDF per size (+ sequence .txt), pattern file |
| **sewn** | ask for thread cut, thread left, book block thickness, problems; run `thread --cut --left`; give the index line | calibration line for the index |

Drafts first: iterate on the sketch until the person is happy, then wait for a stage word.
If a design is already numbered, keep its numbering. Both spine sizes (297 and 210) unless told otherwise.
If the book block thickness is not given, ask once when moving to a stage that makes files;
otherwise assume 5 mm and leave it printed on the template (it is).

## Pattern file (short form; full spec in `references/pattern-format.md`)

Coordinates in mm: x from the head edge (head left, tail right), y = depth from the spine
edge. Hole 1 = knot hole; the tie line (`tie`) is the front line the tie-off forms.

- **Motif pattern** (repeating motifs: lotus, tornado): `motifs` with local holes, lines,
  wraps, `entry`/`exit` holes, `tie_local`; `layout` places them (`fill` = n motifs evenly,
  `pitch` = main motif every p mm centred, secondary motif half-way; or explicit
  `placements`). Consecutive motifs are linked exit→entry (the stem). Optional `unit` scales
  motif coordinates per spine size. Numbering is by construction: motif k gets the next block.
- **Instance / figure pattern** (bunny, fox): explicit `holes`, `lines`, `wraps`, `modules`,
  `knot`, `tie`. Draw with straight facets, a hole at every corner, one connected drawing, a
  ground line that carries the spine wraps. Run `renumber` so holes are numbered in order of
  first use.
- **Wraps**: `spine`, `head`, `tail`, or `angled` to a `point` x on the spine edge. Wraps are
  made in file order per hole. Angled wraps at one point build a twist: the first is held with
  the thumb, every later one passes under the whole twist ("thread needle under the twist, point
  needle RIGHT"), needle pointing back towards the side the wrap comes from, as seen on the front
  cover, pulled tight each time. You cannot pick one strand out of a tight twist, so never write
  "through loop from N" for a twist. `"hook_style": "loop"` (pattern or wrap) is for interlocked
  bridges with two wraps per point: the second crosses under the loop from the first and carries on
  ("cross under the loop from 1, pull tight").
- **Bridges** (Becca Hirsbrunner's woven; `examples/woven-reconstructed.json`): `{"hole": 1, "kind":
  "bridge", "to": 12, "point": x}` goes from the hole around the spine at an angle to the point and
  lands in hole 12 on the OTHER cover; the next step goes through 12 (the bridge flips the cover).
  Pairs are sewn there and back, so each cover shows both diagonals. A bridge pattern needs an
  explicit `route` (sewing order; `{"hole": 12, "via": "bridge"}` marks a hole reached over a bridge)
  and wraps placed with `"visit": n` (n-th time at that hole). Hook styles at the twist: first held
  with the thumb, then `twist` (default, under the twist, needle back towards its own side),
  `loop`, or `through` (straight under the twist, carry on without wrapping it - Becca's "don't wrap
  knot"). Bridges can weave through straight spine wraps: weave items `{"bridge": [a, b]}` and
  `{"spine_wrap": h}`; a plain weave alternates along every bridge and starts the other way on the
  next pair. Sequence text: "-wrap around the spine at an angle to the twist point ..., weaving
  through the spine wraps of 2, 3, 4, 5 and 6 (under, over, under, over, under), thread needle under
  the twist, point needle RIGHT, on the other cover weaving through ... to 13". `wrap_first` lists holes wrapped on the first visit
  (default: knot hole first, others on the last visit before the next module).
- **Weave**: crossings without a hole between lines or angled wraps: `{"over": X, "under": Y}`;
  X/Y are `[a, b]` (line) or `{"wrap": [hole, point]}`. Expect a plain weave. Check the
  spine face in photos: interlocked bridges often sit there. In the sequence, an angled wrap
  that crosses loops already in place lists the whole run in order along the thread, then
  the run back up the other cover in reverse order: "weaving through loops from 4, 3 and 2
  (over, under, over), cross under the loop from 1, pull tight, on the other cover back
  through loops from 2, 3 and 4 (over, under, over)". A run of overs only is left out
  (it lies on top anyway).
- **Tie-off edge wrap**: `"tie_wrap": "head"` (instead of a `tie` line) when the last move is
  an edge wrap at hole 1 that the tie-off completes, as in the marionette.
- **Visit**: a wrap can carry `"visit": "first"` or `"last"` to override when it is made.

Worked examples: `examples/lotus.json` (motif, sewn and verified), `examples/tornado-spaced.json`
(angled wraps, hooks, points without a hole; sewn), `examples/marionette-reconstructed.json`
(weaving, interlocked bridges at thirds, `hook_style: loop`, tie-off edge wrap; reconstructed from a photo and
matching the original sequence step for step), `examples/example-figure.json` (instance form).

## Sewing rules the writer applies (details in `references/sequence-rules.md`)

Running stitch: depth-first double trace from hole 1, neighbours in ascending number, tree
edges outward and retraced, loop-closing edges as immediate out-and-back side trips, so every
line is sewn once on each cover and the needle sides stay consistent. The tie line is sewn
away from the knot once on the back; the walk ends at its far end on the front, and the tie
with the starting tail forms the front line. Module headers per motif; "back along the stem"
for the return. These rules reproduce the sewn lotus and tornado sequences step for step;
the tests (`npm test` in Bound) prove it. Do not edit a generated sequence by hand; change the pattern file
(wrap order, `wrap_first`, module order, numbering) and regenerate.

## Points on the spine: for people, not machines

People sew from these sequences with a ruler and a pencil, so angled-wrap points are never
given as "154.75 mm". The writer names each point by the holes around it:
"below hole 4", "halfway between holes 1 and 5", "1/3 of the way from hole 4 to hole 5"
(halves, thirds, quarters, accepted only if they land within 0.3 mm of the real point).
Safeguard: a point that is no simple fraction falls back to a short measured distance from
the nearest hole, rounded to 0.5 mm ("1.5 mm towards the tail from below hole 7 (measured;
marked on the template)"), the geometry check warns about it, and the template lists it.
When designing, put points below holes or at halves/thirds/quarters between neighbouring
holes so the warning never fires. Templates always mark every point exactly (grey triangles).

The first wrap to a point names its location; later wraps from the same hole name it again
only when that hole wraps to more than one point (otherwise the hook already identifies it).

## Checks (always run, always report)

`check`/`template`/`finalise` print a report: sequence (every line once on each cover, every
wrap once, needle sides, hooks through existing loops, weave references, numbering by first
use), geometry (holes, lines, wraps, tightest spacing - aim ≥ 5 mm, busiest hole - aim ≤ 5
passes, depths, head/tail distances, crossings without over/under), layout (all text inside
the 210 cut area with 2 mm margin, nothing overlapping a hole, number or other label; guide:
fonts embedded, no text outside its column, template on an odd page). Paste the report and
say the checks were run. Warnings are design choices to mention, not errors.

## Thread length

From the actual sequence: 0.8 × (cover segments on both covers + passes × block) + every
wrap at full length + 2 cm per hook; + 10 % tension, + 15 cm per end, rounded up to 10 cm.
Calibration lives in Bound, `src/stab/kern/draad.ts` (`PARAMS`). After a sewn test,
`thread --cut --left` reports the implied cover factor; change the constant only with the
person's agreement and log it in the project index (Part C).

## Templates and guides

Layout rules are in `references/template-spec.md` and `references/guide-spec.md`; the
renderers follow them. 297 mm: spine fills the page width, dashed centre line kept clear of
holes, title/notes anywhere. 210 mm: spine centred, head and tail cut lines with overrun,
everything the person keeps inside the 210 × 110 mm area, cutting note + scale bar + notes
below. Guide: sequence page in columns (4 columns and smaller type before a second page), then
the template; Libron embedded, `--lang nl`.
Default (no option): sequence page(s) then the template directly, no blank page, every sheet
single-sided; with one sequence page that is the two-page guide the person expects from "finalise".
`--front` adds the front page (title, a photo placeholder, six key facts, contents, how to read /
good to know), puts the template on an odd page and inserts a blank page when needed. `--no-front` is still accepted and changes nothing. Never trim pages from a
finished PDF by hand: use the options, so the checks and the embedded pattern stay right. Thread-diagram
numbers are placed at the diagram's scale (type size ÷ scale in pattern mm), repeating modules are
numbered the same way, and the type steps down (6 → 4.6 pt) until no number overlaps another, a hole
or (as far as possible) a thread line; the layout check reports any diagram overlap.
Deliver the guide PDF directly after a passing check; look at the `--preview` PNGs yourself
when a layout problem needs checking, but don't make the person approve a preview. If a check
fails, fix the design or layout first and say what changed. The definitive English and Dutch
terms are listed at the end of `references/template-spec.md`; the finished-pattern preview on
the template (gold thread drawing, 0.43 × spine, top right) and the small bold step labels in
the guide are specified there and in `guide-spec.md`. Give Dutch module names with `names_nl`
in the pattern file.

Module names: a trailing number marks a repeating module ("funnel 1", "funnel 2"); the summary
counts those ("3 funnels"). Names without a trailing number stay whole ("base and gate"). For a
single figure, name modules after the sewing route (the headers appear where the walk first enters
a module, in hole-number order), and the "repeating modules" notes are left out automatically.

## Step sheets (`steps`)

Illustrated instructions: one drawn frame per sewing step, made from the pattern file and the
writer's steps (so they always match the sequence). Style agreed with the person: A4 portrait,
black and white for an inkjet (no grey fills: they print blotchy), 5 mm margins (Brother
MFC-J480DW prints to 3 mm), 2 columns by default, `--cols 3` for a compact version. Title = pattern
name, subtitle = holes · steps · thread × spine. Key strip, hole template card first, finished card
last (the sewn pattern only: thread and knot, no hole markers or numbers). Each frame: the book in an oblique view, spine towards the reader; the receding edges run on
and fade out at the frame edge; earlier thread thin grey, this step bold black with a white casing
and arrowheads, hidden thread dashed, a drawn needle where the thread goes next; bold action +
wrap lines (sequence wording) as the caption. No clamps, no corner diagrams, no footer.

- **True proportions, zoom for busy patterns.** Never squeeze a busy pattern (Dom tower, tornado,
  dense figures) onto one frame. The scale is the same along the spine and in depth, and is chosen
  so the closest holes are at least 4.5 mm apart on paper (3.4 mm with 3 columns). If the whole
  spine does not fit at that scale, each frame shows only the part of the spine around the step
  (the book runs on out of the frame at both ends) - the zoomed view used for the tornado sample.
  The `steps` report says how many mm of spine a frame shows. Don't stretch depth or spine to make
  a pattern fit; only the thickness of the block is drawn schematically.
- **Twists:** the wraps at a point fan out on the spine face so every strand stays visible; the
  new wrap crosses over the bundle and passes under all of it back towards its own side. A
  magnifier lens repeats the knot larger, placed where it hides the least.
- **Weaving:** every crossing gets its over/under from the pattern's weave entries; the white
  casing makes the under-thread show a clean gap. A step whose angled wrap weaves on both covers
  is split: frame "5a" = the cover where the wrap starts, frame "5b" = the other cover.
- **Back cover up:** frames that show the back carry the tag "back cover up" and a fine diagonal
  hatching on the cover, so they can't be mistaken for the front.
- Look at a couple of pages (pdftoppm, if available) before delivering; deliver the PDF directly, no preview
  round. Long figures make long sheets (Dom tower: 181 frames); offer the 3-column version.
- Bridges are drawn like angled wraps; a bridge that weaves on both covers is split into a/b frames,
  and the b frame ends with the needle pointing into the hole the bridge lands in. The view follows
  the run of the thread: the whole run if it fits the zoomed window, else the needle end and as much
  of the run behind it as fits.
- Not yet possible: a knot hidden inside the block, several threads.

## Editing this toolkit

The rules live in Bound (`src/stab/kern`, `src/stab/teken`): change them there, run `npm test` (the skill's
regression tests are `tests/stab/s3b-skill.test.ts`), then `npm run build:cli` to rebuild `scripts/bound.mjs`.
Never edit `scripts/bound.mjs` by hand.

## Project updates

`template`/`finalise` end with a PROJECT UPDATES block (index lines, files to upload). Pass it
on verbatim; the person pastes it into the project index. Recommend uploading
`<pattern>_pattern.json` to the project once a design is final.
