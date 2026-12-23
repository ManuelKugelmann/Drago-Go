// The trees of one piece in the map of the area (area.js), as rows of numbers instead of a map tile: of the survey's trees only those are in
// there that can come to stand in the game (scripts/area/), and each is a place, a height and whether it is in the open. Pure.
//   4 bytes how many; then for all of them, one row behind the other: the step in x from the tree before (low bytes, high bytes),
//   y (low bytes, high bytes), the height in metres, 1 in the open or 0 in a wood

/** Places inside a piece are counted in so many steps, like in the survey's own tiles. */
export const TREE_STEPS = 4096;

/** -> the things decodeTile() would have made of the survey's tile: one of every height, in the open and in a wood */
export function readTrees(bytes, tile, frame) {
    if (!bytes.length) return [];
    const count = new DataView(bytes.buffer, bytes.byteOffset).getUint32(0, true), row = (i) => bytes.subarray(4 + i * count, 4 + (i + 1) * count);
    const [low, high, lowY, highY, heights, open] = [0, 1, 2, 3, 4, 5].map(row), { left, top, size } = frame.ofTile(tile.x, tile.y, tile.z), step = size / TREE_STEPS;
    const things = new Map();
    let across = 0;
    for (let i = 0; i < count; i++) {
        across = (across + low[i] + (high[i] << 8)) & 0xffff;
        const x = left + across * step, y = top - (lowY[i] + (highY[i] << 8)) * step, key = heights[i] * 2 + open[i];
        let thing = things.get(key);
        if (!thing) things.set(key, (thing = { layer: 'Baeume', class: undefined, kind: 'point', parts: [], box: [Infinity, Infinity, -Infinity, -Infinity], props: { hoehe: heights[i], nicht_im_wald: open[i] ? 'ja' : 'nein' } }));
        thing.parts.push([x, y]);
        const { box } = thing;
        box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], y);
    }
    return [...things.values()];
}
