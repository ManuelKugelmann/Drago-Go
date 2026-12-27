// The land of the hollow world: a round valley under the earth with a lake in its middle, and walls that rise all around as far as one sees. North of the lake a castle on a
// hill, ice in the northwest, dunes in the northeast, reeds in the east, a deep forest in the west, a village by the gate in the south. In metres from its middle. Pure.
import { along, awayFromLine, between, blot, box, chance, crossings, hills, lengthOf, outside, rimOf, stretch, winding } from './shapes.mjs';

/** Where the walls begin. */
export const RIM = { x: 0, y: 0, r: 1500, rough: 0.1, seed: 11 };
const LAKE = { x: 40, y: 110, r: 330, rough: 0.34, seed: 23 }, ISLE = { x: 100, y: 170, r: 74, rough: 0.2, seed: 5 }, TARN = { x: -640, y: 900, r: 92, rough: 0.3, seed: 8 }, POND = { x: 860, y: -470, r: 70, rough: 0.4, seed: 9 };
const FOREST = { x: -900, y: 40, r: 440, rough: 0.35, seed: 31 }, ICE = { x: -620, y: 930, r: 400, rough: 0.3, seed: 37 }, SAND = { x: 820, y: 690, r: 420, rough: 0.3, seed: 41 }, REEDS = { x: 900, y: -40, r: 270, rough: 0.4, seed: 43 };
const CRAGS = { x: 90, y: 1130, r: 300, rough: 0.35, seed: 47 }, HILL = { x: 90, y: 960, r: 230, high: 46 };
const GROVES = [[-420, -520, 120], [420, -760, 130], [-300, 640, 110], [420, 420, 90], [560, -330, 100], [-760, -640, 170], [230, -420, 60], [-1090, 520, 170], [1130, 260, 90], [-130, -1180, 70], [640, -1030, 130]].map(([x, y, r], i) => ({ x, y, r, rough: 0.4, seed: 60 + i }));
const FIELDS = [[-250, -930, 95], [-420, -830, 90], [330, -950, 85], [-540, -1000, 80], [500, -560, 85]].map(([x, y, r], i) => ({ x, y, r, rough: 0.12, seed: 90 + i }));
const GARDENS = [[190, -640, 52], [-190, -620, 46]].map(([x, y, r], i) => ({ x, y, r, rough: 0.25, seed: 80 + i }));

const RIVERS = [
    winding([[-1500, 700], [-1240, 640], [-980, 560], [-720, 420], [-480, 330], [-210, 210]], { sway: 26, seed: 3 }),
    winding([[320, 60], [520, -10], [700, 60], [900, -30], [1120, -120], [1330, -90], [1560, -160]], { sway: 24, seed: 4 }),
];
const BROOKS = [winding([[-600, 860], [-560, 700], [-500, 520], [-470, 335]], { sway: 18, seed: 6 }), winding([[330, 1350], [330, 1080], [250, 800], [200, 560], [130, 400]], { sway: 22, seed: 7 }), winding([[860, -410], [820, -250], [760, 45]], { sway: 16, seed: 8 })];

const shore = (turn, more) => { const far = rimOf(LAKE, turn) + more; return [LAKE.x + Math.cos(turn) * far, LAKE.y + Math.sin(turn) * far]; };
const deg = Math.PI / 180, ROUND = [-90, -52, -18, 22, 60, 95, 128, 163, 200, 235].map((turn) => shore(turn * deg, 38));
const [S, SE, E, NE, , N, NW, W, SW, SSW] = ROUND;
const WIDE = [[0, -1080], [470, -1130], [860, -850], [1090, -380], [1150, 90], [1110, 560], [840, 960], [420, 1010], [90, 870], [-300, 1010], [-720, 1090], [-1060, 740], [-1230, 260], [-1180, -250], [-960, -720], [-520, -1130]];
const START = [0, -1114];

/** The ways: every one begins and ends on another one. kind: a class of the map */
const WAYS = [
    { kind: 'path', name: 'Seeweg', line: winding(ROUND, { closed: true, sway: 7, seed: 21 }) },
    { kind: 'track', name: 'Wandweg', line: winding(WIDE, { closed: true, sway: 26, seed: 22 }) },
    { kind: 'minor', name: 'Torgasse', line: winding([START, [0, -1080], [18, -980], [-14, -880], [10, -780], [4, -690], [30, -560], [SSW[0] * 0.3 + S[0] * 0.7, S[1] - 90], S], { sway: 8, seed: 23 }) },
    { kind: 'minor', name: 'Laternengasse', line: winding([[-250, -720], [-160, -790], [-80, -770], [10, -780], [110, -820], [210, -780], [270, -700]], { sway: 8, seed: 24 }) },
    { kind: 'path', line: winding([[-250, -720], [-380, -640], [-560, -560], [-760, -470], [-960, -480], WIDE[14]], { sway: 22, seed: 25 }) },
    { kind: 'path', line: winding([[270, -700], [420, -640], [620, -620], [760, -700], WIDE[2]], { sway: 20, seed: 26 }) },
    { kind: 'path', line: winding([[-250, -720], [-330, -480], [-300, -260], SW], { sway: 18, seed: 27 }) },
    { kind: 'path', line: winding([[270, -700], [330, -500], [380, -330], [400, -170], SE], { sway: 18, seed: 28 }) },
    { kind: 'path', name: 'Moospfad', line: winding([W, [-560, 90], [-760, 40], [-930, 60], [-1080, 180], WIDE[12]], { sway: 26, seed: 29 }) },
    { kind: 'path', line: winding([[-760, 40], [-820, -160], [-900, -330], WIDE[13]], { sway: 24, seed: 30 }) },
    { kind: 'path', name: 'Eissteig', line: winding([NW, [-330, 560], [-480, 720], [-478, 900], [-545, 1045], WIDE[10]], { sway: 20, seed: 31 }) },
    { kind: 'minor', name: 'Burgweg', line: winding([N, [20, 610], [70, 740], [20, 820], WIDE[8]], { sway: 14, seed: 32 }) },
    { kind: 'path', name: 'Sandpfad', line: winding([NE, [520, 390], [640, 560], [800, 640], [900, 800], WIDE[6]], { sway: 24, seed: 33 }) },
    { kind: 'path', line: winding([[800, 640], [960, 560], WIDE[5]], { sway: 16, seed: 34 }) },
    { kind: 'path', name: 'Schilfsteg', line: winding([E, [620, 150], [780, 130], [960, 150], WIDE[4]], { sway: 16, seed: 35 }) },
    { kind: 'path', line: winding([[380, -330], [560, -260], [740, -330], [930, -390], WIDE[3]], { sway: 18, seed: 36 }) },
    { kind: 'path', name: 'Inselbrücke', line: winding([shore(-18 * deg, 38), [ISLE.x + 50, ISLE.y - 20], [ISLE.x, ISLE.y - 6]], { sway: 0, seed: 37 }) },
    { kind: 'path', line: winding([WIDE[8], [80, 905], [88, 930]], { sway: 2, seed: 38 }) },
];

/** The village square, where the two lanes cross. What stands on it the game works out itself (src/map/three/square-life.js). */
const MARKET = { x: 10, y: -780, r: 31, rough: 0.14, seed: 51 };

/** What stands beside a way, on both sides of it: houses of a village. */
function village(lines, { every, from, to, seed }) {
    const houses = [];
    lines.forEach((line, n) => {
        for (const side of [1, -1]) for (const [i, { x, y, turn }] of along(stretch(line, from[n], to[n]), every, 6 + side * 3).entries()) {
            const roll = (k) => chance(seed, n, i, side, k);
            if (roll(1) < 0.14) continue; // a garden
            const long = 9 + 5 * roll(2), deep = 7.5 + 2.5 * roll(3), off = side * (7.5 + deep / 2 + 3 * roll(4)), at = [x - Math.sin(turn) * off + 3 * (roll(5) - 0.5) * Math.cos(turn), y + Math.cos(turn) * off];
            const end = roll(6) < 0.35, ring = box(...at, end ? deep : long, end ? long : deep, turn + 0.16 * (roll(7) - 0.5));
            if (houses.some((other) => Math.hypot(other.at[0] - at[0], other.at[1] - at[1]) < 14.5)) continue;
            if (outside(MARKET, ...at) < deep / 2 + 3.5) continue;
            if (WAYS.some(({ line: way }) => awayFromLine(...at, way) < deep / 2 + 4.6)) continue;
            houses.push({ at, ring, height: roll(8) < 0.3 ? 8.4 : 5.6 });
        }
    });
    return houses;
}
const [LAKEWAY, WALLWAY, GATE, LANES] = WAYS.map(({ line }) => line);
const long = lengthOf;
const HOUSES = [
    ...village([GATE, LANES], { every: 18, from: [150, 20], to: [470, long(LANES) - 10], seed: 7 }),
    ...village([WAYS[14].line], { every: 24, from: [150], to: [330], seed: 8 }), // the fishers
    ...village([WAYS[12].line], { every: 30, from: [330], to: [470], seed: 9 }), // at the dunes
];
/** Halls with a tower: temples. And the castle: a large house with a yard. */
const TEMPLES = [{ x: ISLE.x - 6, y: ISLE.y + 20, turn: 0.4, long: 25 }, { x: 985, y: 735, turn: -0.5, long: 23 }, { x: -905, y: 112, turn: 1.2, long: 19 }, { x: -150, y: -742, turn: 0.1, long: 19 }];
const CASTLE = { x: 90, y: 968, turn: 0.15 };
/** Paved: the village square and the ground around every temple. */
const PAVED = [MARKET, ...TEMPLES.map(({ x, y, long: size }, i) => ({ x, y, r: size * 1.05, rough: 0.18, seed: 60 + i }))];

const nearWay = (x, y) => Math.min(...WAYS.map(({ line }) => awayFromLine(x, y, line)));
const nearWater = (x, y) => Math.min(Math.max(outside(LAKE, x, y), -outside(ISLE, x, y)), outside(TARN, x, y), outside(POND, x, y), ...[...RIVERS, ...BROOKS].map((line) => awayFromLine(x, y, line)));

/** Where berries grow and where dragons like to meet: beside the ways, well apart. */
function spots() {
    const found = [];
    for (const [n, { line }] of WAYS.entries()) for (const [i, { x, y, turn }] of along(line, 60, 40).entries()) {
        const side = chance(n, i, 3) < 0.5 ? 1 : -1, off = side * (7 + 5 * chance(n, i, 4)), at = [x - Math.sin(turn) * off, y + Math.cos(turn) * off];
        if (nearWay(...at) < 5 || nearWater(...at) < 12 || found.some((one) => Math.hypot(one.at[0] - at[0], one.at[1] - at[1]) < 175) || HOUSES.some((house) => Math.hypot(house.at[0] - at[0], house.at[1] - at[1]) < 12)) continue;
        found.push({ at, meets: found.length % 5 === 2 });
    }
    return found;
}

/** What there is at such a place: a library and a market in the village, a place to rest at the lake, else something to look at, or a garden. */
const kindOf = ([x, y], i) => (HOUSES.some(({ at }) => Math.hypot(at[0] - x, at[1] - y) < 90) ? ['library', 'marketplace'][i % 2] : outside(LAKE, x, y) < 90 ? ['picnic_site', 'attraction'][i % 2] : ['attraction', 'garden', 'campsite'][i % 3]);

/** A way that crosses water goes over it by a bridge: { line, bridge } */
function bridged(line) {
    const long = lengthOf(line), over = [...RIVERS.map((river) => [river, 13]), ...BROOKS.map((brook) => [brook, 6])].flatMap(([water, half]) => crossings(line, water).map(({ at }) => [at - half, at + half]));
    let wet = null;
    for (let at = 0; at <= long; at += 2) {
        const [[x, y]] = stretch(line, Math.min(at, long - 1), long), is = outside(LAKE, x, y) < 4 && outside(ISLE, x, y) > -4;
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

const cover = (kind, one, ...holes) => ({ layer: 'landcover', kind: 'area', parts: [blot(one), ...holes.map((hole) => blot(hole))], props: { class: kind } });
const lake = (one, ...holes) => ({ layer: 'water', kind: 'area', parts: [blot(one), ...holes.map((hole) => blot(hole))], props: { class: 'lake' } });
const stream = (line, kind) => ({ layer: 'waterway', kind: 'line', parts: [line], props: { class: kind } });
const spot = (x, y, props) => ({ layer: 'poi', kind: 'point', parts: [[x, y]], props: { rank: 1, ...props } });
const house = (ring, height, ...yards) => ({ layer: 'building', kind: 'area', parts: [ring, ...yards], props: { render_height: height, render_min_height: 0 } });
const FAR = 3300, SQUARE = [[-FAR, -FAR], [FAR, -FAR], [FAR, FAR], [-FAR, FAR]];

/** Everything that stands and lies there, from the bottom up: [{ layer, kind, parts, props }] (tile.mjs) */
export function hollowThings() {
    const ways = WAYS.flatMap(({ kind, name, line }) => bridged(line).map((part) => ({ kind, name, ...part })));
    return [
        { layer: 'landcover', kind: 'area', parts: [blot(RIM, 120, 60)], props: { class: 'grass' } },
        { layer: 'landcover', kind: 'area', parts: [SQUARE, blot(RIM, 120, 18)], props: { class: 'rock' } },
        cover('rock', CRAGS), cover('sand', SAND), cover('ice', ICE), cover('wetland', REEDS),
        ...FIELDS.map((one) => cover('farmland', one)), ...GARDENS.map((one) => ({ layer: 'park', kind: 'area', parts: [blot(one)], props: { class: 'park' } })),
        cover('wood', FOREST), ...GROVES.map((one) => cover('wood', one)),
        lake(LAKE, ISLE), lake(TARN), lake(POND), ...RIVERS.map((line) => stream(line, 'river')), ...BROOKS.map((line) => stream(line, 'stream')),
        ...PAVED.map((one) => ({ layer: 'transportation', kind: 'area', parts: [blot(one)], props: { class: 'path', subclass: 'pedestrian' } })),
        ...ways.map(({ kind, line, bridge }) => ({ layer: 'transportation', kind: 'line', parts: [line], props: { class: kind, brunnel: bridge ? 'bridge' : null } })),
        ...ways.filter(({ name, bridge }) => name && !bridge).map(({ kind, name, line }) => ({ layer: 'transportation_name', kind: 'line', parts: [line], props: { class: kind, name } })),
        ...HOUSES.map(({ ring, height }) => house(ring, height)),
        ...TEMPLES.map(({ x, y, turn, long: size }) => house(box(x, y, size, size * 0.45, turn), 11)),
        house(box(CASTLE.x, CASTLE.y, 46, 40, CASTLE.turn), 30 /* too high for a gable, so it gets battlements (three/houses.js) */, box(CASTLE.x, CASTLE.y, 22, 17, CASTLE.turn)),
        ...TEMPLES.map(({ x, y }) => spot(x, y, { class: 'place_of_worship', subclass: 'christian' })), spot(CASTLE.x, CASTLE.y, { class: 'castle', subclass: 'castle' }),
        ...spots().map(({ at, meets }, i) => { const is = meets ? 'playground' : kindOf(at, i); return spot(...at, { class: is, subclass: is }); }),
    ];
}

/** How high the land lies, metres. */
export function hollowHeight(x, y) {
    // wide, calm swells; small knolls only here and there (all over the land they are seen from the side as one dark stripe behind the other)
    const wet = nearWaterFlat(x, y), wild = 12 * hills(x, y, 620, 1) + 5 * hills(x, y, 150, 2) * between(0.05, 0.5, hills(x, y, 700, 15)) + 5;
    const up = Math.hypot(x - HILL.x, y - HILL.y), hill = HILL.high * between(HILL.r, 40, up);
    const dunes = outside(SAND, x, y), ice = outside(ICE, x, y), waves = between(60, -120, dunes) * 6 * (0.5 + 0.5 * Math.sin((x + 0.5 * y) / 34 + 2 * hills(x, y, 160, 5))), field = between(60, -200, ice) * 16;
    const ground = (wild + hill + waves + field) * between(6, 95, wet) + 1.5 * between(0, 30, wet);
    // the walls: steep at once, then leaning back, with ledges and ribs
    const past = outside(RIM, x, y);
    if (past < 0) return ground;
    const ribs = 1 + 0.35 * hills(x, y, 520, 7) + 0.16 * hills(x, y, 170, 8), rise = (350 * (1 - Math.exp(-past / 480)) + 0.12 * Math.max(0, past - 400)) * ribs;
    return ground + rise * between(0, 160, past);
}
/** So far from still water and rivers, metres: there the land is flat. */
function nearWaterFlat(x, y) {
    let near = 200;
    for (const one of [LAKE, TARN, POND]) near = Math.min(near, Math.max(0, outside(one, x, y)));
    for (const line of RIVERS) near = Math.min(near, Math.max(0, awayFromLine(x, y, line) - 9));
    return near;
}
/** Far behind the rim: walls that lean towards each other high above. */
export const farHeight = (x, y) => { const far = Math.hypot(x, y); return hollowHeight(x, y) * (far < 6000 ? 1 : 0) + (far < 6000 ? 0 : 2600 + 900 * hills(x, y, 4200, 12) + 500 * hills(x, y, 1500, 13) + far * 0.05); };

export { START as HOLLOW_START, WAYS as HOLLOW_WAYS, HOUSES as HOLLOW_HOUSES };
