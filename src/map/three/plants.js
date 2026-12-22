// Which plants stand where on the 3D map. Pure. A plant is [x, y, height, cell]: metres of the frame, and the
// cell of the picture sheet (sheet-cells.js) that shows it.
import { hash } from '../spawn.js';
import { growsTree, treeSpots } from '../trees.js';
import { distanceToLine, inPolygon, nearestOn } from '../tiles/ask.js';
import { signedArea } from './rings.js';
import { STREAM_M, WAY_M } from './scale.js';
import { CELLS } from './sheet-cells.js';

/** Of the trees the land survey has counted one in so many stands here: in the open, and in a wood (the taller ones only). */
const ONE_IN = { open: 3, wood: 5 };
const WOOD_TREE_FROM_M = 13;
const SPACING_M = 21;
const SMALL_SPACING_M = 10;
const SMALL_SHARE = 0.5, LONE_BUSH = 0.14;

/** The kind of tree for a height: small ones carry blossoms or apples, tall ones are firs, the rest leaf trees. */
function treeFor(height, pick) {
    if (height < 7) return pick % 3 ? CELLS.blossom : CELLS.apple;
    if (height < 15) return [CELLS.oak, CELLS.linden, CELLS.oak, CELLS.apple][pick % 4];
    if (height < 25) return [CELLS.linden, CELLS.oak, CELLS.poplar, CELLS.linden, CELLS.spruce][pick % 5];
    return pick % 2 ? CELLS.fir : CELLS.spruce;
}

/** The trees of the survey (layer Baeume). The same ones every time: a number made of the place on earth decides. */
export function countedTrees(things, frame) {
    const plants = [];
    for (const { parts, props } of things) {
        if (props.im_wasser === 'ja') continue;
        const height = Math.min(34, Math.max(4, Number(props.hoehe) || 10));
        const open = props.nicht_im_wald === 'ja';
        if (!open && height < WOOD_TREE_FROM_M) continue;
        for (const [x, y] of parts) {
            const { lat, lon } = frame.toPlace(x, y);
            const pick = hash(Math.round(lat * 1e6), Math.round(lon * 1e6), 41);
            if (pick % (open ? ONE_IN.open : ONE_IN.wood)) continue;
            plants.push([x, y, height * 1.1, treeFor(height, pick >>> 8)]);
        }
    }
    return plants;
}

/** From the edge of a way, as it is drawn, to the trunk of a tree. */
const KERB_M = 1.6;
const inAny = (things, layer, x, y) => things.some((one) => one.layer === layer && one.kind === 'area' && one.parts.some((rings) => inPolygon(x, y, rings)));

/**
 * Ways are drawn wider than they are, so a counted tree may stand on one: it moves to its edge. Trees in the water, in a house, or
 * with no room beside the way are left out. near(x, y): the things that may lie there.
 */
export function besideWays(plants, near) {
    const free = [];
    for (const [px, py, height, cell] of plants) {
        const things = near(px, py) ?? [];
        const roads = things.filter((one) => one.layer === 'transportation' && one.kind === 'line' && WAY_M[one.class] && one.props?.brunnel !== 'tunnel');
        const kerb = (one) => WAY_M[one.class] / 2 + KERB_M, onRoad = (x, y) => roads.find((one) => one.parts.some((line) => distanceToLine(x, y, line) < kerb(one) - 0.01));
        let x = px, y = py;
        for (let turn = 0; turn < 2; turn++) {
            const road = onRoad(x, y);
            if (!road) break;
            const line = road.parts.reduce((best, one) => (distanceToLine(x, y, one) < distanceToLine(x, y, best) ? one : best));
            const [nx, ny, dx, dy] = nearestOn(x, y, line), away = Math.hypot(x - nx, y - ny), long = Math.hypot(dx, dy) || 1;
            // right on the middle: to its left
            const [ox, oy] = away > 0.05 ? [(x - nx) / away, (y - ny) / away] : [-dy / long, dx / long];
            x = nx + ox * kerb(road);
            y = ny + oy * kerb(road);
        }
        const wet = things.some((one) => one.layer === 'waterway' && one.kind === 'line' && one.props?.brunnel !== 'tunnel' && one.parts.some((line) => distanceToLine(x, y, line) < (STREAM_M[one.class] ?? 2) / 2 + 0.8));
        if (wet || onRoad(x, y) || inAny(things, 'water', x, y) || inAny(things, 'building', x, y)) continue;
        free.push([x, y, height, cell]);
    }
    return free;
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

/** Where nobody has counted the trees: they are strewn over woods and parks. under(lat, lon) -> what lies there, or null. */
export function strewnTrees(center, radius, frame, under) {
    const plants = [];
    for (const spot of treeSpots(center, radius, SPACING_M)) {
        const things = under(spot.lat, spot.lon);
        if (!things || things.some((one) => ['building', 'transportation', 'water', 'waterway'].includes(one.layer))) continue;
        const ground = things.some((one) => one.layer === 'landcover' && one.class === 'wood') ? 'wood' : things.some((one) => one.layer === 'park') ? 'park' : null;
        if (!growsTree(spot, ground)) continue;
        const height = ground === 'wood' ? 14 + spot.roll * 16 : 6 + spot.kind * 4;
        plants.push([...frame.toXY(spot.lat, spot.lon), height, treeFor(height, Math.floor(spot.roll * 997))]);
    }
    return plants;
}

/** A bush or flowers at every third stretch of wall or so, this far from it: beyond the strip around the house (ground.js). */
const WALL_FROM_M = 4, WALL_STEP_M = 7, OFF_WALL_M = 2.2;

function atWalls(center, radius, frame, under, houses) {
    const plants = [], [cx, cy] = frame.toXY(center.lat, center.lon);
    for (const { box, parts } of houses) {
        if (box[0] > cx + radius || box[2] < cx - radius || box[1] > cy + radius || box[3] < cy - radius) continue;
        for (const [ring] of parts) {
            if (!(ring?.length > 3)) continue;
            const out = signedArea(ring) > 0 ? 1 : -1;
            for (let i = 1; i < ring.length; i++) {
                const [ax, ay] = ring[i - 1], dx = ring[i][0] - ax, dy = ring[i][1] - ay, long = Math.hypot(dx, dy);
                for (let s = WALL_STEP_M / 2; s < long && long >= WALL_FROM_M; s += WALL_STEP_M) {
                    const x = ax + (dx * s + out * dy * OFF_WALL_M) / long, y = ay + (dy * s - out * dx * OFF_WALL_M) / long;
                    if (Math.hypot(x - cx, y - cy) > radius) continue;
                    const { lat, lon } = frame.toPlace(x, y), pick = hash(Math.round(lat * 1e6), Math.round(lon * 1e6), 43);
                    if (pick % 5 > 1) continue;
                    const [top] = under(lat, lon) ?? [];
                    if (!top || ['building', 'transportation', 'water', 'waterway'].includes(top.layer)) continue;
                    const flowers = (pick >>> 8) % 3 === 0;
                    plants.push([x, y, flowers ? 1.7 : 2 + ((pick >>> 12) % 12) / 10, flowers ? CELLS.flowers : CELLS.bush]);
                }
            }
        }
    }
    return plants;
}

/** Tufts, flowers and small bushes on meadows close to the child, and bushes at the walls of houses (things of the layer building). */
export function smallPlants(center, radius, frame, under, houses = []) {
    const plants = atWalls(center, radius, frame, under, houses);
    for (const spot of treeSpots(center, radius, SMALL_SPACING_M)) {
        if (spot.roll >= SMALL_SHARE) continue;
        const [top] = under(spot.lat, spot.lon) ?? [];
        const meadow = top && ((top.layer === 'landcover' && top.class === 'grass') || top.layer === 'park');
        if (!meadow) continue;
        const cell = spot.kind === 1 ? CELLS.flowers : spot.kind === 3 && spot.roll < LONE_BUSH ? CELLS.bush : CELLS.grass;
        plants.push([...frame.toXY(spot.lat, spot.lon), cell === CELLS.bush ? 3.4 : 2.6, cell]);
    }
    return plants;
}
