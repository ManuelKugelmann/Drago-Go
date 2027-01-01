// The houses of a map piece, sorted into square blocks so they can be raised one block after the other, the nearest
// first. Pure.
import { WORLD_COLORS } from '../../data/palette.js';
import { rgbOf } from '../drawn.js';
import { cleanRing } from '../skeletonRoof.js';
import { hash } from '../spawn.js';
import { inPolygon } from '../tiles/ask.js';
import { createBuilder } from './builder.js';
import { strips } from './edge-strips.js';
import { addEdging } from './edging.js';
import { facadeOf } from './facades.js';
import { placeAt } from './box.js';
import { addBridge, bridgesOf } from './bridges.js';
import { addChimneys } from './chimneys.js';
import { SLOPED, addHouse, roofChoice } from './house.js';
import { crownTowers, liftTowers, markChurches } from './churches.js';
import { inside, middle, signedArea, wound } from './rings.js';
import { raised } from './scale.js';
import { addSquareThing, treeOf } from './square-things.js';
import { SURFACE, WINDOW_M } from './surfaces.js';
import { surveyRoof } from './survey.js';
import { dropInner } from './within.js';

export const BLOCK_M = 160;
/** The walls of churches. */
const WALLS = [WORLD_COLORS.wall, '#f7ecd6', '#eed3ae', '#e9d9c6'].map(rgbOf);
export const ROOFS = ['#e58f55', '#d57f4d', '#bf6a47', '#a87150', '#6d8090'].map(rgbOf); // tiles in the tan of the title picture's village, and a little grey slate
const TILES = 4;
/** Pointed roofs of towers: mostly slate, some old copper, some tiles. A dome is of old copper. */
const COPPER = rgbOf('#7da394'), SPIRES = [...['#77808c', '#77808c', '#b5573c'].map(rgbOf), COPPER];
/** The roofs of large halls are light, and never green: they would be taken for a lawn. A large dark lid would weigh on the town. */
const LIDS = ['#cdbd97', '#c2b18c', '#cdac84', '#b9b6a2'].map(rgbOf);

/** A shed has straight edges. */
const EDGED_FROM_M2 = 20;
/** A hut in a garden has no chimney. */
const HEATED_FROM_M2 = 45;
const LID_FROM_M2 = 2500;
/** A house with a flat roof is a small castle from this area on, a measured part of one only if it is larger and no low hall (that leaves about as many as before), with pointed roofs in one of these colours. */
const CASTLE_FROM_M2 = 160, MEASURED_CASTLE = { area: 400, wall: 4 }, POINTED = ['#5f809a', '#c9683f', '#5b8f82', '#7d6d8f', '#c98246'].map(rgbOf);
export const TERRACE = rgbOf('#cdbf9f');

/** The colours mappers write as words. */
const NAMED = { white: '#ffffff', grey: '#a9a9a6', gray: '#a9a9a6', silver: '#c4c6c8', black: '#4a4745', beige: '#ead9b8', cream: '#fff3d0', yellow: '#f2d472', ochre: '#d9a441', orange: '#e59a52', red: '#c25b45', maroon: '#8d4038', brown: '#9b6b4a', tan: '#d3b48c', pink: '#eebdb8', green: '#8fb28a', blue: '#86a9c6' };

/** The wall of a house: where the map knows its real colour, that one – softened, so it fits the painted town: never dark, and never glaring white. */
export function wallOf(colour, plain) {
    const hex = NAMED[colour] ?? (/^#[0-9a-f]{6}$/i.test(colour) ? colour : null);
    return hex ? rgbOf(hex).map((part, i) => plain[i] * 0.35 + (0.25 + part * 0.62) * 0.65) : plain;
}

/** Walls are whole storeys high, or their painted windows would be stretched. Only what is lower than a door stays as it is. */
export const storeyed = (metres) => (metres < WINDOW_M * 0.6 ? metres : Math.max(1, Math.round(metres / WINDOW_M)) * WINDOW_M);

/** height: as built, of the walls. */
const floorsOf = (height) => Math.round(storeyed(height) / WINDOW_M);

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

/** Large houses on such land have flat roofs – unless people live there, too: then it is an old town. */
const MODERN = new Set(['school', 'education', 'kindergarten', 'college', 'university', 'hospital', 'retail', 'commercial', 'industrial', 'garages', 'railway', 'stadium', 'military']);

/** Marks the large houses that are `modern`. */
function markModern(houses, things) {
    const land = things.filter((thing) => thing.layer === 'landuse' && thing.kind === 'area' && (thing.class === 'residential' || MODERN.has(thing.class)));
    for (const house of houses) {
        if (Math.abs(signedArea(house.rings[0])) <= SLOPED.large) continue;
        const [x, y] = middle(house.rings[0]), on = land.filter(({ box, parts }) => x >= box[0] && x <= box[2] && y >= box[1] && y <= box[3] && parts.some((rings) => inPolygon(x, y, rings)));
        house.modern = on.length > 0 && on.every((one) => one.class !== 'residential');
    }
}

/** A large house in a town whose height nobody has told is as high as those around it; in a village it stays low. Heights as built. */
const TOWN = { minArea: 250, near: 80, neighbours: 6, height: 8 };

function guessHeights(houses) {
    const cells = new Map(), key = (x, y) => `${Math.floor(x / TOWN.near)}:${Math.floor(y / TOWN.near)}`;
    for (const house of houses) {
        if (house.height === HEIGHT_UNKNOWN_M || house.base || house.top) continue;
        const at = middle(house.rings[0]), cell = key(...at);
        if (!cells.has(cell)) cells.set(cell, []);
        cells.get(cell).push([...at, house.height]);
    }
    for (const house of houses) {
        if (house.height !== HEIGHT_UNKNOWN_M || house.base || house.church || house.modern || Math.abs(signedArea(house.rings[0])) < TOWN.minArea) continue;
        const [x, y] = middle(house.rings[0]), heights = [];
        for (let i = -1; i <= 1; i++) for (let k = -1; k <= 1; k++) for (const [nx, ny, height] of cells.get(key(x + i * TOWN.near, y + k * TOWN.near)) ?? []) if (Math.hypot(nx - x, ny - y) < TOWN.near) heights.push(height);
        const usual = heights.sort((a, b) => a - b)[heights.length >> 1];
        if (heights.length >= TOWN.neighbours && usual >= TOWN.height) house.height = usual;
    }
}

/** Up to this height a part with nothing under it is an archway or a roof on posts. */
const ARCHWAY_M = 5;

/**
 * Where a house stands: in its own middle. A part above the ground (a tower top, an upper floor) stands where the part under
 * it does, or a slope would tear the two apart. Where only the top of a building is drawn as a part, there is none; then its
 * walls go down to the ground, or it would float. outlines: the rings of buildings that are drawn in parts.
 */
function settle(houses, outlines) {
    for (const house of houses) house.stand = house.survey?.like ?? middle(house.rings[0]);
    for (const part of houses.filter((one) => one.base > 0).sort((a, b) => a.base - b.base)) {
        const [x, y] = part.stand;
        let nearest = Infinity;
        for (const under of houses) {
            const off = Math.abs(under.height - part.base);
            if (under.base >= part.base || off >= nearest || !inside(x, y, under.rings[0])) continue;
            nearest = off;
            part.stand = under.stand;
        }
        if (nearest === Infinity && part.base > ARCHWAY_M && outlines.some(([ring]) => inside(x, y, ring))) part.base = 0;
    }
}

/** A place inside the piece, the nearest to this one. */
const within = ([x, y], [x0, y0, x1, y1]) => [Math.min(Math.max(x, x0), x1 - 1), Math.min(Math.max(y, y0), y1 - 1)];

/** things: of one piece; piece: its edges [x0, y0, x1, y1]. -> [{ x, y (its middle), houses: [{ rings, height, base, colour, stand, survey (tiles/house-rows.js), modern, top, church, guessed, lean, eaves }] (the last five: churches.js), bridges: bridges.js, furniture: square-life.js }] */
export function blocksOf(things, piece) {
    const blocks = new Map(), blockAt = (x, y) => {
        const col = Math.floor((x - piece[0]) / BLOCK_M), row = Math.floor((y - piece[1]) / BLOCK_M), key = `${col}:${row}`;
        if (!blocks.has(key)) blocks.set(key, { x: piece[0] + (col + 0.5) * BLOCK_M, y: piece[1] + (row + 0.5) * BLOCK_M, houses: [], bridges: [], furniture: [] });
        return blocks.get(key);
    };
    let ways = null;
    for (const thing of things) {
        if (thing.layer !== 'building' || thing.kind !== 'area' || thing.props.hide_3d) continue;
        if (thing.props.thing) { const at = middle(thing.parts[0][0]); blockAt(...at).furniture.push({ rings: thing.parts[0], height: thing.props.render_height, at, ...thing.props }); continue; }
        const { survey } = thing.props;
        if (survey) { blockAt(...within(survey.like, piece)).houses.push({ rings: thing.parts[0], height: raised(survey.wall), base: 0, colour: thing.props.colour, survey }); continue; }
        const height = Number(thing.props.render_height) || HEIGHT_UNKNOWN_M, base = Number(thing.props.render_min_height) || 0;
        for (const rings of thing.parts) {
            if (!(rings[0]?.length >= 3)) continue;
            const [x, y] = rings[0][0];
            // the overlap with the neighbour belongs to the neighbour
            if (x < piece[0] || y < piece[1] || x >= piece[2] || y >= piece[3]) continue;
            if (height === HEIGHT_UNKNOWN_M && !base && underground(rings, ways ??= openWays(things))) continue;
            blockAt(x, y).houses.push({ rings, height: raised(height), base: raised(base), colour: thing.props.colour });
        }
    }
    for (const bridge of bridgesOf(things, piece)) blockAt(...bridge.line[0]).bridges.push(bridge);
    const all = [...blocks.values()];
    // what has been measured needs no guess: no tower, no church, no other height
    const houses = all.flatMap((block) => block.houses), guessed = houses.filter((house) => !house.survey);
    const outlines = things.filter((thing) => thing.layer === 'building' && thing.kind === 'area' && thing.props.hide_3d).flatMap((thing) => thing.parts).filter(([ring]) => ring?.length >= 3);
    markModern(houses, things);
    crownTowers(guessed);
    settle(houses, outlines);
    for (const { hall, tower } of markChurches(guessed, things, outlines, HEIGHT_UNKNOWN_M)) all.find((block) => block.houses.includes(hall)).houses.push(tower);
    guessHeights(houses);
    dropInner(guessed, storeyed);
    for (const block of all) block.houses = block.houses.filter((house) => !house.gone);
    liftTowers(all.flatMap((block) => block.houses));
    return all;
}

/** What a tower ends in, by its `top`. */
export const isTower = (top) => top === 'spire' || top === 'dome' || top === 'temple';

/**
 * How a house of a block is dressed: drawn from a number made of its place on earth, so it looks the same every time and from every distance.
 * -> { pick: that number, area, kind and tone: its roof, top: what its tower ends in, spire, castle: the colour of its pointed roofs or null, face: its walls (facades.js), lid: the colour of a flat roof, deck }
 */
export function dressOf({ rings: [ring], height, base, colour, survey, top: told, church, guessed }, frame) {
    // the parts of a church look alike, and those of a surveyed house
    const numberAt = ({ lat, lon }) => hash(Math.round(lon * 1e5), Math.round(lat * 1e5), 31), place = frame.toPlace(...(church ?? survey?.like ?? ring[0])), { lat, lon } = place, pick = numberAt(place);
    // a row of houses has one roof
    const { kind, tone } = roofChoice(survey ? numberAt(frame.toPlace(...survey.row)) : pick, ROOFS);
    // more than half of the churches have a tower as of an old temple
    const top = church && (told === 'spire' || told === 'dome') && (pick >>> 4) % 5 < 3 ? 'temple' : guessed && pick % 2 ? 'dome' : told, area = Math.abs(signedArea(ring));
    const face = church ? { wall: WALLS[(pick >>> 16) % WALLS.length] } : facadeOf(pick, { lat, colour, ...(survey ? { area: survey.area, floors: floorsOf(survey.high) } : { area, floors: floorsOf(height) }) }), pale = LIDS[(pick >>> 20) % LIDS.length];
    return {
        // the flat middle of a measured roof is tiled like its slopes
        pick, area, kind, tone, top, deck: survey ? tone : pale,
        // two towers side by side have the same roof
        spire: top === 'dome' ? COPPER : SPIRES[(church ? pick >>> 12 : hash(Math.round(lon * 700), Math.round(lat * 1000), 37)) % SPIRES.length],
        castle: !church && !top && !base && (survey ? area >= MEASURED_CASTLE.area && survey.wall >= MEASURED_CASTLE.wall : area >= CASTLE_FROM_M2) ? POINTED[(pick >>> 9) % POINTED.length] : null,
        face: { ...face, wall: wallOf(colour, face.wall) },
        // a flat roof is tiled like the sloped ones, only a hall gets a light lid
        lid: church ? tone : area > LID_FROM_M2 ? pale : ROOFS[(pick >>> 20) % TILES]
    };
}

/** So far from its wall another part of the same house leaves no room for a gutter, metres. */
const TIGHT_M = 1;
/** -> tight(a, b, out): does another part of this house stand close before the middle of this wall? */
function tightAt({ survey }, houses) {
    const others = survey ? houses.filter((one) => one.survey?.like === survey.like) : [];
    return others.length > 1 ? ([ax, ay], [bx, by], [ox, oy]) => others.some(({ rings: [ring] }) => inside((ax + bx) / 2 + ox * TIGHT_M, (ay + by) / 2 + oy * TIGHT_M, ring)) : () => false;
}

/**
 * One block as a mesh, with one thing more: stands, the place x, y for every corner where its house stands. The land there is
 * its floor (view/solid/materials.js). edging: what hangs over its edges and grows at its foot (edging.js), a mesh of the same kind. The same house looks the same every time: a number made of its place on earth decides.
 */
export function raiseBlock(block, frame) {
    const builder = createBuilder({ colors: true, surfaces: true, marks: true }), stands = [], edging = createBuilder({ colors: true }), edges = [], under = (x, y) => edges.push(x, y), strip = strips(edging, under);
    const hang = (vines, floor) => vines.forEach(({ upper, lower, long, at, light }) => strip('ivy', upper, lower, long, at, [light / 2, light / 2, light / 2], floor));
    for (const house of block.houses) {
        const { rings: [ring, ...holes], height, base, stand, survey, modern, church, lean, eaves } = house, { pick, area, kind, tone, top, spire, castle, face, lid, deck } = dressOf(house, frame);
        // the tip of a tower is as high as it is told; what stands on something begins where that ends
        const wall = church || top ? height : storeyed(height), foot = church ? base : storeyed(base);
        const vines = [], roof = addHouse(builder, ring, holes, wall, foot, { ...face, castle, life: church || top ? null : pick, vines, roof: isTower(top) ? spire : tone, top: castle ? TERRACE : lid, deck, church: Boolean(church), modern, lean, eaves, measured: survey?.roof && surveyRoof(survey.roof), tiles: top !== 'dome' && (pick >>> 5) % 3 === 0 ? SURFACE.shingles : SURFACE.tiles }, survey ? 'flat' : top ?? kind);
        if (roof && !church && area >= HEATED_FROM_M2) addChimneys(builder, roof, pick);
        while (stands.length < builder.count * 2) stands.push(...stand);
        const outline = wound(cleanRing(ring), true);
        if (outline.length >= 3 && area >= EDGED_FROM_M2) addEdging(edging, { outline, tight: tightAt(house, block.houses), roof, tone, wall: foot ? 0 : wall, floor: stand, pick }, under);
        hang(vines, stand);
    }
    for (const { thing, at, turn, pick } of block.furniture ?? []) {
        const vines = [];
        addSquareThing(builder, thing, placeAt(at, turn), pick, vines);
        hang(vines, at);
        while (stands.length < builder.count * 2) stands.push(...at);
    }
    for (const bridge of block.bridges ?? []) addBridge(builder, bridge, (x, y) => stands.push(x, y));
    return { ...builder.mesh(), stands: Float32Array.from(stands), trees: (block.furniture ?? []).map(treeOf).filter(Boolean), edging: { ...edging.mesh(), stands: Float32Array.from(edges) } };
}
