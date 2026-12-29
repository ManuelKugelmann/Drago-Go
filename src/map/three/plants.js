// Which trees stand where on the 3D map; small-plants.js has the rest. Pure. A plant is [x, y, height, cell]: metres of the frame, and the
// cell of the picture sheet (sheet-cells.js) that shows it.
import { hash } from '../spawn.js';
import { growsTree, treeSpots } from '../trees.js';
import { homeOf } from '../lands.js';
import { FIND_CLASS } from '../finds.js';
import { besideWayside } from '../wayside.js';
import { worksAround } from '../works.js';
import { distanceToLine, inPolygon, nearestOn } from '../tiles/ask.js';
import { STREAM_M, WAY_M } from './scale.js';
import { CELLS } from './sheet-cells.js';
import { VALLEY_HIGH, VALLEY_PLANTS } from '../../data/valleyPlants.js';

/** Of the trees the land survey has counted one in so many stands here: in the open, and in a wood (the taller ones only). */
const ONE_IN = { open: 3, wood: 5 };
/** So near to a stream or a lake twice as many of the open ones stand, so that a row of trees follows the water. */
const BANK_M = 14, BROAD_M = 21;
const WOOD_TREE_FROM_M = 13;
const SPACING_M = 21;

/** The kind of tree for a height: small ones carry blossoms or apples, tall ones are firs, the rest leaf trees. */
function treeFor(height, pick) {
    if (height < 7) return pick % 3 ? CELLS.blossom : CELLS.apple;
    if (height < 15) return [CELLS.oak, CELLS.linden, CELLS.oak, CELLS.apple][pick % 4];
    if (height < 25) return [CELLS.linden, CELLS.oak, CELLS.poplar, CELLS.linden, CELLS.spruce][pick % 5];
    return pick % 2 ? CELLS.fir : CELLS.spruce;
}

/** By the water stand leaf trees, tall ones are mostly poplars; a conifer only now and then. -> [height, cell] */
function bankTree(height, pick) {
    const cell = treeFor(height, pick);
    if ((cell !== CELLS.fir && cell !== CELLS.spruce) || (pick >>> 4) % 10 === 0) return [height, cell];
    const leafy = [CELLS.poplar, CELLS.linden, CELLS.poplar, CELLS.oak, CELLS.linden][(pick >>> 7) % 5];
    // a crown as high as a tall spruce would be much too wide
    return [leafy === CELLS.poplar ? height : Math.min(height, BROAD_M), leafy];
}

const isBank = (things, x, y) => things.some((one) => one.props?.brunnel !== 'tunnel' && ((one.layer === 'waterway' && one.kind === 'line' && one.parts.some((line) => distanceToLine(x, y, line) < (STREAM_M[one.class] ?? 2) / 2 + BANK_M))
    || (one.layer === 'water' && one.kind === 'area' && one.parts.some((rings) => rings.some((ring) => distanceToLine(x, y, ring) < BANK_M)))));

/** Which of the survey's trees: a number made of the place on earth decides, so they are the same ones every time. -> { pick, turn: 0 it stands, 1 only by the water }, or null: not at all */
function pickOf(props, { lat, lon }) {
    const open = props.nicht_im_wald === 'ja';
    if (props.im_wasser === 'ja' || (!open && heightOf(props) < WOOD_TREE_FROM_M)) return null;
    const pick = hash(Math.round(lat * 1e6), Math.round(lon * 1e6), 41), turn = pick % (open ? ONE_IN.open : ONE_IN.wood);
    return turn > (open ? 1 : 0) ? null : { pick, turn };
}
const heightOf = (props) => Math.min(34, Math.max(4, Number(props.hoehe) || 10));

/** Whether this tree of the survey can come to stand in the game at all; the map of the area leaves the others out (scripts/area/). */
export const mayStand = (props, place) => pickOf(props, place) !== null;

/** The trees of the survey (layer Baeume). near(x, y): the things that may lie there. */
export function countedTrees(things, frame, near = () => []) {
    const plants = [];
    for (const { parts, props } of things) {
        const height = heightOf(props), open = props.nicht_im_wald === 'ja';
        for (const [x, y] of parts) {
            const picked = pickOf(props, frame.toPlace(x, y));
            if (!picked) continue;
            const { pick, turn } = picked;
            const bank = open && isBank(near(x, y) ?? [], x, y);
            if (turn && !bank) continue;
            const [tall, cell] = bank ? bankTree(height, pick >>> 8) : [height, treeFor(height, pick >>> 8)];
            plants.push([x, y, tall * 1.1, cell]);
        }
    }
    return plants;
}

/** From the edge of a way, as it is drawn, to the trunk of a tree. */
const KERB_M = 1.6;
const inAny = (things, layer, x, y) => things.some((one) => one.layer === layer && one.kind === 'area' && one.parts.some((rings) => inPolygon(x, y, rings)));

const kerb = (road) => WAY_M[road.class] / 2 + KERB_M;
const isTunnel = (one) => one.props?.brunnel === 'tunnel';
const linesOf = (things, layer) => things.filter((one) => one.layer === layer && one.kind === 'line' && !isTunnel(one));
/** The way whose drawn width covers this point. */
const wayAt = (things, x, y) => linesOf(things, 'transportation').find((one) => WAY_M[one.class] && one.parts.some((line) => distanceToLine(x, y, line) < kerb(one) - 0.01));
/** Whether a trunk may stand there: not on a way, in the water or in a house. things: what may lie there. */
export const isFree = (things, x, y) => !wayAt(things, x, y) && !inAny(things, 'water', x, y) && !inAny(things, 'building', x, y)
    && !linesOf(things, 'waterway').some((one) => one.parts.some((line) => distanceToLine(x, y, line) < (STREAM_M[one.class] ?? 2) / 2 + 0.8));

/**
 * Ways are drawn wider than they are, so a counted tree may stand on one: it moves to its edge. Trees in the water, in a house, or
 * with no room beside the way are left out. near(x, y): the things that may lie there.
 */
export function besideWays(plants, near) {
    const free = [];
    for (const [px, py, height, cell] of plants) {
        const things = near(px, py) ?? [];
        let x = px, y = py;
        for (let turn = 0; turn < 2; turn++) {
            const road = wayAt(things, x, y);
            if (!road) break;
            const line = road.parts.reduce((best, one) => (distanceToLine(x, y, one) < distanceToLine(x, y, best) ? one : best));
            const [nx, ny, dx, dy] = nearestOn(x, y, line), away = Math.hypot(x - nx, y - ny), long = Math.hypot(dx, dy) || 1;
            // right on the middle: to its left
            const [ox, oy] = away > 0.05 ? [(x - nx) / away, (y - ny) / away] : [-dy / long, dx / long];
            x = nx + ox * kerb(road);
            y = ny + oy * kerb(road);
        }
        if (isFree(things, x, y)) free.push([x, y, height, cell]);
    }
    return free;
}

/**
 * A slow phone draws only the first so many of a list (thin() in view/solid/world.js), and the lists come place by place: in this order the
 * first ones stand everywhere, so a wood gets lighter instead of losing a corner. A number made of the place on earth decides, so they are the same ones every time.
 */
export function evenly(plants, frame) {
    const turn = ([x, y]) => { const { lat, lon } = frame.toPlace(x, y); return hash(Math.round(lat * 1e5), Math.round(lon * 1e5), 43); };
    return plants.map((plant) => [turn(plant), plant]).sort((a, b) => a[0] - b[0]).map(([, plant]) => plant);
}

/** So wide is a grove, the trees that are drawn or left out together. */
const GROVE_M = 320;
/** The plants parted into groves -> Map: name -> plants. */
export function grovesOf(plants) {
    const groves = new Map();
    for (const plant of plants) {
        const name = `${Math.floor(plant[0] / GROVE_M)} ${Math.floor(plant[1] / GROVE_M)}`;
        if (!groves.has(name)) groves.set(name, []);
        groves.get(name).push(plant);
    }
    return groves;
}

const NO_ROOM = ['building', 'transportation', 'water', 'waterway'];
const groundAt = (things) => { const top = things.find((one) => one.layer === 'landcover' || one.layer === 'park'); return top?.layer === 'park' ? 'park' : top?.class ?? null; };

/** So far around what is built in a valley (map/works.js) nothing grows that would hide it. */
const WORK_BARE_M = 34;
const hides = (spot) => worksAround(spot, WORK_BARE_M).length > 0 || besideWayside(spot); // or a signpost, a gate, a spring (map/wayside.js)
/** Around what is found there lies a clearing, and the trees at its edge are young: one looks over them from the side. bare: metres; rise: metres higher for every metre farther away. */
const CLEARING = { bare: 11, rise: 0.45 };
/** of(layer): what is known of it. -> how high a plant at [x, y] may be, 0: none has room */
function besideFinds(of) {
    const finds = of('poi').filter((one) => one.class === FIND_CLASS).map(({ parts: [[x, y]] }) => [x, y]);
    return ([x, y]) => finds.reduce((high, [fx, fy]) => { const far = Math.hypot(fx - x, fy - y); return far > CLEARING.bare ? Math.min(high, far * CLEARING.rise) : 0; }, Infinity);
}
const NOTHING = () => [];

/** Where nobody has counted the trees: they are strewn over woods and parks. under(lat, lon) -> what lies there, or null. */
export function strewnTrees(center, radius, frame, under, of = NOTHING) {
    const plants = [], room = besideFinds(of);
    for (const spot of treeSpots(center, radius, SPACING_M)) {
        const things = under(spot.lat, spot.lon);
        if (!things || things.some((one) => NO_ROOM.includes(one.layer))) continue;
        const ground = things.some((one) => one.layer === 'landcover' && one.class === 'wood') ? 'wood' : things.some((one) => one.layer === 'park') ? 'park' : null;
        if (!growsTree(spot, ground)) continue;
        const height = ground === 'wood' ? 14 + spot.roll * 16 : 6 + spot.kind * 4, pick = Math.floor(spot.roll * 997), own = VALLEY_PLANTS[homeOf(spot)?.lives]?.trees;
        if (own && (!own.length || hides(spot))) continue;
        const at = frame.toXY(spot.lat, spot.lon), most = room(at);
        if (most) plants.push([...at, Math.min(height, most), own ? CELLS[own[pick % own.length]] : treeFor(height, pick)]);
    }
    return plants;
}

/** In the valleys of the hollow world other plants grow, and stones stand (data/valleyPlants.js): in groups, with little between them. */
const VALLEY_SPACING_M = 17, GROUP_M = 78, IN_GROUP = [0.25, 0.4, 2.3];
export function valleyPlants(center, radius, frame, under, of = NOTHING) {
    const plants = [], room = besideFinds(of);
    for (const spot of treeSpots(center, radius, VALLEY_SPACING_M)) {
        const grounds = VALLEY_PLANTS[homeOf(spot)?.lives]?.grounds, things = grounds && under(spot.lat, spot.lon);
        if (!things || things.some((one) => NO_ROOM.includes(one.layer)) || hides(spot)) continue;
        const is = groundAt(things), group = is === 'wood' ? 1 : IN_GROUP[hash(Math.floor((spot.lat * 111320) / GROUP_M), Math.floor((spot.lon * 111320) / GROUP_M), 107) % IN_GROUP.length];
        const own = hash(Math.round(spot.lat * 1e6), Math.round(spot.lon * 1e6), 109);
        let left = (own % 1000) / 1000;
        for (const [name, share] of Object.entries(grounds[is] ?? {})) {
            left -= share * group;
            if (left >= 0) continue;
            const [low, high] = VALLEY_HIGH[name], at = frame.toXY(spot.lat, spot.lon), most = room(at);
            if (most) plants.push([...at, Math.min(low + (high - low) * (((own >>> 11) % 100) / 99), most), CELLS[name]]);
            break;
        }
    }
    return plants;
}
