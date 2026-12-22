// The houses of a map piece, sorted into square blocks so they can be raised one block after the other, the nearest
// first. Pure.
import { WORLD_COLORS } from '../../data/palette.js';
import { rgbOf } from '../drawn.js';
import { hash } from '../spawn.js';
import { createBuilder } from './builder.js';
import { addHouse, roofChoice } from './house.js';
import { inside, signedArea } from './rings.js';
import { cleanRing } from '../skeletonRoof.js';

export const BLOCK_M = 160;
const WALLS = [WORLD_COLORS.wall, '#f7ecd6', '#eed3ae', '#e9d9c6'].map(rgbOf);
const ROOFS = [WORLD_COLORS.roof, '#c4623f', '#a8553a', '#8c6a55', '#7d8590'].map(rgbOf); // tiles, and a little slate
const TILES = 4;
/** Pointed roofs of towers: mostly slate, some old copper, some tiles. A dome is of old copper. */
const COPPER = rgbOf('#7da394'), SPIRES = [...['#77808c', '#77808c', '#b5573c'].map(rgbOf), COPPER];
/** The roofs of large halls are light, and never green: they would be taken for a lawn. A large dark lid would weigh on the town. */
const LIDS = ['#ece0c6', '#e2d3bd', '#e8cdb0', '#dcd6cf'].map(rgbOf);

const LID_FROM_M2 = 2500;

/** The colours mappers write as words. */
const NAMED = { white: '#ffffff', grey: '#a9a9a6', gray: '#a9a9a6', silver: '#c4c6c8', black: '#4a4745', beige: '#ead9b8', cream: '#fff3d0', yellow: '#f2d472', ochre: '#d9a441', orange: '#e59a52', red: '#c25b45', maroon: '#8d4038', brown: '#9b6b4a', tan: '#d3b48c', pink: '#eebdb8', green: '#8fb28a', blue: '#86a9c6' };

/** The wall of a house: where the map knows its real colour, that one – softened, so it fits the painted town: never dark, and never glaring white. */
export function wallOf(colour, plain) {
    const hex = NAMED[colour] ?? (/^#[0-9a-f]{6}$/i.test(colour) ? colour : null);
    return hex ? rgbOf(hex).map((part, i) => plain[i] * 0.35 + (0.25 + part * 0.62) * 0.65) : plain;
}

/**
 * How high a house is built. Low ones as they are; what is taller is pressed down, or the streets of a city, the
 * dragons and the child would vanish behind it. A church tower is still the tallest thing around.
 */
export const raised = (metres) => (metres <= 8 ? metres : Math.min(32, 8 + (metres - 8) * 0.3));

/** What the map says of a building whose height nobody has told. */
const HEIGHT_UNKNOWN_M = 5;
/** So many metres of ways run over the roof of an underground building; only large ones are asked. */
const OVER_M = 30, STEP_M = 3, UNDERGROUND_FROM_M2 = 250;
const INDOORS = new Set(['corridor', 'platform', 'steps']);

/** Points along the ways one can walk or drive on under the open sky, STEP_M apart. */
function openWays(things) {
    const points = [];
    for (const { layer, kind, class: type, props, parts } of things) {
        if (layer !== 'transportation' || kind !== 'line' || props.brunnel || type === 'rail' || type === 'transit' || INDOORS.has(props.subclass)) continue;
        for (const line of parts) {
            for (let i = 1; i < line.length; i++) {
                const [ax, ay] = line[i - 1], dx = line[i][0] - ax, dy = line[i][1] - ay, length = Math.hypot(dx, dy);
                for (let s = STEP_M / 2; s < length; s += STEP_M) points.push([ax + (dx * s) / length, ay + (dy * s) / length]);
            }
        }
    }
    return points;
}

/** Whether a building lies under the ground (a station, a garage): people walk over it. The map does not say so itself. */
function underground([ring, ...holes], ways) {
    if (Math.abs(signedArea(ring)) < UNDERGROUND_FROM_M2) return false;
    const xs = ring.map((p) => p[0]), ys = ring.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    let over = 0;
    for (const [x, y] of ways) if (x > x0 && x < x1 && y > y0 && y < y1 && inside(x, y, ring) && !holes.some((hole) => inside(x, y, hole))) over += STEP_M;
    return over >= OVER_M;
}

/** Up to this height a part with nothing under it is an archway or a roof on posts. */
const ARCHWAY_M = 5;
const middle = (ring) => [0, 1].map((k) => (Math.min(...ring.map((p) => p[k])) + Math.max(...ring.map((p) => p[k]))) / 2);

/**
 * Where a house stands: in its own middle. A part above the ground (a tower top, an upper floor) stands where the part under
 * it does, or a slope would tear the two apart. Where only the top of a building is drawn as a part, there is none; then its
 * walls go down to the ground, or it would float. outlines: the outer rings of buildings that are drawn in parts.
 */
function settle(houses, outlines) {
    for (const house of houses) house.stand = middle(house.rings[0]);
    for (const part of houses.filter((one) => one.base > 0).sort((a, b) => a.base - b.base)) {
        const [x, y] = part.stand;
        let nearest = Infinity;
        for (const under of houses) {
            const off = Math.abs(under.height - part.base);
            if (under.base >= part.base || off >= nearest || !inside(x, y, under.rings[0])) continue;
            nearest = off;
            part.stand = under.stand;
        }
        if (nearest === Infinity && part.base > ARCHWAY_M && outlines.some((ring) => inside(x, y, ring))) part.base = 0;
    }
}

/** A church tower or one of a town wall: tall, slender, as wide as deep. Heights as they are built here (raised). */
const TOWER = { height: 12, slender: 1.5, minArea: 9, maxArea: 170, compact: 0.5 };
/** What stands on a tower is a further storey of it from this share of its width on. */
const STOREY = 0.4;
/** A wide round one has an onion dome, as so often in Bavaria. */
const DOME = { corners: 7, minArea: 60, maxArea: 260 };

/** Marks the towers with `top`, 'spire' or 'dome': the topmost part of each, the map itself knows nothing of their roofs. */
function crown(houses) {
    for (const house of houses) {
        if (house.height < TOWER.height || house.rings.length > 1) continue;
        const [ring] = house.rings, area = Math.abs(signedArea(ring)), [x, y] = middle(ring), round = Math.max(...ring.map((p) => Math.hypot(p[0] - x, p[1] - y)));
        const dome = cleanRing(ring).length >= DOME.corners && area >= DOME.minArea;
        if (area < TOWER.minArea || area > (dome ? DOME : TOWER).maxArea || house.height < TOWER.slender * Math.sqrt(area) || area < TOWER.compact * Math.PI * round * round) continue;
        // a ball, a cross or a slim lantern on top is no further storey
        const topmost = !houses.some((other) => other.height > house.height && inside(...middle(other.rings[0]), ring) && Math.abs(signedArea(other.rings[0])) >= area * STOREY);
        if (topmost) house.top = dome ? 'dome' : 'spire';
    }
}

/** things: of one piece; piece: its edges [x0, y0, x1, y1]. -> [{ x, y (its middle), houses: [{ rings, height, base, colour, stand, top }] }] */
export function blocksOf(things, piece) {
    const blocks = new Map();
    let ways = null;
    for (const thing of things) {
        if (thing.layer !== 'building' || thing.kind !== 'area' || thing.props.hide_3d) continue;
        const height = Number(thing.props.render_height) || 5, base = Number(thing.props.render_min_height) || 0;
        // the pieces pack the houses of a street into a few shapes: every single house counts
        for (const rings of thing.parts) {
            if (!(rings[0]?.length >= 3)) continue;
            const [x, y] = rings[0][0];
            // the overlap with the neighbour belongs to the neighbour
            if (x < piece[0] || y < piece[1] || x >= piece[2] || y >= piece[3]) continue;
            if (height === HEIGHT_UNKNOWN_M && !base && underground(rings, ways ??= openWays(things))) continue;
            const col = Math.floor((x - piece[0]) / BLOCK_M), row = Math.floor((y - piece[1]) / BLOCK_M), key = `${col}:${row}`;
            if (!blocks.has(key)) blocks.set(key, { x: piece[0] + (col + 0.5) * BLOCK_M, y: piece[1] + (row + 0.5) * BLOCK_M, houses: [] });
            blocks.get(key).houses.push({ rings, height: raised(height), base: raised(base), colour: thing.props.colour });
        }
    }
    const all = [...blocks.values()];
    const houses = all.flatMap((block) => block.houses);
    crown(houses);
    settle(houses, things.filter((thing) => thing.layer === 'building' && thing.props.hide_3d).flatMap((thing) => thing.parts.map((rings) => rings[0] ?? [])));
    return all;
}

/**
 * One block as a mesh, with one thing more: stands, the place x, y for every corner where its house stands. The land there is
 * its floor (view/solid/materials.js). The same house looks the same every time: a number made of its place on earth decides.
 */
export function raiseBlock(block, frame) {
    const builder = createBuilder({ colors: true, surfaces: true }), stands = [];
    for (const { rings: [ring, ...holes], height, base, colour, stand, top } of block.houses) {
        const { lat, lon } = frame.toPlace(...ring[0]);
        const pick = hash(Math.round(lon * 1e5), Math.round(lat * 1e5), 31);
        const { kind, tone } = roofChoice(pick, ROOFS);
        // two towers of one church have the same roof
        const spire = SPIRES[hash(Math.round(lon * 700), Math.round(lat * 1000), 37) % SPIRES.length];
        const wall = wallOf(colour, WALLS[(pick >>> 16) % WALLS.length]);
        // a flat roof is tiled like the sloped ones, only a hall gets a light lid
        const hall = Math.abs(signedArea(ring)) > LID_FROM_M2;
        addHouse(builder, ring, holes, height, base, { wall, roof: top === 'dome' ? COPPER : top ? spire : tone, top: hall ? LIDS[(pick >>> 20) % LIDS.length] : ROOFS[(pick >>> 20) % TILES] }, top ?? kind);
        while (stands.length < builder.count * 2) stands.push(...stand);
    }
    return { ...builder.mesh(), stands: Float32Array.from(stands) };
}
