// The land of the hollow world: eight valleys under the earth, joined by ways through the rock, and walls that rise all around as far as one sees. What is in the valleys stands in
// lake-valley.mjs and valleys.mjs; here it becomes the things of a map, and the heights of the land. In metres from its middle. Pure.
import { HOLLOW } from '../../../src/data/hollowWorld.js';
import { FOUND_IN } from '../../../src/data/finds.js';
import { FIND_CLASS } from '../../../src/map/finds.js';
import { outsideOfLand } from '../../../src/map/valleys.js';
import { along, atLeastFrom, awayFromLine, between, box, chance, crossings, hills, lengthOf, outlineOf, outside, stretch } from './shapes.mjs';
import { HOLLOW_START, LAKE_VALLEY } from './lake-valley.mjs';
import { PASSES, VALLEYS } from './valleys.mjs';

const EMPTY = { floor: 'grass', lakes: [], rivers: [], brooks: [], covers: [], gardens: [], woods: [], paved: [], villages: [], temples: [], hills: [], dunes: [], drifts: [] };
const ALL = [{ ...HOLLOW.valleys[0], ...EMPTY, ...LAKE_VALLEY }, ...VALLEYS.map((one) => ({ ...EMPTY, ...one }))];

export const HOLLOW_WAYS = [...ALL.flatMap(({ ways }) => ways), ...PASSES];
const LAKES = ALL.flatMap(({ lakes }) => lakes), RIVERS = ALL.flatMap(({ rivers }) => rivers), BROOKS = ALL.flatMap(({ brooks }) => brooks), TEMPLES = ALL.flatMap(({ temples }) => temples), WOODS = ALL.flatMap(({ woods }) => woods);
const inLake = (one, x, y) => Math.max(outside(one, x, y), ...(one.isles ?? []).map((isle) => -outside(isle, x, y)));
/** Paved: the village square and the ground around every temple. */
const PAVED = [...ALL.flatMap(({ paved }) => paved), ...TEMPLES.map(({ x, y, long }, i) => ({ x, y, r: long * 1.05, rough: 0.18, seed: 60 + i }))];

/** So near is the nearest of these lines, or `most` when none is nearer. */
const nearLine = (x, y, lines, most) => { let near = most; for (const line of lines) if (atLeastFrom(x, y, line) < near) near = Math.min(near, awayFromLine(x, y, line)); return near; };
const WAY_LINES = HOLLOW_WAYS.map(({ line }) => line), nearWay = (x, y) => nearLine(x, y, WAY_LINES, 200);
const nearWater = (x, y) => Math.min(...LAKES.map((one) => inLake(one, x, y)), nearLine(x, y, [...RIVERS, ...BROOKS], 200));

/** What stands beside a way, on both sides of it: houses of a village. from, to: metres along every line, below 0 from its end */
function village({ lines, every, from, to, seed }) {
    const houses = [];
    lines.forEach((line, n) => {
        const end = to[n] > 0 ? to[n] : lengthOf(line) + to[n], begin = from[n] >= 0 ? from[n] : lengthOf(line) + from[n];
        for (const side of [1, -1]) for (const [i, { x, y, turn }] of along(stretch(line, begin, end), every, 6 + side * 3).entries()) {
            const roll = (k) => chance(seed, n, i, side, k);
            if (roll(1) < 0.14) continue; // a garden
            const long = 9 + 5 * roll(2), deep = 7.5 + 2.5 * roll(3), off = side * (7.5 + deep / 2 + 3 * roll(4)), at = [x - Math.sin(turn) * off + 3 * (roll(5) - 0.5) * Math.cos(turn), y + Math.cos(turn) * off];
            const gable = roll(6) < 0.35, ring = box(...at, gable ? deep : long, gable ? long : deep, turn + 0.16 * (roll(7) - 0.5));
            if (houses.some((other) => Math.hypot(other.at[0] - at[0], other.at[1] - at[1]) < 14.5)) continue;
            if (PAVED.some((one) => outside(one, ...at) < deep / 2 + 3.5) || nearWater(...at) < 11 || nearWay(...at) < deep / 2 + 4.6) continue;
            houses.push({ at, ring, height: roll(8) < 0.3 ? 8.4 : 5.6 });
        }
    });
    return houses;
}
export const HOLLOW_HOUSES = ALL.flatMap(({ villages }) => villages.flatMap(village));

/** Where berries grow and where dragons like to meet: beside the ways, well apart. */
function spots() {
    const found = [];
    for (const [n, line] of WAY_LINES.entries()) for (const [i, { x, y, turn }] of along(line, 60, 40).entries()) {
        const side = chance(n, i, 3) < 0.5 ? 1 : -1, off = side * (7 + 5 * chance(n, i, 4)), at = [x - Math.sin(turn) * off, y + Math.cos(turn) * off];
        if (found.some((one) => Math.hypot(one.at[0] - at[0], one.at[1] - at[1]) < 175) || HOLLOW_HOUSES.some((house) => Math.hypot(house.at[0] - at[0], house.at[1] - at[1]) < 12) || nearWay(...at) < 5 || nearWater(...at) < 12) continue;
        found.push({ at, meets: found.length % 5 === 2 });
    }
    return found;
}

/** Where stone, crystal, wood and grass are found (src/data/finds.js): farther off the ways than the berries, and well apart from them. */
function finds() {
    const berries = spots(), found = [];
    for (const [n, line] of WAY_LINES.entries()) for (const [i, { x, y, turn }] of along(line, 45, 30).entries()) for (const side of chance(n, i, 13) < 0.5 ? [1, -1] : [-1, 1]) {
        const off = side * (20 + 14 * chance(n, i, side + 14)), at = [x - Math.sin(turn) * off, y + Math.cos(turn) * off], valley = HOLLOW.valleys.find((one) => outside(one, ...at) < -70);
        if (!valley || found.some((one) => Math.hypot(one.at[0] - at[0], one.at[1] - at[1]) < 270) || berries.some((one) => Math.hypot(one.at[0] - at[0], one.at[1] - at[1]) < 60)) continue;
        const near = (one, room) => Math.hypot(one.x - at[0], one.y - at[1]) < room;
        if (HOLLOW_HOUSES.some(({ at: [a, b] }) => near({ x: a, y: b }, 34)) || [...TEMPLES, ...ALL.flatMap(({ castle }) => castle ?? [])].some((one) => near(one, 70)) || nearWay(...at) < 14 || nearWater(...at) < 14) continue;
        const kinds = FOUND_IN[valley.id], nth = found.filter((one) => one.valley === valley).length;
        found.push({ at, valley, material: kinds[nth % kinds.length] });
    }
    return found;
}

/** What there is at such a place: a library and a market in a village, a place to rest at a lake, else something to look at, or a garden. */
const kindOf = ([x, y], i) => (HOLLOW_HOUSES.some(({ at }) => Math.hypot(at[0] - x, at[1] - y) < 90) ? ['library', 'marketplace'][i % 2] : LAKES.some((one) => outside(one, x, y) < 90) ? ['picnic_site', 'attraction'][i % 2] : ['attraction', 'garden', 'campsite'][i % 3]);

/** A way that crosses water goes over it by a bridge: { line, bridge } */
function bridged(line) {
    const long = lengthOf(line), over = [...RIVERS.map((river) => [river, 13]), ...BROOKS.map((brook) => [brook, 6])].flatMap(([water, half]) => crossings(line, water).map(({ at }) => [at - half, at + half]));
    let wet = null;
    for (let at = 0; at <= long; at += 2) {
        const [[x, y]] = stretch(line, Math.min(at, long - 1), long), is = LAKES.some((one) => outside(one, x, y) < 4 && (one.isles ?? []).every((isle) => outside(isle, x, y) > -4));
        if (is) wet = [wet?.[0] ?? at, at]; else if (wet) { over.push(wet); wet = null; }
    }
    const parts = [];
    let from = 0;
    for (const [a, b] of over.map(([a, b]) => [Math.max(0, a), Math.min(long, b)]).sort((p, q) => p[0] - q[0])) {
        if (a > from + 1) parts.push({ line: stretch(line, from, a), bridge: false });
        if (b > from) parts.push({ line: stretch(line, Math.max(a, from), b), bridge: true });
        from = Math.max(from, b);
    }
    if (from < long - 1) parts.push({ line: stretch(line, from, long), bridge: false });
    return parts;
}

const cover = (kind, one, corners, more) => ({ layer: 'landcover', kind: 'area', parts: [outlineOf(one, corners, more), ...(one.holes ?? []).map((hole) => outlineOf(hole))], props: { class: kind } });
const lake = (one) => ({ layer: 'water', kind: 'area', parts: [outlineOf(one), ...(one.isles ?? []).map((isle) => outlineOf(isle))], props: { class: 'lake' } });
const stream = (line, kind) => ({ layer: 'waterway', kind: 'line', parts: [line], props: { class: kind } });
const spot = (x, y, props) => ({ layer: 'poi', kind: 'point', parts: [[x, y]], props: { rank: 1, ...props } });
const house = (ring, height, ...yards) => ({ layer: 'building', kind: 'area', parts: [ring, ...yards], props: { render_height: height, render_min_height: 0 } });
const FAR = 5400, SQUARE = [[-FAR, -FAR], [FAR, -FAR], [FAR, FAR], [-FAR, FAR]];

/** Everything that stands and lies there, from the bottom up: [{ layer, kind, parts, props }] (tile.mjs) */
export function hollowThings() {
    const ways = HOLLOW_WAYS.flatMap(({ kind, name, line }) => bridged(line).map((part) => ({ kind, name, ...part }))), covers = ALL.flatMap((one) => one.covers);
    return [
        { layer: 'landcover', kind: 'area', parts: [SQUARE], props: { class: 'rock' } },
        ...ALL.map((one) => cover(one.floor, one, 320, 18)),
        ...covers.map(([kind, one]) => cover(kind, one)),
        ...ALL.flatMap((one) => one.gardens).map((one) => ({ layer: 'park', kind: 'area', parts: [outlineOf(one)], props: { class: 'park' } })),
        ...WOODS.map((one) => cover('wood', one)),
        ...LAKES.map(lake), ...RIVERS.map((line) => stream(line, 'river')), ...BROOKS.map((line) => stream(line, 'stream')),
        ...PAVED.map((one) => ({ layer: 'transportation', kind: 'area', parts: [outlineOf(one)], props: { class: 'path', subclass: 'pedestrian' } })),
        ...ways.map(({ kind, line, bridge }) => ({ layer: 'transportation', kind: 'line', parts: [line], props: { class: kind, brunnel: bridge ? 'bridge' : null } })),
        ...ways.filter(({ name, bridge }) => name && !bridge).map(({ kind, name, line }) => ({ layer: 'transportation_name', kind: 'line', parts: [line], props: { class: kind, name } })),
        ...HOLLOW_HOUSES.map(({ ring, height }) => house(ring, height)),
        ...TEMPLES.map(({ x, y, turn, long: size }) => house(box(x, y, size, size * 0.45, turn), 11)),
        // the castle, a large house with a yard: too high for a gable, so it gets battlements (three/houses.js)
        ...ALL.filter(({ castle }) => castle).flatMap(({ castle: { x, y, turn } }) => [house(box(x, y, 46, 40, turn), 30, box(x, y, 22, 17, turn)), spot(x, y, { class: 'castle', subclass: 'castle' })]),
        ...TEMPLES.map(({ x, y }) => spot(x, y, { class: 'place_of_worship', subclass: 'christian' })),
        ...spots().map(({ at, meets }, i) => { const is = meets ? 'playground' : kindOf(at, i); return spot(...at, { class: is, subclass: is }); }),
        ...finds().map(({ at, material }) => spot(...at, { class: FIND_CLASS, subclass: material })),
    ];
}

/** The floor of a valley lies so high; between two of them it goes over from the one to the other. */
function floorAt(x, y) {
    let sum = 0, all = 0;
    for (const { x: mx, y: my, r, base } of ALL) { const near = 1 / (40 + Math.max(0, Math.hypot(x - mx, y - my) - r + 40)) ** 2; sum += base * near; all += near; }
    return sum / all;
}
const HILLS = ALL.flatMap((one) => one.hills), DUNES = ALL.flatMap((one) => one.dunes), DRIFTS = ALL.flatMap((one) => one.drifts), WET = [...RIVERS];

/** How high the land lies, metres. */
export function hollowHeight(x, y) {
    // the walls: steep at once, then leaning back, with ledges and ribs
    const past = outsideOfLand(x, y), ribs = past < 0 ? 0 : 1 + 0.35 * hills(x, y, 520, 7) + 0.16 * hills(x, y, 170, 8), rise = past < 0 ? 0 : (350 * (1 - Math.exp(-past / 480)) + 0.12 * Math.max(0, past - 400)) * ribs * between(0, 160, past);
    if (past > 700) return floorAt(x, y) + 12 * hills(x, y, 620, 1) + 5 + rise;
    // wide, calm swells; small knolls only here and there (all over the land they are seen from the side as one dark stripe behind the other)
    const wet = nearStillWater(x, y), wild = 12 * hills(x, y, 620, 1) + 5 * hills(x, y, 150, 2) * between(0.05, 0.5, hills(x, y, 700, 15)) + 5;
    let own = wild;
    for (const { x: hx, y: hy, r, flat = 40, high } of HILLS) own += high * between(r, flat, Math.hypot(x - hx, y - hy));
    for (const one of DUNES) if (Math.hypot(x - one.x, y - one.y) < one.r * 1.5 + 80) own += between(60, -120, outside(one, x, y)) * 6 * (0.5 + 0.5 * Math.sin((x + 0.5 * y) / 34 + 2 * hills(x, y, 160, 5)));
    for (const one of DRIFTS) if (Math.hypot(x - one.x, y - one.y) < one.r * 1.5 + 80) own += between(60, -200, outside(one, x, y)) * 16;
    return floorAt(x, y) + own * between(6, 95, wet) + 1.5 * between(0, 30, wet) + rise;
}
/** So far from still water and rivers, metres: there the land is flat. */
function nearStillWater(x, y) {
    let near = 200;
    for (const one of LAKES) if (one.line ? atLeastFrom(x, y, one.line) < 280 : Math.hypot(x - one.x, y - one.y) < one.r * 1.5 + 200) near = Math.min(near, Math.max(0, outside(one, x, y)));
    return Math.min(near, Math.max(0, nearLine(x, y, WET, near + 9) - 9));
}
/** What one sees of the ground at a point from far away: the lakes, the woods, the ground of the valley; null: bare rock. */
export function groundAt(x, y) {
    if (LAKES.some((one) => inLake(one, x, y) < 0)) return 'water';
    if (WOODS.some((one) => outside(one, x, y) < 0 && (one.holes ?? []).every((hole) => outside(hole, x, y) > 0))) return 'wood';
    const lies = ALL.flatMap(({ covers }) => covers).findLast(([, one]) => outside(one, x, y) < 0);
    return lies?.[0] ?? (outsideOfLand(x, y) > 20 ? null : ALL.find((one) => outside(one, x, y) < 40)?.floor ?? null);
}

/** Far behind the rim: walls that lean towards each other high above. */
const LEANS = 8200;
export const farHeight = (x, y) => { const far = Math.hypot(x, y); return far < LEANS ? hollowHeight(x, y) : 2600 + 900 * hills(x, y, 4200, 12) + 500 * hills(x, y, 1500, 13) + far * 0.05; };

export { HOLLOW_START };
