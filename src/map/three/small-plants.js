// The small plants around the child: tufts and flowers on meadows, ferns in the woods, bushes at their edge and at the walls of houses,
// reeds along the water. Pure. A plant is [x, y, height, cell] as in plants.js.
import { hash } from '../spawn.js';
import { treeSpots } from '../trees.js';
import { signedArea } from './rings.js';
import { STREAM_M } from './scale.js';
import { CELLS } from './sheet-cells.js';

const SPACING_M = 10;
/** So much of the meadow, and of the floor of a wood, has something on it; so many of the spots for a bush have one. */
const MEADOW = 0.5, WOOD = 0.3, LONE_BUSH = 0.14;
/** How tall each of them is, in metres: taller than in nature, or nobody would see them from up here. */
const TALL = { [CELLS.grass]: 2.6, [CELLS.tall]: 2.6, [CELLS.flowers]: 2.4, [CELLS.clover]: 1.7, [CELLS.poppies]: 2.2, [CELLS.bells]: 2.2, [CELLS.fern]: 2.4, [CELLS.reeds]: 3, [CELLS.bush]: 3.4, [CELLS.shrub]: 3, [CELLS.roses]: 3 };
/** The same flowers grow together: one kind to a patch so wide. */
const PATCH_M = 45, FLOWERS = [CELLS.flowers, CELLS.poppies, CELLS.bells, CELLS.clover];

/** The same number for the same place on earth, whatever the frame. */
const numberOf = ({ lat, lon }, salt) => hash(Math.round(lat * 1e6), Math.round(lon * 1e6), salt);
const patchOf = ({ lat, lon }, metres, salt) => hash(Math.floor((lat * 111320) / metres), Math.floor((lon * 74500) / metres), salt);
const BUILT = ['building', 'transportation', 'water', 'waterway'];
const plant = (x, y, cell, grown = 1) => [x, y, TALL[cell] * grown, cell];

/** Calls each(x, y, out: a vector of one metre to the right of the way) every so many metres along a line, near the child only. */
function along(line, step, [cx, cy], radius, each) {
    let rest = step / 2;
    for (let i = 1; i < line.length; i++) {
        const [ax, ay] = line[i - 1], dx = line[i][0] - ax, dy = line[i][1] - ay, long = Math.hypot(dx, dy);
        for (; rest < long; rest += step) {
            const x = ax + (dx * rest) / long, y = ay + (dy * rest) / long;
            if (Math.hypot(x - cx, y - cy) <= radius) each(x, y, [dy / long, -dx / long]);
        }
        rest -= long;
    }
}

const outside = (box, [cx, cy], radius) => box[0] > cx + radius || box[2] < cx - radius || box[1] > cy + radius || box[3] < cy - radius;

/** A bush or flowers at every third stretch of wall or so, this far from it: beyond the strip around the house (ground.js). */
const WALL_FROM_M = 4, WALL_STEP_M = 7, OFF_WALL_M = 2.2;

function atWalls(here, radius, frame, under, houses) {
    const plants = [];
    for (const { box, parts } of houses) {
        if (outside(box, here, radius)) continue;
        for (const [ring] of parts) {
            if (!(ring?.length > 3)) continue;
            const out = signedArea(ring) > 0 ? OFF_WALL_M : -OFF_WALL_M;
            for (let i = 1; i < ring.length; i++) {
                if (Math.hypot(ring[i][0] - ring[i - 1][0], ring[i][1] - ring[i - 1][1]) < WALL_FROM_M) continue;
                along([ring[i - 1], ring[i]], WALL_STEP_M, here, radius, (wx, wy, [nx, ny]) => {
                    const x = wx + nx * out, y = wy + ny * out, place = frame.toPlace(x, y), pick = numberOf(place, 43);
                    if (pick % 5 > 1) return;
                    const [top] = under(place.lat, place.lon) ?? [];
                    if (!top || BUILT.includes(top.layer)) return;
                    plants.push(plant(x, y, [CELLS.flowers, CELLS.bush, CELLS.roses, CELLS.bush, CELLS.shrub][(pick >>> 8) % 5], 0.62 + ((pick >>> 12) % 12) / 34));
                });
            }
        }
    }
    return plants;
}

/** Reeds stand in patches so long, in some of them, a plant every so many metres, just inside the water. */
const REEDS = { patch: 22, share: [2, 5], step: 2.6, inside: 0.7, beyond: 2.5 };

function atWater(here, radius, frame, under, waters) {
    const plants = [], place = (x, y) => frame.toPlace(x, y);
    const layers = (x, y) => { const { lat, lon } = place(x, y); return (under(lat, lon) ?? []).map(({ layer }) => layer); }, top = (x, y) => layers(x, y)[0];
    // a river is told twice, as a line and as an area: the area knows its banks
    const lineOnly = (x, y) => top(x, y) === 'waterway' && !layers(x, y).includes('water');
    const grows = (x, y) => patchOf(place(x, y), REEDS.patch, 47) % REEDS.share[1] < REEDS.share[0];
    const put = (x, y) => { const pick = numberOf(place(x, y), 53); plants.push(plant(x + ((pick % 9) - 4) / 9, y + (((pick >>> 4) % 9) - 4) / 9, CELLS.reeds, 0.75 + ((pick >>> 8) % 10) / 20)); };
    for (const one of waters) {
        if (one.props?.brunnel === 'tunnel' || outside(one.box, here, radius)) continue;
        const wide = one.kind === 'line' ? (STREAM_M[one.class] ?? 2) / 2 : 0;
        for (const part of one.parts) {
            for (const line of one.kind === 'area' ? part : [part]) {
                along(line, REEDS.step, here, radius, (x, y, [nx, ny]) => {
                    if (!grows(x, y)) return;
                    for (const way of [1, -1]) {
                        // land on one side, water on the other: a piece of the map that ends in the middle of a lake has no bank there
                        const at = (off) => [x + nx * way * off, y + ny * way * off];
                        const bank = top(...at(wide + REEDS.beyond));
                        if (!bank || BUILT.includes(bank)) continue;
                        if (one.kind === 'area' ? layers(...at(-REEDS.beyond)).includes('water') : lineOnly(x, y)) put(...at(wide - REEDS.inside));
                    }
                });
            }
        }
    }
    return plants;
}

/**
 * The edge of a wood is closed by bushes and flowers: a spot every so many metres, three of four have one; what lies so far to either side is asked.
 * Often a way runs along the edge: then they stand behind it, so far into the wood.
 */
const EDGE = { step: 5, share: [3, 4], beyond: 4, spread: 3.2, behind: [5.5, 8.5] };
const EDGE_PLANTS = [CELLS.bush, CELLS.shrub, CELLS.bush, CELLS.fern, CELLS.bush, CELLS.shrub, CELLS.roses, CELLS.tall];

function atEdges(here, radius, frame, under, woods) {
    const plants = [], place = (x, y) => frame.toPlace(x, y), what = (x, y) => { const { lat, lon } = place(x, y); return under(lat, lon); };
    const isWood = (things) => things.some((one) => one.layer === 'landcover' && one.class === 'wood');
    for (const one of woods) {
        if (one.class !== 'wood' || one.kind !== 'area' || outside(one.box, here, radius)) continue;
        for (const ring of one.parts.flat()) {
            along(ring, EDGE.step, here, radius, (x, y, [nx, ny]) => {
                const pick = numberOf(place(x, y), 61);
                if (pick % EDGE.share[1] >= EDGE.share[0]) return;
                // wood on one side only: where a piece of the map ends in the middle of a wood there is no edge
                const sides = [1, -1].map((way) => what(x + nx * way * EDGE.beyond, y + ny * way * EDGE.beyond));
                if (sides.some((things) => !things) || isWood(sides[0]) === isWood(sides[1])) return;
                const open = isWood(sides[0]) ? -1 : 1, share = ((pick >>> 6) % 10) / 10, at = (off) => [x + nx * open * off, y + ny * open * off];
                const spot = [(share - 0.35) * EDGE.spread, ...EDGE.behind.map((off) => -off - share)].map(at).find(([px, py]) => !(what(px, py) ?? [{ layer: 'water' }]).some((thing) => BUILT.includes(thing.layer)));
                if (spot) plants.push(plant(...spot, EDGE_PLANTS[(pick >>> 10) % EDGE_PLANTS.length], 1.1 + ((pick >>> 14) % 12) / 14));
            });
        }
    }
    return plants;
}

function onMeadow(spot) {
    if (spot.roll >= MEADOW) return null;
    if (spot.kind === 3 && spot.roll < LONE_BUSH) return CELLS.bush;
    const patch = patchOf(spot, PATCH_M, 59);
    // every other patch is a meadow in flower
    if (spot.kind === 1 || (spot.kind === 2 && patch % 2)) return FLOWERS[(patch >>> 3) % FLOWERS.length];
    return (patch >>> 6) % 3 ? CELLS.grass : CELLS.tall;
}
const inWood = (spot) => (spot.roll < WOOD ? (spot.kind === 1 ? CELLS.shrub : CELLS.fern) : null);

/** under(lat, lon) -> what lies there, the topmost first, or null; of(layer) -> all things of this layer. */
export function smallPlants(center, radius, frame, under, of = () => []) {
    const here = frame.toXY(center.lat, center.lon);
    const plants = [...atWalls(here, radius, frame, under, of('building')), ...atWater(here, radius, frame, under, [...of('water'), ...of('waterway')]), ...atEdges(here, radius, frame, under, of('landcover'))];
    for (const spot of treeSpots(center, radius, SPACING_M)) {
        const [top] = under(spot.lat, spot.lon) ?? [];
        const meadow = top && ((top.layer === 'landcover' && top.class === 'grass') || top.layer === 'park');
        const cell = meadow ? onMeadow(spot) : top?.layer === 'landcover' && top.class === 'wood' ? inWood(spot) : null;
        if (cell !== null) plants.push(plant(...frame.toXY(spot.lat, spot.lon), cell));
    }
    return plants;
}
