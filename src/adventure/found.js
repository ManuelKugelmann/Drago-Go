// A piece of the map with its ember light is found, as numbers, pure: how the sheet is torn, and what happens after so many seconds. Funkel hops on
// the shrine, brings the piece to the others, and hops for joy on the upper corner of the map. An outing has no piece: there it only hops.
import { EMBER_MAP } from '../data/emberMap.js';

const OPENS = 0.45; // seconds until the pieces found before are there
const SETS_OUT = 0.35, WAY = 1.05; // when Funkel leaves the shrine with the piece, and how long it takes
const UP = 0.45; // from the piece up to the corner of the map
const LIGHTS = SETS_OUT + WAY; // the piece lies in its place
const HOPS = 0.9; // of joy, two of them
/** After so many seconds nothing moves any more. */
export const FOUND = LIGHTS + UP + HOPS;

const eased = (t) => t * t * (3 - 2 * t);
const share = (seconds, long) => Math.min(1, Math.max(0, seconds / long));
const sways = (t) => Math.sin(eased(t) * 2 * Math.PI) * 0.5; // a flame does not spin: it leans to one side, to the other, and stands again
const hops = (t, count) => Math.abs(Math.sin(t * count * Math.PI)) * (t < 1 ? 1 : 0);

/**
 * -> { sheet: how far the map has opened, way: how far the piece has come to its place, lit: how far the light round its ember has run,
 *      seat: how far Funkel has come from the piece up to the corner, hop: how high it hops (0..1), turn: radians it leans to one side and the other }, all but the turn 0..1
 */
export function foundAt(seconds) {
    const joy = share(seconds - LIGHTS - UP, HOPS);
    return {
        sheet: eased(share(seconds, OPENS)),
        way: eased(share(seconds - SETS_OUT, WAY)),
        lit: share(seconds - LIGHTS, UP + HOPS),
        seat: eased(share(seconds - LIGHTS, UP)),
        hop: Math.max(hops(share(seconds, SETS_OUT), 1), hops(joy, 2)),
        turn: sways(joy),
    };
}

/** An outing's end, on the shrine: { hop, turn }. */
export function joyAt(seconds) {
    const joy = share(seconds, HOPS + UP);
    return { hop: hops(joy, 3), turn: sways(joy) };
}

/** A way in a bow from one point to another: { x, y } after a share of it. high: px the bow rises. */
export function bow(from, to, way, high) {
    return { x: from.x + (to.x - from.x) * way, y: from.y + (to.y - from.y) * way - Math.sin(way * Math.PI) * high };
}

const STEP = 0.014; // of the sheet's height: between two points of a tear
const STRAYS = [[9, 0.017], [3.3, 0.008], [1, 0.0035]]; // how a tear strays: a new turn after so many points, so far at most
const hash = (text) => { let h = 2166136261; for (const sign of text) h = Math.imul(h ^ sign.charCodeAt(0), 16777619); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };

// A line that wanders between -1 and 1, without a beat: a new height at every whole number.
function wander(at, key) {
    const n = Math.floor(at), height = (k) => hash(`${key}${k}`) * 2 - 1;
    return height(n) + (height(n + 1) - height(n)) * eased(at - n);
}

// The tear between two corners, without the second one. It is the same from both sides.
function tear(from, to) {
    if (from > to) return [EMBER_MAP.corners[from], ...tear(to, from).slice(1).reverse()];
    const [a, b] = [EMBER_MAP.corners[from], EMBER_MAP.corners[to]], right = (b[0] - a[0]) * EMBER_MAP.shape, down = b[1] - a[1], long = Math.hypot(right, down), steps = Math.max(2, Math.round(long / STEP));
    return Array.from({ length: steps }, (_, n) => {
        const t = n / steps, stray = STRAYS.reduce((sum, [every, far]) => sum + far * wander(n / every, `${from}${to}${every}`), 0) * Math.min(1, n / 6, (steps - n) / 6);
        return [a[0] + (b[0] - a[0]) * t - (down / long) * stray / EMBER_MAP.shape, a[1] + (b[1] - a[1]) * t + (right / long) * stray];
    });
}

const outlines = new Map();
/** The torn edge of a place's piece: [[x, y]] in shares of the sheet. */
export function outlineOf(id) {
    if (!outlines.has(id)) {
        const { round } = EMBER_MAP.pieces[id];
        outlines.set(id, round.flatMap((corner, n) => tear(corner, round[(n + 1) % round.length])));
    }
    return outlines.get(id);
}
