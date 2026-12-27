// The seven valleys around the first one, each the home of one kind of dragon (src/data/hollowWorld.js), and the ways through the rock between them. In metres from the middle of
// the land; within a valley from the middle of the valley (`own`). Pure.
import { HOLLOW } from '../../../src/data/hollowWorld.js';
import { rimOf, winding } from './shapes.mjs';

const { valleys, passes } = HOLLOW, deg = Math.PI / 180;
const NAMES = ['Eispforte', 'Felsenpforte', 'Sandpforte', 'Windpforte', 'Glutpforte', 'Inselpforte', 'Waldpforte', 'Firnsteig', 'Heidesteig', 'Aschensteig', 'Moorsteig'];
export const PASSES = passes.lines.map((line, i) => ({ kind: 'track', name: NAMES[i], line: winding(line, { sway: 9, seed: 200 + i }) }));

/** What a valley is measured with. ring: the way around in it; it meets the ways out, and goes on so far from the middle at these other directions, degrees: metres, more or less as its rim swings there */
function valley(id, seed, turns) {
    const place = valleys.find((one) => one.id === id), { x, y, r } = place, own = ([a, b]) => [x + a, y + b], trace = (points, sway = 14, more = 0) => winding(points.map(own), { sway, seed: seed + more });
    const doors = passes.lines.flatMap((one) => [one[0], one.at(-1)]).filter(([a, b]) => Math.hypot(a - x, b - y) < r), at = (turn, far) => [Math.cos(turn * deg) * far, Math.sin(turn * deg) * far];
    const points = [...doors.map(([a, b]) => [a - x, b - y]), ...Object.entries(turns).map(([turn, far]) => at(+turn, (far * rimOf(place, turn * deg)) / r))].sort((a, b) => Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0]));
    const ring = { kind: 'track', line: winding(points.map(own), { closed: true, sway: 16, seed }) };
    /** The point of the ring nearest to this direction; and to a point. */
    const least = (off) => points.reduce((a, b) => (off(b) < off(a) ? b : a)), near = (turn) => least(([a, b]) => { const by = Math.atan2(b, a) - turn * deg; return Math.abs(Math.atan2(Math.sin(by), Math.cos(by))); }), nearest = ([a, b]) => least((one) => Math.hypot(one[0] - a, one[1] - b));
    const blots = (rows, rough = 0.35, more = 0) => rows.map(([a, b, size], i) => ({ x: x + a, y: y + b, r: size, rough, seed: seed + 20 + more + i }));
    const put = (rows) => rows.map(({ x: a, y: b, ...rest }) => ({ x: x + a, y: y + b, ...rest }));
    return { ...place, own, trace, at, ring, near, nearest, blots, put };
}

function ice() {
    const v = valley('ice', 300, { 80: 640, 118: 650, 160: 640, 205: 650, 250: 630 }), { near } = v;
    const fjord = { line: v.trace([[-430, 330], [-280, 210], [-80, 110], [90, -30], [250, -270]], 0), half: 58 };
    const ways = [v.ring,
        { kind: 'path', name: 'Fjordweg', line: v.trace([near(80), [70, 470], [30, 300], [10, 160], [-60, -10], [-150, -170], [-190, -400], near(250)], 12, 1) },
        { kind: 'path', line: v.trace([[-150, -170], [-330, -130], [-470, -40], [-560, 110], near(160)], 14, 2) },
        { kind: 'path', line: v.trace([[30, 300], [190, 230], [330, 120], [450, 170], near(18)], 12, 3) }];
    return { ...v, base: 24, ways, lakes: [fjord, ...v.blots([[430, 330, 62]], 0.3)], brooks: [v.trace([[-300, 760], [-330, 560], [-400, 380]], 16, 4), v.trace([[620, 440], [480, 360]], 6, 5)],
        floor: 'ice', covers: [...v.blots([[-560, -330, 120], [330, 560, 110]]).map((one) => ['rock', one]), ...v.blots([[440, 330, 120], [-60, -560, 110], [560, -260, 90]], 0.4, 6).map((one) => ['grass', one])],
        woods: v.blots([[-330, 520, 120], [-420, -330, 110], [130, -430, 90], [480, -120, 80], [-190, 330, 60]]), villages: [{ lines: [ways[3].line], every: 21, from: [30], to: [330], seed: 31 }],
        temples: v.put([{ x: -270, y: -300, turn: 0.7, long: 21 }]), hills: v.put([{ x: -290, y: -320, r: 210, flat: 40, high: 26 }]), drifts: [] };
}

function mountain() {
    // up its southern side in bends, each a little nearer to the top
    const v = valley('mountain', 330, { 10: 610, 50: 600, 100: 590, 145: 600, 235: 610, 320: 600 }), top = [30, 60], bends = [[-128, 560], [-52, 500], [-138, 430], [-40, 372], [-146, 312], [-30, 250], [-152, 190], [-20, 130], [60, 70]];
    const climb = bends.map(([turn, far]) => [top[0] + Math.cos(turn * deg) * far, top[1] + Math.sin(turn * deg) * far]);
    const ways = [v.ring, { kind: 'path', name: 'Gipfelsteig', line: v.trace([v.nearest(climb[0]), ...climb], 7, 1) }, { kind: 'path', line: v.trace([climb[3], [380, 60], [420, 190], v.near(50)], 12, 2) }];
    return { ...v, base: 52, ways, lakes: v.blots([[-470, -420, 72]], 0.3), brooks: [v.trace([[-230, -10], [-330, -190], [-420, -330], [-460, -400]], 12, 4)],
        covers: [['rock', { x: v.x + 20, y: v.y + 90, r: 400, rough: 0.4, seed: 331 }], ...v.blots([[520, -420, 110], [-560, 330, 130], [330, 610, 90]]).map((one) => ['rock', one])],
        woods: v.blots([[560, 330, 100], [-300, 590, 90], [-640, -120, 80], [330, -560, 80], [-190, -480, 60]]), villages: [{ lines: [v.ring.line], every: 34, from: [1700], to: [1960], seed: 34 }],
        temples: v.put([{ x: 12, y: 82, turn: 0.3, long: 20 }]), hills: v.put([{ x: 30, y: 60, r: 560, flat: 45, high: 122 }, { x: -210, y: 270, r: 260, high: 52 }, { x: 270, y: 330, r: 240, high: 44 }, { x: 520, y: -420, r: 150, high: 26 }, { x: -560, y: 330, r: 170, high: 30 }]) };
}

function desert() {
    const v = valley('desert', 360, { 35: 640, 85: 650, 130: 640, 175: 640, 268: 630, 335: 620 }), oasis = { x: v.x + 40, y: v.y - 30, r: 92, rough: 0.3, seed: 361 };
    const round = v.at, shore = [0, 60, 120, 180, 240, 300].map((turn) => { const [a, b] = round(turn, 150); return [a + 40, b - 30]; });
    const { near } = v;
    const lane = { kind: 'minor', line: winding(shore.map(v.own), { closed: true, sway: 6, seed: 362 }) };
    const ways = [v.ring, lane,
        { kind: 'path', name: 'Karawanenweg', line: v.trace([near(225), [-330, -300], [-190, -160], shore[3]], 16, 1) },
        { kind: 'path', line: v.trace([shore[1], [120, 250], [90, 430], near(85)], 16, 2) },
        { kind: 'path', line: v.trace([shore[5], [250, -290], [330, -430], near(296)], 14, 3) }];
    return { ...v, base: 4, ways, lakes: [oasis], floor: 'sand', covers: [['grass', { ...oasis, r: 190, rough: 0.3 }], ...v.blots([[-560, 260, 110], [620, 60, 90], [260, 640, 80], [-260, -600, 90]], 0.45, 6).map((one, i) => [i % 2 ? 'rock' : 'grass', one])],
        woods: v.blots([[-60, 90, 46], [150, -120, 40], [-90, -110, 38]]), gardens: v.blots([[130, 80, 34]]), villages: [{ lines: [lane.line], every: 19, from: [10], to: [-10], seed: 35 }, { lines: [ways[2].line], every: 24, from: [-190], to: [-20], seed: 36 }],
        temples: v.put([{ x: -300, y: 330, turn: -0.4, long: 24 }]), dunes: [{ x: v.x, y: v.y, r: 740, rough: 0.12, seed: 363 }],
        hills: v.put([{ x: -420, y: 90, r: 150, flat: 100, high: 36 }, { x: 330, y: 240, r: 118, flat: 74, high: 40 }, { x: -120, y: 590, r: 110, flat: 66, high: 30 }, { x: 430, y: -140, r: 120, flat: 72, high: 32 }]) };
}

function sky() {
    const v = valley('sky', 390, { 0: 640, 45: 650, 80: 640, 150: 610, 205: 620, 290: 650, 325: 650 }), { near } = v;
    const knolls = [[20, 40, 220, 46], [-330, 280, 150, 28], [330, 300, 185, 34], [360, -260, 170, 30], [-300, -300, 150, 26]];
    const ways = [v.ring,
        { kind: 'path', name: 'Windweg', line: v.trace([near(180), [-440, -30], [-240, 10], [-90, 40], [20, 22]], 12, 1) },
        { kind: 'path', line: v.trace([[-240, 10], [-300, 150], [-330, 262], [-260, 420], near(110)], 10, 2) },
        { kind: 'path', line: v.trace([[20, 22], [140, 90], [250, 200], [330, 282], [440, 400], near(45)], 10, 3) },
        { kind: 'path', line: v.trace([[20, 22], [120, -80], [260, -190], [360, -278], near(325)], 10, 4) },
        { kind: 'path', line: v.trace([[-240, 10], [-270, -160], [-300, -318], near(240)], 10, 5) }];
    return { ...v, base: 44, ways, lakes: v.blots([[30, -480, 58]], 0.3), gardens: v.blots([[-120, 330, 60], [180, -330, 54], [-480, 120, 50], [520, 60, 64], [60, 480, 56]], 0.3), woods: v.blots([[-560, -230, 70], [560, 330, 70], [180, 660, 60]]),
        covers: v.blots([[-60, -230, 70], [450, -20, 62]], 0.12).map((one) => ['farmland', one]), temples: v.put(knolls.map(([x, y], i) => ({ x: x - 4, y: y + 14, turn: 0.5 * i, long: i ? 17 : 24 }))),
        villages: [{ lines: [v.ring.line], every: 30, from: [200], to: [480], seed: 37 }], hills: v.put(knolls.map(([x, y, r, high]) => ({ x, y, r, flat: 34, high }))) };
}

function fire() {
    const v = valley('fire', 420, { 20: 600, 100: 610, 175: 600, 215: 600, 265: 610, 315: 600 }), top = [40, -20], around = (turn, far) => [top[0] + Math.cos(turn * deg) * far, top[1] + Math.sin(turn * deg) * far];
    const climb = Array.from({ length: 17 }, (_, i) => around(150 - i * 34, 560 - (i / 16) * 395)), rim = [14, 60, 106, 152, 198, 244, 290, 336].map((turn) => around(turn, 165));
    const end = rim.reduce((a, b) => (Math.hypot(b[0] - climb[16][0], b[1] - climb[16][1]) < Math.hypot(a[0] - climb[16][0], a[1] - climb[16][1]) ? b : a));
    const ways = [v.ring, { kind: 'path', name: 'Kraterweg', line: v.trace([v.nearest(climb[0]), ...climb.slice(1, -1), end], 4, 1) }, { kind: 'path', line: winding(rim.map(v.own), { closed: true, sway: 5, seed: 422 }) }];
    return { ...v, base: 12, ways, lakes: v.blots([[-440, 330, 42], [-520, 220, 30], [430, 430, 48], [-330, -520, 52]], 0.35), brooks: [],
        floor: 'ember', covers: [...v.blots([[-470, 290, 130], [440, 440, 120], [-340, -540, 110], [620, -160, 90], [120, 660, 80]], 0.45, 5).map((one) => ['grass', one])],
        woods: v.blots([[-560, 400, 52], [510, 520, 46]]), villages: [{ lines: [v.ring.line], every: 26, from: [1100], to: [1330], seed: 38 }],
        temples: v.put([{ x: -400, y: -330, turn: 0.9, long: 20 }]), hills: v.put([{ x: 40, y: -20, r: 500, flat: 170, high: 104 }, { x: 40, y: -20, r: 140, flat: 40, high: -34 }]) };
}

function water() {
    const v = valley('water', 450, { 10: 700, 95: 690, 135: 700, 180: 710, 225: 700, 270: 700, 315: 700 }), { near } = v;
    const isles = v.blots([[20, 30, 120], [-290, 130, 84], [-180, -270, 92], [230, -260, 78], [310, 140, 86], [40, 330, 70]], 0.24, 3), on = (i, a = 0, b = 0) => [isles[i].x - v.x + a, isles[i].y - v.y + b];
    const ways = [v.ring,
        { kind: 'path', name: 'Inselweg', line: v.trace([near(45), on(4, 60, 50), on(4, -20, -10), on(0, 60, 10), on(0, -40, -20), on(1, 30, 0), on(1, -50, 10), near(180)], 5, 1) },
        { kind: 'path', line: v.trace([on(0, -40, -20), on(2, 30, 40), on(2, -20, -40), near(225)], 5, 2) },
        { kind: 'path', line: v.trace([on(0, 60, 10), on(3, -10, 30), on(3, 40, -30), near(315)], 5, 3) },
        { kind: 'path', line: v.trace([on(4, -20, -10), on(5, 30, -10), on(5, -20, 20), near(95)], 5, 4) }];
    return { ...v, base: 0, ways, lakes: [{ x: v.x, y: v.y, r: 560, rough: 0.14, seed: 451, isles }], brooks: [v.trace([[-800, 330], [-640, 300], [-500, 240]], 14, 5), v.trace([[560, -700], [470, -540], [390, -420]], 14, 6)],
        covers: v.blots([[-500, 480, 120], [560, 420, 110], [-560, -420, 130], [420, -620, 90], [-120, 700, 70]]).map((one) => ['wetland', one]), woods: v.blots([[-660, 60, 70], [30, -720, 70], [700, -60, 60], [20, 90, 34], [-190, -310, 30]]),
        villages: [{ lines: [ways[1].line], every: 17, from: [120], to: [-130], seed: 39 }, { lines: [ways[2].line], every: 18, from: [190], to: [-190], seed: 40 }], temples: v.put([{ x: on(5)[0] - 6, y: on(5)[1] + 24, turn: 0.2, long: 20 }]), hills: [] };
}

function forest() {
    const v = valley('forest', 480, { 30: 640, 75: 650, 120: 650, 165: 640, 210: 650, 255: 640, 335: 640 }), { near } = v;
    const clearings = v.blots([[10, 20, 96], [-330, 260, 70], [300, 310, 76], [-300, -280, 80], [290, -240, 70], [-20, 480, 50]], 0.3, 3), on = (i, a = 0, b = 0) => [clearings[i].x - v.x + a, clearings[i].y - v.y + b];
    const ways = [v.ring,
        { kind: 'path', name: 'Farnweg', line: v.trace([near(0), [420, -40], [260, 40], [120, -30], on(0, 20, -14)], 26, 1) },
        { kind: 'path', line: v.trace([on(0, 20, -14), [-110, 110], [-200, 150], on(1), [-440, 230], near(165)], 24, 2) },
        { kind: 'path', line: v.trace([[260, 40], [330, 160], on(2), [380, 430], near(50)], 22, 3) },
        { kind: 'path', line: v.trace([on(0, 20, -14), [-60, -150], [-200, -190], on(3), [-420, -420], near(225)], 24, 4) },
        { kind: 'path', line: v.trace([[120, -30], [170, -150], on(4), [330, -420], near(295)], 22, 5) },
        { kind: 'path', line: v.trace([on(1), [-190, 400], on(5), [60, 580], near(82)], 22, 6) }];
    return { ...v, base: 20, ways, lakes: v.blots([[-470, 20, 54]], 0.3), brooks: [v.trace([[-120, 760], [-210, 560], [-430, 420], [-520, 200], [-480, 60]], 20, 7), v.trace([[-430, -10], [-210, -60], [-20, -210], [40, -430], [-60, -760]], 22, 8)],
        woods: [{ x: v.x, y: v.y, r: v.r - 45, rough: v.rough, seed: v.seed, holes: clearings }], villages: [{ lines: [ways[2].line], every: 20, from: [250], to: [390], seed: 41 }],
        temples: v.put([{ x: -14, y: 46, turn: 1.1, long: 22 }]), hills: v.put([{ x: 480, y: 500, r: 190, high: 30 }, { x: -560, y: -160, r: 170, high: 24 }]) };
}

export const VALLEYS = [ice(), mountain(), desert(), sky(), fire(), water(), forest()];
