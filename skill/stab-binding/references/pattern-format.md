# Pattern file format (JSON)

One file per design. Coordinates in mm: `x` from the head edge (head = left, tail = right),
`y` = depth from the spine edge (spine at the bottom, y up). Hole numbers are integers from 1;
hole 1 is the knot hole.

## Common fields
| field | meaning |
|---|---|
| `name` | file-name stem (lowercase, hyphens), e.g. `tornado-spaced` |
| `title` | printed name |
| `designer` | `"own design"`, or who it was reconstructed from |
| `copyright` | optional line printed on the template |
| `status` | `draft` / `delivered` / `sewn` |
| `grid` | design grid in mm (5) |
| `block` | assumed book block thickness in mm (5 unless given) |
| `notes` | `{"name": "text"}` printed under the template notes; use `"reading"` for reconstruction notes |
| `return_name` | header for the return pass (default "back along the stem") |

## Instance / figure pattern
```json
{"name": "fox", "spine": 270, "holes": {"1": [60, 10], "2": [80, 10]}, "lines": [[1, 2]],
 "knot": 1, "tie": [1, 2],
 "wraps": [{"hole": 1, "kind": "spine"}, {"hole": 1, "kind": "head"}],
 "weave": [{"over": [3, 7], "under": [4, 8]}],
 "wrap_first": [], "modules": [{"name": "ground line", "holes": [1, 2]}]}
```
- `lines` are front-cover segments; the back mirrors the front. (`lines_back` is reserved for designs where it does not.)
- `tie` is the one front line that the tie-off forms; it must touch the knot hole.
- `modules` give the headers in the sequence and define when a hole's wraps are made
  (on the last visit before the walk moves to a later module). Holes not in any module form a last, unnamed module.
- `wrap_first`: holes whose wraps are made on the first visit (the knot hole always is).
- Run `jsb renumber FILE` so holes are numbered in order of first use; it rewrites the file.
- A design that needs several threads: one pattern file per thread, numbered from 1 each.

## Motif pattern
```json
{"name": "lotus", "grid": 5, "block": 5,
 "unit": {"297": 1.0, "210": 1.0},
 "motifs": {"flower": {
    "holes": {"1": [0, 8], "2": [10, 13]},            "lines": [[1, 2]],
    "wraps": [{"hole": 1, "kind": "spine"}, {"hole": 1, "kind": "head", "only": "first"}],
    "weave": [], "wrap_first": [], "tie_local": [1, 8], "entry": 1, "exit": 1,
    "point_name": "flower point"}},
 "layout": {"mode": "fill", "motif": "flower", "count": {"297": 10, "210": 7}}}
```
- Motif coordinates are relative to the motif's x on the spine (and in `unit` mm if `unit` is given per spine size).
- `layout.mode`: `fill` (count motifs evenly over the spine, each centred in its cell);
  `pitch` (main motif every `pitch` (× unit) mm, the set centred; a second motif in `motifs` sits half-way between);
  or explicit `placements`: `{"297": [{"motif": "funnel", "x": 25}, ...]}`.
- Consecutive placements are linked `exit` → `entry` with a line (the stem). Numbering is by construction: each placement gets the next block of numbers.
- `only`: `first` / `last` / `not_first` / `not_last` placement (edge wraps, one-sided diagonals).
- Weave refs: `[a, b]` (local line) or `{"wrap": [hole, point], "pl": 1}` (`pl` = placement offset, default 0). Entries that refer to wraps left out by an `only` rule are dropped automatically.
- `tie_local` in the first motif gives the tie line.

## Tie
Either `tie: [1, n]` (instance) / `tie_local` (motif): the front line the tie-off forms; or `"tie_wrap": "head" | "tail"`: the sequence ends entering hole 1 and the tie-off completes that edge wrap.

## Wraps
`{"hole": n, "kind": "spine" | "head" | "tail" | "angled", "point": x, "hook": true}`
- Wraps at a hole are made in file order; `again` keeps the needle side.
- `"visit": "first" | "last"` overrides when the wrap is made.
- `hook_style` (top level or per wrap): `"twist"` (default) - every wrap after the first at a point passes under the whole twist, needle pointing back towards the side the wrap comes from (RIGHT/LEFT as seen on the front cover); `"loop"` - interlocked bridges with two wraps per point: the second crosses under the loop from the first and carries on.
- `angled`: to a point on the spine edge.
- `bridge`: `{"hole": a, "kind": "bridge", "to": b, "point": x}` - from hole a around the spine at an angle to the point, landing in hole b on the other cover (the next route entry is `{"hole": b, "via": "bridge"}`). `hook_style` may be `"through"` (straight under the twist, no wrap).
- `"visit": n` (any wrap): make it at the n-th visit to its hole (also `"first"`/`"last"`).
- `route` (top level, optional): explicit sewing order, a list of hole numbers and `{"hole": n, "via": "bridge"}` entries. Without it the writer walks the lines from the knot. Needed for bridges.
- Weave items: a line `[a, b]`, an angled wrap `{"wrap": [hole, point]}`, a bridge `{"bridge": [a, b]}`, a straight spine wrap `{"spine_wrap": h}`. Put points below holes or at halves, thirds or quarters between neighbouring holes: the sequence then names them that way (see SKILL.md, Points on the spine). Use exact values (e.g. `1.5 + k * 2.5 / 3` written out to 7 decimals) so they land on the fraction. (x in mm, or in units + motif-relative inside a motif). Angled wraps meeting at one point build a twist: the first is held with the thumb, every later one passes under the whole twist (see `hook_style`). A point with a single wrap gets no hook text. `"hook": false` switches hooking off for that wrap.
- Wrap length for the thread formula: there and back plus the block.

## Weave
`{"over": X, "under": Y, "back": "same" | "swap"}` for crossings without a hole. The sequence tells the needle to pass under a thread only when that thread is already there; a later thread lies on top by default. Plain weave is the expectation; when the geometry is a triangle lattice, use a checkerboard rule.

## `names_nl` (optional, top level)

Dutch names for the Dutch guide: `"names_nl": {"funnel": "trechter", "funnel point": "trechterpunt", "zigzag point": "zigzagpunt"}`. Applied to module headers, the subtitle and the step/wrap lines (whole words, case kept). Without it the English names stay.
