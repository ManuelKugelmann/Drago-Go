// The first valley of the hollow world, the one behind the gate: a lake in its middle, north of it a castle on a hill, ice in the northwest, dunes in the northeast, reeds in the
// east, a forest in the west, a village by the gate in the south. In metres from its middle. Pure.
import { rimOf, winding } from './shapes.mjs';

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
const way = (name) => WAYS.find((one) => one.name === name).line;

export { START as HOLLOW_START };
export const LAKE_VALLEY = {
    base: 0,
    lakes: [{ ...LAKE, isles: [ISLE] }, TARN, POND], rivers: RIVERS, brooks: BROOKS,
    covers: [['rock', CRAGS], ['sand', SAND], ['ice', ICE], ['wetland', REEDS], ...FIELDS.map((one) => ['farmland', one])],
    gardens: GARDENS, woods: [FOREST, ...GROVES], ways: WAYS, paved: [MARKET],
    villages: [
        { lines: [way('Torgasse'), way('Laternengasse')], every: 18, from: [150, 20], to: [470, -10], seed: 7 },
        { lines: [way('Schilfsteg')], every: 24, from: [150], to: [330], seed: 8 }, // the fishers
        { lines: [way('Sandpfad')], every: 30, from: [330], to: [470], seed: 9 }, // at the dunes
    ],
    // halls with a tower
    temples: [{ x: ISLE.x - 6, y: ISLE.y + 20, turn: 0.4, long: 25 }, { x: 985, y: 735, turn: -0.5, long: 23 }, { x: -905, y: 112, turn: 1.2, long: 19 }, { x: -150, y: -742, turn: 0.1, long: 19 }],
    castle: { x: 90, y: 968, turn: 0.15 },
    hills: [HILL], dunes: [SAND], drifts: [ICE],
};
