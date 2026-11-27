# Motif file format (`<name>_motif.json`)

A motif is one reusable building block of a stab-binding design: a diamond, a flower, a funnel,
a fret hook. Motif files feed the StabApp generator, the studio's motif library and the
motif patterns of the stab-binding skill. The motif JSON is the source of truth; images are
references only.

Version 3 (18 Oct 2026). It merges two updates made the same day in separate chats, plus lattice rules:
- `rails`, `tie_local: "stem"` and `{"rail": [a, b]}` weave items (bands with more than one rail);
- shared holes between copies: `{"prev": h}` line ends and `lead` holes; `notes.passes`;
- the lattice rules below (lotus blossom), and `python3 -m jsb motif` as the validator.

Version 1 and 2 files are valid version 3 files. Coordinates and wraps use the same rules as the
skill's pattern format (`references/pattern-format.md`), so a motif drops straight into a motif
pattern's `motifs`. Needs the stab-binding skill update of 18 Oct 2026 (merged, 98 regression tests).

## Files and folder

```
motifs/
  diamond-ray_motif.json      the motif (source of truth)
  diamond-ray_motif.png       preview, generated from the JSON (never edited by hand)
  diamond-ray_source.png      optional: the image it was reconstructed from
```
Names: lowercase, hyphens within names, `_motif.json` suffix. One motif per file.

## Coordinates

- Millimetres at scale 1.0, every hole on the motif's `grid`.
- `x` is relative to the motif's reference line: `x = 0` is the centre (the mirror axis for a
  symmetric motif); negative towards the head (left), positive towards the tail (right).
- `y` is the real depth from the spine edge (not shifted), spine at the bottom, y up.
- The motif sits on the front cover; the back mirrors it.

## Fields

| field | required | meaning |
|---|---|---|
| `format` | yes | always `"stab-motif"` |
| `format_version` | yes | `3` (`1` and `2` still accepted) |
| `name` | yes | file-name stem, e.g. `diamond-ray` |
| `title` | yes | readable name, e.g. "Diamond with ray" |
| `designer` | yes | `"own design"`, or who it is after (e.g. "after Becca Hirsbrunner"), or "designer unknown, reconstructed from a photo (inspiration only)" |
| `status` | yes | `draft` (made, not checked by you) / `approved` (you checked it) / `sewn` (part of a sewn test) |
| `source` | yes | where it came from, see below |
| `grid` | yes | grid in mm (5, 2.5, 1.25 ...) |
| `motif` | yes | the geometry, see below |
| `generator` | yes | how the generator may use it, see below |
| `rating` | no | your rating 1–5 (taste feedback for the generator) |
| `notes` | no | `{"name": "text"}` free notes: `"reading"` for reconstruction notes, `"passes"` to explain a hole with more than 5 passes, `"spacing"` to explain a spot under 5 mm |

### `source`
```json
{"kind": "pattern | drawn | image", "file": "lotus_sewing_sequence_297mm.txt",
 "image": "diamond-ray_source.png", "module": "diamond 1", "date": "2026-10-16",
 "notes": "cut from sun-diamond, module diamond 1"}
```
`kind`: `pattern` (cut from an existing pattern file), `drawn` (drawn in the studio), `image`
(reconstructed from an image in chat). Give only the fields that apply.

### `motif` (same fields as a motif in a skill motif pattern)
| field | meaning |
|---|---|
| `holes` | `{"1": [x, y], ...}` local hole numbers from 1, in sewing order: 1 = the first hole the walk reaches in a copy (usually `entry`; with `prev` lines it can be another hole) |
| `lines` | `[[a, b], ...]` front-cover lines; an end may be `{"prev": h}` = hole h of the previous copy (head side), for copies that share holes |
| `wraps` | `{"hole": n, "kind": "spine"}`; `"angled"` with `"point": x` (motif-relative x on the spine edge); `"head"` / `"tail"` only with `"only": "first"` / `"last"` (end copies) |
| `weave` | crossings without a hole: `{"over": X, "under": Y, "back": "same"}`; items `[a, b]` (ends may be `{"prev": h}`), `{"wrap": [hole, point]}`, `{"spine_wrap": h}`, `{"rail": [a, b]}` (a rail to the next copy) |
| `rails` | optional: `[[a, b], ...]` extra lines from hole a of each copy to hole b of the next copy, for bands with more than one rail (cable, lattice, arrow pair). Sewn as side trips, never on the way out |
| `lead` | optional: `{"holes": {"h": [x, y]}, "wraps": [...]}` holes the FIRST copy adds in place of the previous copy's hole h (it has no previous copy), with their wraps (usually the head-edge wrap) |
| `entry` | hole where the stem line arrives from the previous motif (head side) |
| `exit` | hole where the stem line leaves to the next motif (tail side); may equal `entry` |
| `tie_local` | optional: the line the tie-off forms when this motif is the first one; `"stem"` = the first stem segment (needs `exit` = 1). Leave it out for a tree-shaped motif: the test pattern then ends with the tie-off completing a head-edge wrap at hole 1 (`tie_wrap: head`) |
| `point_name` | optional: name for its angled-wrap point ("funnel point") |
| `wrap_first` | optional, as in the pattern format |

### `generator`
| field | meaning |
|---|---|
| `role` | `main` (repeated motif), `between` (sits halfway between main motifs, like tornado's zigzag), `end` (head or tail end only), `figure` (stands alone; not repeated) |
| `symmetry` | `mirror_x` (left/right mirror about x = 0), `mirror_y`, `both`, `none` |
| `transforms` | transforms the generator may apply: `mirror_x` (flip head/tail, only useful when not already mirror-symmetric), `glide` (alternate flipped copies) |
| `stem` | `{"depth": y, "kind": "straight"}`: depth of the stem line at `entry`/`exit` (entry and exit at the same depth); `"none"` if the motif links by its own lines |
| `scale` | `{"min": 0.75, "max": 1.5}`: allowed uniform scaling; the validator checks 5 mm spacing at `min` |
| `pitch` | `{"min": 25, "preferred": 30}`: spacing in mm from one copy's x = 0 to the next, at scale 1. Motifs with rails or shared holes usually need one fixed pitch (min = preferred) |
| `size` | `{"width": w, "depth": d}` in mm at scale 1, lead holes included (filled in by the validator) |
| `tags` | style words: `geometric`, `aztec`, `floral`, `fret`, `twist`, `weave`, `lattice` ... |
| `complexity` | 1 (few holes, simple) to 5 (busy) |
| `features` | what it uses: `angled`, `twist`, `weave`, `edge`, `rails`, `shared`, `bridge` (filled in by the validator) |

## Joining copies: stem, rails and shared holes

Every line that joins two copies is one of three kinds. Decide per line:

| the line goes to ... | use | example |
|---|---|---|
| the next copy's `entry`, along the stem depth | the stem (`exit` → `entry`, automatic) | lotus, tornado |
| a hole the NEXT copy owns, besides the stem | `rails`: `[[a, b]]` | arrow pair: middle line 5 → next 2; cable |
| a hole BOTH neighbours use | one owner + `{"prev": h}` + `lead` | stars' shared foot; lotus blossom's kite point |

- The stem is the only line the sewing walk travels along to reach a new copy. Rails and `prev` lines are sewn as side trips
  once both ends are known, so the numbering by construction stays in order of first use.
- A shared hole is owned by the head-side copy of the two (the hole sits on that copy's tail side, and its walk reaches it
  first). The next copy reaches back with `{"prev": h}`.
- The first copy has no previous copy: give it the shared hole as a `lead` hole (key = the previous copy's local number,
  x and y relative to this copy), with the head-edge wrap if the design runs off the head. The last copy's own shared hole
  takes the tail-edge wrap (`"only": "last"`). Then the band starts and ends the same way.

### Cutting a lattice into motifs (rule learned from the lotus blossom, 18 Oct 2026)

Cut between figures, through the shared holes, never through a figure. Each copy is then the whole figure, symmetric
about its own x = 0, and the first copy looks like every other one. Cutting the lotus blossom band so that each copy
held "a blossom plus the band on its tail side" left the first blossom without its left kite lines; owning the kite
point on the tail side and reaching back to the previous copy's with `{"prev": 10}` (plus a lead hole) fixed it.

## Rules a valid motif follows (`python3 -m jsb motif FILE` checks these)

1. Every hole on the grid (lead holes too); holes at least 5 mm apart at `scale.min`, within a copy and between
   neighbouring copies at `pitch.preferred` (unless `notes.spacing` explains a tighter spot).
2. Holes 4–45 mm from the spine edge; at most 5 passes per hole, unless `notes.passes` explains it (e.g. a centre hole
   drilled larger). `check` then reports the hole as allowed instead of warning.
3. One connected drawing: every hole reachable from `entry` along the motif's own lines and its `prev` lines (with the
   lead holes standing in for the previous copy). Rails don't count: they are only sewn as side trips.
4. At least one spine, angled or bridge wrap, so the motif holds the block; spine wraps on the holes nearest the spine.
5. `entry` and `exit` exist; with a straight stem they lie at `stem.depth`, `entry` on the head side, `exit` on the tail
   side (or the same hole). `tie_local: "stem"` needs `exit` = 1.
6. `symmetry` matches the geometry (mirror_x: every hole and line has its mirror image), judged on one copy together
   with its lead holes in place of the previous copy's shared holes. Rails are not part of the symmetry check.
7. Crossings without a hole have a weave entry (plain weave by default, as in the WEAVING rule file).
8. Angled-wrap points on the spine edge at simple fractions between holes (halves, thirds, quarters) or below a hole.
9. Three copies at `pitch.preferred` on a 210 mm spine (layout `pitch`) pass `python3 -m jsb check`.

`jsb motif FILE --write` fills in `generator.size` and `generator.features`; `--pattern F` writes the 3-copy test
pattern; `--sketch F` draws it.

## Reading motifs from photos (rules learned 18 Oct 2026)

- A hole reached only through a point on the spine edge (both arms of a V meet on the spine, one arm ends in a hole
  with no other line) is a bridge pair sewn there and back. Motifs don't hold bridges yet: either connect that hole by
  a short line (and say so in `notes.reading`) or build the design as an instance pattern with a `route`.
- A repeat that alternates two different joins (middle rail between arrows 2–3, bottom rail between 1–2) is two
  figures per copy: make the copy the pair and add the other join as a rail.
- Holes that mirror but lines that zigzag (a ribbon running left, right, left) are `symmetry: "none"`.

## Example

A diamond on the 5 mm grid with a ray to the spine, joined by a stem at 20 mm depth:

```json
{
 "format": "stab-motif", "format_version": 3,
 "name": "diamond-ray", "title": "Diamond with ray",
 "designer": "own design", "status": "draft",
 "source": {"kind": "drawn", "date": "2026-10-16"},
 "grid": 5,
 "motif": {
  "holes": {"1": [-10, 20], "2": [0, 30], "3": [10, 20], "4": [0, 10]},
  "lines": [[1, 2], [2, 3], [3, 4], [4, 1]],
  "wraps": [{"hole": 4, "kind": "spine"}],
  "weave": [],
  "entry": 1, "exit": 3, "tie_local": [1, 2]
 },
 "generator": {
  "role": "main", "symmetry": "mirror_x", "transforms": [],
  "stem": {"depth": 20, "kind": "straight"},
  "scale": {"min": 1.0, "max": 1.5},
  "pitch": {"min": 25, "preferred": 30},
  "size": {"width": 20, "depth": 30},
  "tags": ["geometric"], "complexity": 1, "features": []
 }
}
```

## Using a motif in a pattern

The `motif` object can be copied unchanged into a skill motif pattern:
```json
{"name": "diamond-row", "grid": 5, "block": 5,
 "motifs": {"diamond": { ...the "motif" object... }},
 "layout": {"mode": "pitch", "motif": "diamond", "pitch": 30}}
```
Consecutive copies are joined exit → entry by the stem line (plus `rails` and `prev` lines); the skill numbers the
holes and writes the sequence, template, guide and step sheet as for any pattern.

## Bands with more than one rail (`rails`)

A cable or lattice band joins neighbouring copies on several rails. The stem stays `exit` → `entry`; `rails` lists the
other joins, from hole a of this copy to hole b of the next:
```json
"holes": {"1": [0, 18.75], "2": [-7.5, 12.5], "3": [-7.5, 25], "4": [7.5, 12.5], "5": [7.5, 25]},
"lines": [[1, 2], [1, 3], [1, 4], [1, 5]], "rails": [[4, 2], [5, 3]],
"entry": 1, "exit": 1, "tie_local": "stem"
```
A rail that crosses another without a hole is woven: `{"over": {"rail": [2, 1]}, "under": {"rail": [1, 2]}}`.

## Copies that share holes (`prev` and `lead`)

Becca Hirsbrunner's stars: each star's bottom-left hole is the previous star's bottom-right hole. The motif owns only its
own holes and reaches back:
```json
"holes": {"1": [12.5, 35], "2": [-12.5, 35], "3": [18.75, 12.5]},
"lines": [[1, 2], [2, 3], [{"prev": 3}, 1], [{"prev": 3}, 3]],
"lead": {"holes": {"3": [-18.75, 12.5]}, "wraps": [{"hole": 3, "kind": "head"}, {"hole": 3, "kind": "spine"}]},
"entry": 2, "exit": 1
```
Lotus blossom (lattice, 18 Oct 2026; the skill's `examples/lotus-blossom_motif.json`): neighbouring blossoms share the
kite point 10 at x = ±25; each copy owns the one on its tail side, reaches back to the previous one's, and the first copy
gets it as a lead hole with the head-edge wrap:
```json
"holes": {"1": [-22.5, 25], "2": [-12.5, 20], "3": [0, 25], "4": [-12.5, 15], "5": [-20, 5], "6": [-5, 10],
          "7": [5, 10], "8": [20, 5], "9": [12.5, 15], "10": [25, 15], "11": [12.5, 20], "12": [22.5, 25]},
"lines": [[1, 2], [{"prev": 10}, 2], [2, 3], [1, 3], [3, 4], [{"prev": 10}, 4], [4, 5], [5, 6], [3, 6],
          [3, 7], [7, 8], [8, 9], [3, 9], [9, 10], [10, 11], [3, 11], [11, 12], [3, 12]],
"lead": {"holes": {"10": [-25, 15]}, "wraps": [{"hole": 10, "kind": "head"}]},
"entry": 1, "exit": 12
```
Number the holes so the walk reaches 1, 2, 3 ... in that order in every copy after the first; the skill then keeps one
block of numbers per copy (the first copy's block includes its lead holes).
