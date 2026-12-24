// The heights of the land on the 3D map: a net of triangles, NET_M wide, over the measured heights. All that stands or
// lies on the land asks this net: the shaders (view/solid/materials.js, the same sum in GLSL) and the page with at().
// So nothing is built again when heights arrive late. In metres of the frame; 0 is the height of the anchor. Pure.

import { hillshade } from './hillshade.js';

export const HEIGHT_ZOOM = 12, HEIGHT_PX = 512;
/** The net: how wide its meshes are, and how many nodes it has on each side. It lies around the child and moves on with it. */
export const NET_M = 45, NET_SIDE = 128;
/** The picture of the light on the hills covers the net, with so many points on each side: about as many as were measured. */
export const SHADE_SIDE = 448;
/**
 * Hills are built steeper than they are, or nobody would see them: so that the banks and slopes within LOOK_M that are steep for this
 * land (only one place in twenty is steeper) rise as much as SEEN. At most MOST times as high, and mountains as they are. The same everywhere in a frame.
 */
const SEEN = 0.55, MOST = 3.6, LOOK_M = 1500, STEEP_SHARE = 0.95, FLATTEST = 0.06;
/** A hill is what lies above a ring this wide around it. */
const RING_M = 300;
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
    let base = null, gain = 1, typical = FLATTEST, middle = null, last = null;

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

    /** What is steep for the land around the anchor. Asked of its own tile alone, or it would hang on which tiles came first. */
    function steepHere({ x: col, y: row }) {
        const edge = NET_M + 2 / perMetre, left = corner.left + col * corner.size, top = corner.top - row * corner.size, slopes = [];
        for (let x = Math.max(-LOOK_M, left + edge); x <= Math.min(LOOK_M, left + corner.size - edge); x += NET_M) {
            for (let y = Math.max(-LOOK_M, top - corner.size + edge); y <= Math.min(LOOK_M, top - edge); y += NET_M) slopes.push(Math.hypot(measured(x + NET_M, y) - measured(x - NET_M, y), measured(x, y + NET_M) - measured(x, y - NET_M)) / (2 * NET_M));
        }
        return Math.max(FLATTEST, slopes.sort((a, b) => a - b)[Math.floor(slopes.length * STEEP_SHARE)] ?? FLATTEST);
    }
    /** The light on the land under the net, whose lower left node is this one. */
    function shadeOf(col, row) {
        const step = (NET_M * NET_SIDE) / SHADE_SIDE, fine = new Float32Array(SHADE_SIDE ** 2);
        for (let j = 0; j < SHADE_SIDE; j++) for (let i = 0; i < SHADE_SIDE; i++) fine[j * SHADE_SIDE + i] = measured(col * NET_M + (i + 0.5) * step, row * NET_M + (j + 0.5) * step);
        return hillshade(fine, SHADE_SIDE, step, typical, gain);
    }

    return {
        /** So many times as high as they are the hills of the net stand. */
        gain: () => gain,
        add({ x, y }, heights) {
            tiles.set(`${x}/${y}`, { x, y, heights });
            middle = null;
            // only the tile with the anchor knows what 0 is
            const at = [-corner.left / corner.size, corner.top / corner.size].map(Math.floor);
            if (x === at[0] && y === at[1] && base === null) { base = measured(0, 0); typical = steepHere({ x, y }); gain = Math.max(1, Math.min(MOST, SEEN / typical)); }
        },
        drop({ x, y }) { tiles.delete(`${x}/${y}`); last = null; },
        /** Metres above the sea at a place; null until the tile with the anchor is there. */
        over: (x, y) => (base === null ? null : measured(x, y)),
        /** The net around a place { col, row: its lower left node, heights: row after row to the north, shade: hillshade() }; null when there is nothing new to say. */
        around(x, y) {
            if (base === null || !tiles.size || (middle && Math.hypot(x - middle[0], y - middle[1]) < MOVE_ON_M)) return null;
            middle = [x, y];
            const col = Math.round(x / NET_M) - NET_SIDE / 2, row = Math.round(y / NET_M) - NET_SIDE / 2, heights = new Float32Array(NET_SIDE ** 2);
            for (let j = 0; j < NET_SIDE; j++) for (let i = 0; i < NET_SIDE; i++) heights[j * NET_SIDE + i] = (measured((col + i) * NET_M, (row + j) * NET_M) - base) * gain;
            return { col, row, heights, shade: shadeOf(col, row) };
        }
    };
}

/** The land as the page knows it. share: 0 while it is still flat, 1 when it has risen. -> { take(net), clear(), at(x, y), range(x, y, side), share } */
export function createRelief() {
    let net = null;
    const along = (n, first) => Math.max(0, Math.min(NET_SIDE - 1, n / NET_M - first));
    /** Every mesh of the net is two triangles, parted from its lower left to its upper right. */
    function height(x, y) {
        if (!net) return 0;
        const px = Math.max(0, Math.min(NET_SIDE - 1.001, x / NET_M - net.col)), py = Math.max(0, Math.min(NET_SIDE - 1.001, y / NET_M - net.row));
        const i = Math.floor(px), j = Math.floor(py), fx = px - i, fy = py - j, here = j * NET_SIDE + i, { heights } = net;
        const low = heights[here], high = heights[here + NET_SIDE + 1], side = heights[fx >= fy ? here + 1 : here + NET_SIDE];
        return fx >= fy ? low + (side - low) * fx + (high - side) * fy : low + (high - side) * fx + (side - low) * fy;
    }
    return {
        share: 1,
        take(next) { net = next; },
        clear() { net = null; },
        /** The height of the land at a place. */
        at(x, y) { return this.share * height(x, y); },
        /** So many metres a place lies above the land around it, also while the land is still rising; 0 until it is known. */
        rise(x, y) {
            let around = 0;
            for (let i = 0; i < 8; i++) around += height(x + RING_M * Math.cos((i * Math.PI) / 4), y + RING_M * Math.sin((i * Math.PI) / 4)) / 8;
            return height(x, y) - around;
        },
        /** The lowest and the highest place of a square and of the meshes it touches: [low, high]. */
        range(x, y, side) {
            if (!net) return [0, 0];
            let low = Infinity, high = -Infinity;
            const from = Math.floor(along(x, net.col)), to = Math.ceil(along(x + side, net.col)), last = Math.ceil(along(y + side, net.row));
            for (let j = Math.floor(along(y, net.row)); j <= last; j++) for (let i = from; i <= to; i++) { const at = net.heights[j * NET_SIDE + i]; if (at < low) low = at; if (at > high) high = at; }
            return [low * this.share, high * this.share];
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
