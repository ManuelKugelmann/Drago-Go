// Soft outlines for the adventure ground. Pure geometry: which corners of a tile are rounded, and how far.
// A layer is a set of tiles (meadow, sand, rock wall); `inside(x, y)` says whether a tile belongs to it.

// corner order: top left, top right, bottom right, bottom left; [dx, dy] of the two neighbours that meet there
const CORNERS = [[-1, -1], [1, -1], [1, 1], [-1, 1]];

/** The largest rounding, as a share of the tile. Below half a tile, so the middle of a tile always keeps its ground. */
export const MAX_ROUND = 0.42;
const MIN_ROUND = 0.24;
/** How far the middle of a straight outer edge swings in or out, as a share of the tile. */
export const MAX_SWING = 0.07;

// A steady pseudo-random 0..1 for a corner, so a level looks the same every time.
function wobble(x, y, corner) {
    const value = Math.sin(x * 127.1 + y * 311.7 + corner * 74.7) * 43758.5453;
    return value - Math.floor(value);
}

/**
 * How the four corners of a tile are cut, as shares of the tile (0 = square corner).
 * A tile inside the layer: a corner is rounded off where both neighbours at that corner are outside.
 * A tile outside the layer: a corner is filled in where both neighbours at that corner are inside,
 * so the layer does not show a square notch there.
 * -> { inside, corners: [topLeft, topRight, bottomRight, bottomLeft], open: [top, right, bottom, left] }
 *   open: this side of an inside tile borders a tile outside the layer
 */
export function cornersOf(inside, x, y) {
    const mine = inside(x, y);
    const corners = CORNERS.map(([dx, dy], corner) => {
        const beside = inside(x + dx, y), above = inside(x, y + dy);
        const cut = mine ? !beside && !above : beside && above;
        // a corner point has one size for both tiles that meet there: take it from the point, not the tile
        const px = x + (dx > 0 ? 1 : 0), py = y + (dy > 0 ? 1 : 0);
        // where one layer's rounded corner meets another layer's filled-in corner (floor in the bend of a wall)
        // the fill must cover the rounding: the same size from the point, the rounding a little smaller
        return cut ? (MIN_ROUND + (MAX_ROUND - MIN_ROUND) * wobble(px, py, 0)) * (mine ? 0.9 : 1) : 0;
    });
    const open = [[0, -1], [1, 0], [0, 1], [-1, 0]].map(([dx, dy]) => mine && !inside(x + dx, y + dy));
    return { inside: mine, corners, open };
}

/**
 * Adds one tile's part of the layer to a path (anything with moveTo, lineTo, arcTo, closePath).
 * T: tile size. Inside tiles become rounded squares whose outer sides swing a little, outside tiles add the
 * small fillets in their corners. upright: the left and right sides stay straight (for a wall with a front).
 */
export function addTile(path, inside, x, y, T, { upright = false } = {}) {
    const { inside: mine, corners, open } = cornersOf(inside, x, y);
    const [left, top, right, bottom] = [x * T, y * T, (x + 1) * T, (y + 1) * T];
    const points = [[left, top], [right, top], [right, bottom], [left, bottom]];
    if (mine) {
        // a touch larger than the tile, so two tiles of a layer never leave a hairline between them
        const [l, t, r, b] = [left - 0.5, top - 0.5, right + 0.5, bottom + 0.5];
        const [tl, tr, br, bl] = corners.map((share) => share * T);
        // a side that borders the outside bends through a point a little off its middle; inner sides stay straight
        const swing = (side) => (open[side] && !(upright && side % 2) ? (wobble(x, y, 2 + side) - 0.5) * 2 * MAX_SWING * T : 0);
        path.moveTo(l + tl, t);
        path.quadraticCurveTo((l + r) / 2, t + swing(0), r - tr, t);
        path.arcTo(r, t, r, t + tr, tr);
        path.quadraticCurveTo(r + swing(1), (t + b) / 2, r, b - br);
        path.arcTo(r, b, r - br, b, br);
        path.quadraticCurveTo((l + r) / 2, b + swing(2), l + bl, b);
        path.arcTo(l, b, l, b - bl, bl);
        path.quadraticCurveTo(l + swing(3), (t + b) / 2, l, t + tl);
        path.arcTo(l, t, l + tl, t, tl);
        path.closePath();
        return;
    }
    corners.forEach((share, corner) => {
        if (!share) return;
        const [dx, dy] = CORNERS[corner], size = share * T + 0.5;
        // starts a touch inside the layer's tiles, so no hairline shows between them and the fill
        const cx = points[corner][0] + dx * 0.5, cy = points[corner][1] + dy * 0.5;
        // the corner point, along one edge, round the inside, back along the other edge – always turning the
        // same way as the tiles, or the overlap with them would be cut out of the path as a hole
        const across = [cx - dx * size, cy], along = [cx, cy - dy * size];
        const [first, second] = dx * dy > 0 ? [across, along] : [along, across];
        path.moveTo(cx, cy);
        path.lineTo(...first);
        path.arcTo(cx, cy, ...second, size);
        path.closePath();
    });
}
