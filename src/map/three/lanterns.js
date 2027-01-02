// The lanterns of the 3D map: along the streets where people live, on paved squares, before and behind bridges and at paths between the houses. They stand at the edge of the way, never on it, in a
// house or in the water, always at the same places; and how brightly they shine, by the hour and the weather. Pure.
import { hash } from '../spawn.js';
import { comesWithin, inPolygon } from '../tiles/ask.js';
import { signedArea } from './rings.js';
import { STREAM_M, WAY_M } from './scale.js';

/** So far around the child lanterns shine, so many at the most; as far as the second number their posts are to be seen. Where the child is this far from the last place the list is made anew. */
export const LANTERNS_M = 500, POSTS_M = 280, MOST_LANTERNS = 240, LANTERNS_AGAIN_M = 45;
/** In the hollow world houses are far apart, so there lanterns stand so many times as far from them. */
export const LONELY = 4;
/** From lantern to lantern along a way, metres, by its class: large streets first, their lanterns stay where there is no room for all. Other ways have none. house: only with one so near. */
const STREET = { every: 36, house: 32 }, PATH = { every: 44, house: 15 };
const ALONG = { primary: STREET, secondary: STREET, tertiary: STREET, minor: STREET, path: PATH, track: PATH }, RANK = ['bridge', 'square', ...Object.keys(ALONG)];
const rankOf = ({ kind, class: type, props }) => RANK.indexOf(kind === 'area' ? 'square' : props?.brunnel === 'bridge' ? 'bridge' : type);
/** Any two stand at least so far apart; a stretch of way that is shorter has none of its own. */
export const APART_M = 24;
const SHORTEST_M = 16;
/** From the edge of a way, as it is drawn, to the post; from a wall; from the edge of a square; around a square one for so many metres of its outline, on none that is smaller. */
const KERB_M = 1.1, WALL_M = 1.2, INSIDE_M = 1.8, ROUND_M = 30, LEAST_M2 = 160;
/** Where the post finds no room it is tried so many metres further along. */
const ASIDE = [0, 5, -5, 10, -10];

const isTunnel = ({ props }) => props?.brunnel === 'tunnel';
const lengthOf = (line) => line.reduce((sum, [x, y], i) => sum + (i ? Math.hypot(x - line[i - 1][0], y - line[i - 1][1]) : 0), 0);
/** The point after so many metres of a line and the direction there: [x, y, dx, dy]. */
function pointAt(line, metres) {
    for (let i = 1, left = metres; i < line.length; i++) {
        const [ax, ay] = line[i - 1], dx = line[i][0] - ax, dy = line[i][1] - ay, long = Math.hypot(dx, dy);
        if (long > 0 && (left <= long || i === line.length - 1)) return [ax + (dx / long) * left, ay + (dy / long) * left, dx / long, dy / long];
        left -= long;
    }
    return null;
}
/** Whether a place lies in an area or nearer to its edge than so many metres. */
const atArea = (x, y, rings, metres) => rings.some((ring) => comesWithin(x, y, ring, metres, true)) || inPolygon(x, y, rings);

/** No way is so wide that its edge is farther away than this. */
const BESIDE_M = 9;
/** Whether a post may stand there. there: the things around the place */
function mayStand(there, x, y) {
    for (const thing of there) {
        const { layer, kind, class: type, parts } = thing;
        if (isTunnel(thing)) continue;
        if (kind === 'line' && layer === 'transportation' && WAY_M[type] && parts.some((line) => comesWithin(x, y, line, WAY_M[type] / 2 + KERB_M - 0.05))) return false;
        if (kind === 'line' && layer === 'waterway' && parts.some((line) => comesWithin(x, y, line, (STREAM_M[type] ?? 2) / 2 + KERB_M))) return false;
        if (kind === 'area' && (layer === 'water' || layer === 'building') && parts.some((rings) => atArea(x, y, rings, WALL_M))) return false;
    }
    return true;
}
const isHouse = ({ kind, class: type, parts }, x, y, most) => type !== 'thing' && kind === 'area' && parts.some((rings) => atArea(x, y, rings, most));

/**
 * things: of one map piece (tiles/decode.js), around(layer, x, y, gap): those of a layer (null: of all) that may come so near to a place, edges: [x0, y0, x1, y1] of the piece.
 * lonely: so many times as far from the houses there are still some.
 * -> [{ x, y, turn: the direction from the post to its way, as an angle }]
 */
export function lanternsOf(things, around, [x0, y0, x1, y1], lonely = 1) {
    const crowd = createCrowd();
    const stand = (x, y, dx, dy, house) => {
        if (!crowd.free(x, y)) return false;
        // most ways lead through fields: first whether there is a house at all
        if (!around('building', x, y, house * lonely).some((one) => isHouse(one, x, y, house * lonely)) || !mayStand(around(null, x, y, BESIDE_M), x, y)) return false;
        crowd.add({ x, y, turn: Math.atan2(dy, dx) });
        return true;
    };
    /** Beside a way: on this side of it, or else on the other one. */
    const beside = (line, metres, side, off, house) => {
        const [x, y, dx, dy] = pointAt(line, metres);
        return [side, -side].some((s) => stand(x - dy * off * s, y + dx * off * s, dy * s, -dx * s, house));
    };
    const ways = things.filter((one) => one.layer === 'transportation' && !isTunnel(one) && rankOf(one) >= 0).sort((a, b) => rankOf(a) - rankOf(b));
    for (const { kind, class: type, parts, props } of ways) {
        if (kind === 'line' && ALONG[type]) {
            const { every, house } = ALONG[type], off = WAY_M[type] / 2 + KERB_M;
            for (const line of parts) {
                const long = lengthOf(line);
                if (props?.brunnel === 'bridge') {
                    // on the bridge itself there is the parapet: one stands before it, one behind it on the other side
                    if (long >= 8) for (const [end, side] of [[0, 1], [long, -1]]) { const [x, y, dx, dy] = pointAt(line, end), out = end ? 2.5 : -2.5; for (const s of [side, -side]) if (stand(x + dx * out - dy * off * s, y + dy * out + dx * off * s, dy * s, -dx * s, 60)) break; }
                    continue;
                }
                if (long < SHORTEST_M) continue;
                const count = Math.max(1, Math.round(long / every)), step = long / count;
                for (let i = 0; i < count; i++) for (const aside of ASIDE) {
                    const at = step * (i + 0.5) + aside;
                    if (at > 0 && at < long && Math.abs(aside) < step / 2 && beside(line, at, i % 2 ? -1 : 1, off, house)) break;
                }
            }
        } else if (kind === 'area' && type === 'path' && props?.subclass !== 'platform') {
            for (const rings of parts) {
                const ring = rings[0], round = [...ring, ring[0]], long = lengthOf(round), area = signedArea(ring), side = Math.sign(area);
                if (Math.abs(area) < LEAST_M2) continue;
                const count = Math.max(2, Math.round(long / ROUND_M));
                for (let i = 0; i < count; i++) for (const aside of ASIDE) {
                    const [ex, ey, dx, dy] = pointAt(round, Math.min(long, Math.max(0, (long / count) * (i + 0.5) + aside))), x = ex - dy * INSIDE_M * side, y = ey + dx * INSIDE_M * side;
                    if (inPolygon(x, y, rings) && stand(x, y, -dy * side, dx * side, 40)) break;
                }
            }
        }
    }
    // what stands beyond the edge belongs to the next piece
    return crowd.all.filter(({ x, y }) => x >= x0 && y >= y0 && x < x1 && y < y1);
}
/** Those that stand already; none comes too near to another. */
function createCrowd() {
    const all = [], squares = new Map(), square = (n) => Math.floor(n / APART_M), name = (col, row) => col * 100_000 + row;
    return {
        all,
        free(x, y) {
            for (let c = square(x) - 1; c <= square(x) + 1; c++) for (let r = square(y) - 1; r <= square(y) + 1; r++) if (squares.get(name(c, r))?.some((one) => Math.hypot(one.x - x, one.y - y) < APART_M)) return false;
            return true;
        },
        add(one) {
            const key = name(square(one.x), square(one.y));
            if (!squares.has(key)) squares.set(key, []);
            squares.get(key).push(one);
            all.push(one);
        }
    };
}

/** A number 0..1 that belongs to the place of a lantern. */
const own = ({ x, y }) => hash(Math.round(x * 10), Math.round(y * 10), 131) / 2 ** 32;

/**
 * The lanterns around the child, the nearest first: a slow phone shows only the first ones. all: those of several pieces, which know nothing of each other; of two that stand too close it is
 * always the same one that stays, wherever the child is. -> x, y, turn, 0..1 its own, …
 */
export function lanternsAround(all, x, y) {
    const crowd = createCrowd(), found = all.map((one) => ({ ...one, own: own(one), away: Math.hypot(one.x - x, one.y - y) })).filter(({ away }) => away <= LANTERNS_M);
    for (const one of found.sort((a, b) => a.own - b.own)) if (crowd.free(one.x, one.y)) crowd.add(one);
    return Float32Array.from(crowd.all.sort((a, b) => a.away - b.away).slice(0, MOST_LANTERNS).flatMap((one) => [one.x, one.y, one.turn, one.own]));
}

/** 0 up to from, 1 beyond to, softly in between. */
function soft(from, to, value) {
    const share = Math.min(1, Math.max(0, (value - from) / (to - from)));
    return share * share * (3 - 2 * share);
}

/**
 * How the lanterns shine. lamps: 0..1 by the hour (daylight.js), weather: fog, rain, snow, each 0..1 (map/weather.js). By day they are dark; in thick weather somebody lights them.
 * -> { head: the glass, halo: the light around it, reach: how large that is, cone: the light that falls through the air, pool: the light on the ground }, 0..1, reach in metres
 */
export function glowOf(lamps, { fog, rain, snow }) {
    const air = Math.min(1, fog + 0.4 * rain + 0.4 * snow), lit = Math.max(lamps, 0.6 * soft(0.25, 0.7, air)), dark = 0.35 + 0.65 * lamps;
    return {
        head: soft(0, 0.5, lit),
        halo: lit * dark * (0.7 + 0.3 * air),
        reach: 5.5 + 7 * air,
        cone: lit * dark * (0.42 + 0.46 * air),
        pool: lit * dark * (0.8 - 0.3 * air)
    };
}
