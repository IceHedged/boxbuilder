# Sewing sequences

## Notation (.txt)
- Header: name, spine, holes, wraps; module list; knot and tie line.
- `Step N: enter H` = needle from the front to the back; `exit H` = from the back to the front. Dutch: `Stap N: in H` / `uit H`.
- Wraps on their own lines starting with `-`, e.g. `-wrap around the spine, enter 4 again`, `-wrap around the head edge, ...`,
  `-wrap around the spine at an angle to the funnel point, thread needle under the twist, point needle LEFT, enter 3 again`.
  When a hole has angled wraps to several points: `... to the bridge point at 61 mm, ...`.
- Points: `to the bridge point 1/3 of the way from hole 4 to hole 5`, `... below hole 4`, `... halfway between holes 1 and 5`; never millimetres from the head. Fallback for points that are no half, third or quarter: `1.5 mm towards the tail from below hole 7 (measured; marked on the template)`, with a warning from the geometry check.
- Weave on lines: `exit 14 (under the 9–10 line)`, `(on the back, under ...)`. Weave on angled wraps: the whole run in order along the thread, front then back in reverse: `weaving through loops from 4, 3 and 2 (over, under, over), cross under the loop from 1, pull tight, on the other cover back through loops from 2, 3 and 4 (over, under, over)`. Runs of overs only are not written.
- "hold with thumb" only on the first wrap of the sequence, or when the next wrap at that point follows in the same module.
- Tie-off edge wrap (`tie_wrap`): the last line reads `-wrap around the head edge to the front and tie off with the beginning tail ...`.
- Start: `Step 1: enter 1 (leave a tail, but don't knot it)`. End: `on the front, take the thread from X to 1 and tie off with the beginning tail (the knot sits in hole 1; the tie forms the line 1–X)`.
- Module headers `— flower 2 —`; return header `— back along the stem —`.

## How the writer orders the steps
1. Depth-first double trace from hole 1. At each hole: unvisited neighbours in ascending number (tree edges, sewn out and retraced); then edges to already-visited holes as immediate out-and-back side trips. Every line is sewn once on each cover and the needle alternates sides by construction.
2. The tie line is never retraced: it is the knot hole's last branch; its back traversal is the needle's, its front traversal is the tie-off. The walk ends at the far end of the tie line with the needle on the front.
3. Wraps: knot hole and `wrap_first` holes on the first visit; other holes on the last visit before the walk enters a later module; `"visit": "first"/"last"` on a wrap overrides. Order per hole = file order.
3b. Bridges: "-wrap around the spine at an angle to the twist point, weaving through the spine wraps of 2, 3 and 4 (under, over, under), thread needle under the twist, point needle RIGHT, on the other cover weaving through ... to 13"; the next step goes through 13 from the cover the bridge landed on (no line, the needle side flips). The last of a set can pass "under the twist and carry on, without wrapping it" (`hook_style: through`).
4. Hooks: per spine point, the first wrap = hold with thumb; every later wrap passes under the whole twist, needle pointing back towards the side the wrap comes from (RIGHT if the hole is towards the tail from the point, as seen on the front cover; a hole right below the point alternates). `hook_style: loop`: cross under the loop from the first wrap, pull tight.
5. Weave notes as above.

Because numbering drives the order, change the design (numbering, wrap order, `wrap_first`, module order) rather than the text. `verify` checks a hand-written or old sequence against the pattern and compares it with the writer's.

## Checks (`check_sequence`)
Every line exactly once on each cover (tie line's front pass = the tie); every wrap exactly once in the file's order; needle side consistent at every step; the sequence starts at the knot and ends at the tie line's far end on the front; every hook refers to a wrap already made at that point; every weave entry refers to an existing line or angled wrap; holes numbered in order of first use.

## Geometry figures
Tightest spacing (aim ≥ 5 mm), busiest hole (aim ≤ 5 passes: visits + wraps), depths, head/tail distances, crossings without a hole and which lack an over/under (they lie on top).

## Hidden knot (opt-in exception to "the knot is part of the design")
`inst["hidden_knot"] = True` (`jsb … --hidden-knot`; the app's "Hidden knot" option). The binding starts and ends inside the block at the knot hole:
- Step 1 is a half pass (`Step.half = "start"`): `enter 1 from inside: open the block halfway at hole 1, push the needle from between the pages out through the back cover (leave an 8 cm tail between the pages)` ("front cover" when the first verb is exit). Its wraps are unchanged and lock the tail.
- A new last step (`Step.half = "end"`) sews the tie line on the front as a normal segment and goes halfway into the knot hole: `enter 1 halfway: push the needle into hole 1 and bring it out between the pages next to the starting tail`. With `tie_wrap` it first finishes the edge wrap (`wrap around the head edge to the front, then enter 1 halfway: …`).
- Tie-off: `tie the thread and the starting tail inside with a double knot, trim both to 5 mm, let the knot sink into the gap and close the block`. Header note: `Hidden knot: the binding starts and ends inside the block at hole N; the line a–b is sewn.`
- Checks: the tie line counts as a normal segment (sewn once on each cover, its front pass is the last step); the sequence starts and ends at the knot hole; only the first and the last pass are half passes.
- Thread: the two half passes count as one full pass; tails 8 + 12 cm (`thread.HIDDEN_TAILS`). Files get `_hidden-knot` before the size.
