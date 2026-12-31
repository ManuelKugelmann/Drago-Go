// Grass and roots do not end where their lump does: strands that grow out of the outline of the lump, exactly as it is drawn, and always the same ones. Pure.
import { chance } from './ground.js';

// px: apart: from strand to strand; long, wide: length, and half the width where it begins; sunk: so far inside the outline it begins.
// Shares: lift, lean: how much it rises (less than nought: hangs), and turns to a side; droop: how much its end bends down, curl: its middle to a side; hangs: how long one is on the lower side.
const FRINGES = {
    grass: { apart: 4, long: [14, 34], wide: [1.3, 2.4], sunk: 9, lift: 1.1, lean: 0.7, droop: 0.18, curl: 0.12, hangs: 0.6 },
    roots: { apart: 13, long: [16, 58], wide: [0.7, 1.7], sunk: 5, lift: -1.1, lean: 0.7, droop: 0.12, curl: 0.28, hangs: 1 },
};
const between = ([least, most], share) => least + (most - least) * share;

/** One blade: root: where it grows, px; turn: which way, radians; reach: how far, half: half its width there; droop: how far its end sinks, share of its length. -> { tone, root, bend, tip } as below */
export function bladeOf(root, turn, reach, half, droop, tone) {
    const head = [Math.cos(turn), Math.sin(turn)], knee = root.map((part, i) => part + head[i] * reach * 0.6), both = (point, part) => [-1, 1].map((s) => [point[0] - head[1] * s * part, point[1] + head[0] * s * part]);
    return { tone, root: both(root, half), bend: both(knee, half * 0.8), tip: [root[0] + head[0] * reach, root[1] + head[1] * reach + reach * droop] };
}

/**
 * manner: 'grass' or 'roots'. corners: of a closed outline on the screen, px, clockwise; it is drawn rounded, through the middles of its edges. places: the same
 * corners in the land, cells: the strands belong to them, wherever the outline begins. seed: of the land.
 * -> [{ tone: 0..1, root: [[x, y], [x, y]], bend: [[x, y], [x, y]], tip: [x, y] }]: from the first point of the root over its bend to the tip, over the other bend back
 */
export function strandsRound(manner, corners, places, seed) {
    const { apart, long, wide, sunk, lift, lean, droop, curl, hangs } = FRINGES[manner], strands = [], many = corners.length, middle = ([ax, ay], [bx, by]) => [(ax + bx) / 2, (ay + by) / 2];
    corners.forEach(([x, y], n) => {
        const from = middle(corners[(n + many - 1) % many], corners[n]), to = middle(corners[n], corners[(n + 1) % many]), place = places[n].map((part) => Math.round(part * 64));
        const count = Math.max(1, Math.round((Math.hypot(x - from[0], y - from[1]) + Math.hypot(to[0] - x, to[1] - y)) / apart));
        for (let k = 0; k < count; k++) {
            const any = (salt) => chance(seed, salt * 97 + k, ...place), at = (k + any(1)) / count, back = 1 - at;
            const way = [back * (x - from[0]) + at * (to[0] - x), back * (y - from[1]) + at * (to[1] - y)], far = Math.hypot(...way) || 1, along = way.map((part) => part / far), out = [along[1], -along[0]];
            if (lift < 0 && out[1] < -0.4) continue; // what hangs does not begin on the upper side
            const under = Math.max(0, out[1]), turn = (any(2) * 2 - 1) * lean, rise = [out[0] + along[0] * turn, out[1] + along[1] * turn - lift * (1 - under)], steep = Math.hypot(...rise) || 1, head = rise.map((part) => part / steep);
            const reach = between(long, any(3) ** 1.6) * (1 - under * (1 - hangs)), half = between(wide, any(4)), side = [-head[1], head[0]], bow = (any(6) * 2 - 1) * curl * reach;
            const root = [0, 1].map((i) => back * back * from[i] + 2 * back * at * [x, y][i] + at * at * to[i] - out[i] * sunk), knee = root.map((part, i) => part + head[i] * reach * 0.55 + side[i] * bow);
            const across = (point, part) => [-1, 1].map((s) => [point[0] + side[0] * s * part, point[1] + side[1] * s * part]);
            strands.push({ tone: any(5), root: across(root, half), bend: across(knee, half * 0.8), tip: [root[0] + head[0] * reach, root[1] + head[1] * reach + reach * droop] });
        }
    });
    return strands;
}
