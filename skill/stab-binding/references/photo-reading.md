# Reading a photo or schematic into a pattern

1. Find the spine: the edge the thread wraps around (usually bottom or left in the photo). Wraps over the head/tail edges mark the end holes.
2. Every point where threads meet is a hole, unless it is clearly a weave (over/under) or a meeting point on the spine edge (a bridge: two angled wraps, no hole). Interlocked bridges often show on the spine face as a zigzag or diamond chain in the middle of the block thickness.
3. Assume the back mirrors the front unless shown otherwise.
4. Correct for the camera angle (`jsb.photo.rectify` with four corners of a known rectangle), or at least read x along the rail and along the spine edge separately; perspective changes the pixel pitch across the photo, so take proportions from the motif nearest the camera and look for one underlying pitch (`jsb.photo.pitch`). Hole spacing, gaps and diagonal offsets are usually whole or half multiples of it.
5. Measure with zoomed, gridded crops (`jsb.photo.grid_crop`, ~5 mm grid, 1.3–4× zoom), never by eye on the whole photo. Thread tracking on the mask (`dark_blobs`, HSV threshold) helps, but crossings and shadows break it; read the crops.
6. In a schematic the box is generic: motif-to-spine proportions may not match a real book.
7. Write the pattern file (motif form if it repeats), run `sketch` and `check`, and compare the sketch with the photo: same count of holes, lines, wraps, bridge points and crossings.
8. State what is uncertain: scale and depth, the back cover, whether bridges interlock, over/under at crossings, and that a valid sewing order may not be the designer's. Write it into `notes.reading`.

9. Snap angled-wrap points to the nearest hole or half/third/quarter between holes unless the photo clearly says otherwise: designers lay them out that way, and people can only follow points they can find.

Worked example: `examples/marionette-reconstructed.json` from a full-resolution photo: 16 holes in 4 groups, 12 interlocked bridge points, 30 woven crossings. Read from the photo, the bridge points sat about a quarter pitch inside each gap; the original sequence put them from below the last hole of one group to below the first hole of the next, in thirds. With the points snapped to thirds, the writer reproduces the original's 31 steps, hooks and over/under runs exactly. Depth and gap remain estimates.
