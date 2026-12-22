// Which plants stand where on the 3D map. Pure. A plant is [x, y, height, cell]: metres of the frame, and the
// cell of the picture sheet (sheet-cells.js) that shows it.
import { hash } from '../spawn.js';
import { growsTree, treeSpots } from '../trees.js';
import { CELLS } from './sheet-cells.js';

/** Of the trees the land survey has counted one in so many stands here: in the open, and in a wood (the taller ones only). */
const ONE_IN = { open: 3, wood: 5 };
const WOOD_TREE_FROM_M = 13;
const SPACING_M = 21;
const SMALL_SPACING_M = 13;
const SMALL_SHARE = 0.4;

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

/** Tufts, flowers and small bushes on meadows close to the child. */
export function smallPlants(center, radius, frame, under) {
    const plants = [];
    for (const spot of treeSpots(center, radius, SMALL_SPACING_M)) {
        if (spot.roll >= SMALL_SHARE) continue;
        const [top] = under(spot.lat, spot.lon) ?? [];
        const meadow = top && ((top.layer === 'landcover' && top.class === 'grass') || top.layer === 'park');
        if (!meadow) continue;
        const cell = [CELLS.grass, CELLS.flowers, CELLS.grass, CELLS.bush][spot.kind];
        plants.push([...frame.toXY(spot.lat, spot.lon), cell === CELLS.bush ? 3.4 : 2.6, cell]);
    }
    return plants;
}
