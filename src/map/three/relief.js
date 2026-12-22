// The heights of the land on the 3D map: a net of triangles, NET_M wide, over the measured heights. All that stands or
// lies on the land asks this net: the shaders (view/solid/materials.js, the same sum in GLSL) and the page with at().
// So nothing is built again when heights arrive late. In metres of the frame; 0 is the height of the anchor. Pure.

export const HEIGHT_ZOOM = 12, HEIGHT_PX = 512;
/** The net: how wide its meshes are, and how many nodes it has on each side. It lies around the child and moves on with it. */
export const NET_M = 45, NET_SIDE = 128;
/**
 * Gentle land is built steeper than it is, or nobody would see its hills: up to 1 + STEEPER times as high where everything within LOOK_M
 * lies at one height, and true to life from GENTLE_M of difference on. The same everywhere in a frame.
 */
const STEEPER = 1.3, GENTLE_M = 300, LOOK_M = 1500;
/** When the child is this far from the middle of the net, a new one is made around it. */
const MOVE_ON_M = 1200;

/** The picture of a height tile (red, green, blue, alpha) as metres above the sea. */
export function heightsOf(rgba) {
    const heights = new Float32Array(rgba.length / 4);
    for (let i = 0; i < heights.length; i++) heights[i] = Math.max(-500, rgba[i * 4] * 256 + rgba[i * 4 + 1] + rgba[i * 4 + 2] / 256 - 32768);
    return heights;
}

/** The measured heights, tile by tile (the worker keeps them). frame: createFrame(). zoom: the level of the tiles */
export function createHeights(frame, zoom = HEIGHT_ZOOM) {
    const tiles = new Map(); // 'x/y' -> { x, y, heights: HEIGHT_PX x HEIGHT_PX, from the upper left }
    const corner = frame.ofTile(0, 0, zoom), perMetre = HEIGHT_PX / corner.size;
    let base = null, gain = 1, middle = null, last = null;

    /** The height at a point of the height pictures; beyond what is known, the nearest that is. */
    function read(px, py) {
        const x = Math.floor(px / HEIGHT_PX), y = Math.floor(py / HEIGHT_PX);
        // mostly the same tile as before
        const own = last?.x === x && last.y === y ? last : tiles.get(`${x}/${y}`);
        if (own) last = own;
        if (own) return own.heights[(py - own.y * HEIGHT_PX) * HEIGHT_PX + px - own.x * HEIGHT_PX];
        let best = Infinity, height = 0;
        for (const { x, y, heights } of tiles.values()) {
            const ix = px - x * HEIGHT_PX, iy = py - y * HEIGHT_PX;
            const cx = Math.max(0, Math.min(HEIGHT_PX - 1, ix)), cy = Math.max(0, Math.min(HEIGHT_PX - 1, iy)), away = Math.hypot(ix - cx, iy - cy);
            if (away < best) { best = away; height = heights[cy * HEIGHT_PX + cx]; }
        }
        return height;
    }
    function measured(x, y) {
        const px = (x - corner.left) * perMetre - 0.5, py = (corner.top - y) * perMetre - 0.5;
        const ix = Math.floor(px), iy = Math.floor(py), fx = px - ix, fy = py - iy;
        return (read(ix, iy) * (1 - fx) + read(ix + 1, iy) * fx) * (1 - fy) + (read(ix, iy + 1) * (1 - fx) + read(ix + 1, iy + 1) * fx) * fy;
    }

    /** Asked of the tile with the anchor alone, or it would hang on which tiles came first. */
    function gainHere({ x: col, y: row }) {
        const edge = 2 / perMetre, left = corner.left + col * corner.size, top = corner.top - row * corner.size;
        const east = (x) => Math.max(left + edge, Math.min(left + corner.size - edge, x)), north = (y) => Math.max(top - corner.size + edge, Math.min(top - edge, y));
        let low = Infinity, high = -Infinity;
        for (let x = -LOOK_M; x <= LOOK_M; x += LOOK_M / 6) for (let y = -LOOK_M; y <= LOOK_M; y += LOOK_M / 6) { const at = measured(east(x), north(y)); low = Math.min(low, at); high = Math.max(high, at); }
        return 1 + STEEPER * Math.max(0, 1 - (high - low) / GENTLE_M);
    }

    return {
        /** So many times as high as they are the hills of the net stand. */
        gain: () => gain,
        add({ x, y }, heights) {
            tiles.set(`${x}/${y}`, { x, y, heights });
            middle = null;
            // only the tile with the anchor knows what 0 is
            const at = [-corner.left / corner.size, corner.top / corner.size].map(Math.floor);
            if (x === at[0] && y === at[1] && base === null) { base = measured(0, 0); gain = gainHere({ x, y }); }
        },
        drop({ x, y }) { tiles.delete(`${x}/${y}`); last = null; },
        /** Metres above the sea at a place; null until the tile with the anchor is there. */
        over: (x, y) => (base === null ? null : measured(x, y)),
        /** The net around a place { col, row: its lower left node, heights: row after row to the north }; null when there is nothing new to say. */
        around(x, y) {
            if (base === null || !tiles.size || (middle && Math.hypot(x - middle[0], y - middle[1]) < MOVE_ON_M)) return null;
            middle = [x, y];
            const col = Math.round(x / NET_M) - NET_SIDE / 2, row = Math.round(y / NET_M) - NET_SIDE / 2, heights = new Float32Array(NET_SIDE ** 2);
            for (let j = 0; j < NET_SIDE; j++) for (let i = 0; i < NET_SIDE; i++) heights[j * NET_SIDE + i] = (measured((col + i) * NET_M, (row + j) * NET_M) - base) * gain;
            return { col, row, heights };
        }
    };
}

/** The land as the page knows it. share: 0 while it is still flat, 1 when it has risen. -> { take(net), clear(), at(x, y), share } */
export function createRelief() {
    let net = null;
    return {
        share: 1,
        take(next) { net = next; },
        clear() { net = null; },
        /** The height of the land at a place. Every mesh of the net is two triangles, parted from its lower left to its upper right. */
        at(x, y) {
            if (!net) return 0;
            const px = Math.max(0, Math.min(NET_SIDE - 1.001, x / NET_M - net.col)), py = Math.max(0, Math.min(NET_SIDE - 1.001, y / NET_M - net.row));
            const i = Math.floor(px), j = Math.floor(py), fx = px - i, fy = py - j, here = j * NET_SIDE + i, { heights } = net;
            const low = heights[here], high = heights[here + NET_SIDE + 1], side = heights[fx >= fy ? here + 1 : here + NET_SIDE];
            return this.share * (fx >= fy ? low + (side - low) * fx + (high - side) * fy : low + (high - side) * fx + (side - low) * fy);
        }
    };
}

/**
 * Where a line of sight meets the land. at(x, y): its height. from: [x, y, z], to: the direction of the line.
 * -> [x, y], or null for the sky and for what is farther than `far` metres.
 */
export function hitLand(at, from, to, far) {
    const length = Math.hypot(...to), way = to.map((n) => n / length);
    const over = (s) => from[2] + way[2] * s - at(from[0] + way[0] * s, from[1] + way[1] * s);
    let before = 0;
    for (let s = 0; s <= far; s += Math.max(2, s * 0.02)) {
        if (over(s) > 0) { before = s; continue; }
        let after = s;
        for (let i = 0; i < 12; i++) { const middle = (before + after) / 2; if (over(middle) > 0) before = middle; else after = middle; }
        return [from[0] + way[0] * after, from[1] + way[1] * after];
    }
    return null;
}
