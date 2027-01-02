// What is built of the 3D map and in which order: one unit of work after the other, the nearest first – a square
// of ground, a block of houses, a grove. It runs in the worker (view/solid/land-worker.js), so no picture waits for it. Pure.
import { thingsUnder } from '../tiles/ask.js';
import { createKnown, edgesOf } from '../tiles/known.js';
import { groundOf } from './ground.js';
import { bridgesOf } from './bridges.js';
import { landOf } from '../lands.js';
import { BLADES_AGAIN_M, BLADES_M, bladesAround } from './blades.js';
import { blocksOf, raiseBlock } from './houses.js';
import { LANTERNS_AGAIN_M, LANTERNS_M, lanternsAround, lanternsOf } from './lanterns.js';
import { simpleHouse } from './simple-house.js';
import { besideWalls } from './beside-walls.js';
import { besideWays, countedTrees, evenly, grovesOf, isFree, strewnTrees, valleyPlants } from './plants.js';
import { smallPlants } from './small-plants.js';
import { COMING_UP_M, FETCH_M, HOUSES_M, SMALL_PLANTS_M, TREES_M } from './scale.js';
import { signsAround, signsOf } from './signs.js';
import { shadowsOf } from './shadows.js';
import { SQUARE_M, cutSquare, squaresOf } from './squares.js';

export const PIECE_ZOOM = 14, TREE_ZOOM = 15;
/** Added to the distance: ground comes before the houses on it (so far a block reaches from its middle, with a large house at its edge), but those close by do not wait for fields far away; plants after the houses close by. */
const LATER = { ground: -140, small: 60, trees: 150, lanterns: 200 };
/** Plants that follow the child are planted anew when it has walked this far. */
const REPLANT_M = { small: SMALL_PLANTS_M - COMING_UP_M[1], strewn: TREES_M / 5 };
/** After so many metres it is asked anew which street signs are near. */
const SIGNS_AGAIN_M = 50;

const away = ([x0, y0, x1, y1], [x, y]) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(y0 - y, 0, y - y1));

/** A block of houses as it goes to the graphics card: a byte per colour, short indices where they are enough. */
export function packed({ positions, colors, uvs, stands, indices, ...more }) {
    const bytes = new Uint8Array(colors.length);
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.min(255, colors[i] * 255 + 0.5);
    return { ...more, positions, colors: bytes, uvs, stands, indices: stands.length / 2 < 65536 ? Uint16Array.from(indices) : indices };
}

/**
 * counted: whether there is a survey of the trees (else they are strewn). lonely: how far from houses lanterns stand, 1: as in a town (lanterns.js)
 * send(message): something is ready –
 *   { what: 'ground', key, x, y: the lower left corner of the square, mesh }, { what: 'block', key, x, y: its middle, mesh, edging: another one for near by (edging.js), shadow: shadows.js }, { what: 'grove', key, spots: Float32Array of
 *   x, y, height, cell }, { what: 'blades', tufts, leaves: blades.js }, { what: 'signs', list: all street names that are written now (signs.js) }, { what: 'lanterns', spots: all that stand around the child (lanterns.js) }, { what: 'drop', key }: take down what is called so or begins with it and a space.
 */
export function createLand(frame, { counted, lonely = 1 }, send) {
    const pieces = new Map(); // key -> { edges, things: until it is prepared, ground: all of it, squares, blocks: [{ …, key, up }], signs, lanterns: null until they have their places }
    const woods = new Map(); // key -> { edges, things: until they are planted }
    const known = createKnown(frame, PIECE_ZOOM);
    const near = (x, y) => { const at = frame.toPlace(x, y); return known.near(at.lat, at.lon) ?? []; };
    const clearOfWalls = (plants) => besideWalls(plants, (x, y, gap) => known.around('building', x, y, gap), (x, y) => isFree(near(x, y), x, y));
    const under = (lat, lon) => { const things = known.near(lat, lon); return things && thingsUnder(things, ...frame.toXY(lat, lon)); };
    const strewn = { small: { reach: SMALL_PLANTS_M, plants: smallPlants, at: null }, ...(counted ? {} : { strewn: { reach: TREES_M, plants: (...where) => clearOfWalls(strewnTrees(...where)), at: null } }), ...(landOf(frame.anchor).vault ? { valley: { reach: TREES_M, plants: (...where) => clearOfWalls(valleyPlants(...where)), at: null } } : {}) };
    let here = [0, 0], jobs = [], stale = false, signsAt = null, bladesAt = null, lanternsAt = null, lit = 0, shown = '[]', prepared = 0;

    /** Whether a square or a block is to be built now; what is far behind is taken down. */
    function wanted(one, far, reach) {
        if (one.up && far > reach * 1.5) { one.up = false; send({ what: 'drop', key: one.key }); }
        return !one.up && far <= reach;
    }

    /** A list of what is missing, the most urgent last. */
    function plan() {
        stale = false;
        jobs = [];
        for (const [key, piece] of pieces) {
            if (piece.things) {
                jobs.push([away(piece.edges, here) + LATER.ground, () => {
                    piece.ground = groundOf(piece.things);
                    piece.squares = squaresOf(piece.ground, piece.edges).map((square) => ({ ...square, key: `${key} ${square.col}:${square.row}`, up: false }));
                    piece.blocks = blocksOf(piece.things, piece.edges).map((block, i) => ({ ...block, key: `${key} ${i}`, up: false }));
                    piece.streets = piece.things.filter((one) => one.layer === 'transportation');
                    piece.things = null;
                    prepared++;
                    stale = true;
                }]);
            }
            for (const square of piece.squares) {
                const far = away(square.edges, here);
                if (!wanted(square, far, FETCH_M)) continue;
                jobs.push([far + LATER.ground, () => {
                    square.up = true;
                    const mesh = cutSquare(piece.ground, square);
                    if (mesh.indices.length) send({ what: 'ground', key: square.key, x: square.col * SQUARE_M, y: square.row * SQUARE_M, mesh });
                }]);
            }
            for (const block of piece.blocks) {
                const far = Math.hypot(block.x - here[0], block.y - here[1]);
                if (!wanted(block, far, HOUSES_M)) continue;
                jobs.push([far, () => {
                    block.up = true;
                    const { edging, trees, ...houses } = raiseBlock(block, frame), mesh = packed(houses);
                    if (mesh.indices.length) send({ what: 'block', key: block.key, x: block.x, y: block.y, mesh, edging: packed(edging), shadow: shadowsOf([...block.houses, ...block.furniture]), bridges: block.bridges });
                    if (trees.length) send({ what: 'grove', key: `${block.key} trees`, spots: Float32Array.from(trees.flat()) });
                }]);
            }
        }
        for (const piece of pieces.values()) {
            if (piece.lanterns || !piece.streets || away(piece.edges, here) > LANTERNS_M) continue;
            jobs.push([away(piece.edges, here) + LATER.lanterns, () => { piece.lanterns = lanternsOf(piece.streets, known.around, piece.edges, lonely); piece.streets = lanternsAt = null; stale = true; }]);
        }
        if (!lanternsAt) {
            jobs.push([LATER.lanterns + LANTERNS_M, () => {
                lanternsAt = here;
                const spots = lanternsAround([...pieces.values()].flatMap((piece) => piece.lanterns ?? []), ...here);
                if (spots.length || lit) send({ what: 'lanterns', spots });
                lit = spots.length;
            }]);
        }
        for (const [key, wood] of woods) {
            const [left, low, right, top] = wood.edges, { lat, lon } = frame.toPlace((left + right) / 2, (low + top) / 2);
            // where the ways run has to be known first
            if (!wood.things || !known.has(lat, lon)) continue;
            jobs.push([away(wood.edges, here) + LATER.trees, () => {
                const [x0, y0, x1, y1] = wood.edges;
                // the overlap with the neighbour belongs to the neighbour
                const own = countedTrees(wood.things, frame, near).filter(([x, y]) => x >= x0 && x < x1 && y >= y0 && y < y1);
                wood.planted = clearOfWalls(besideWays(own, near));
                bladesAt = null;
                stale = true;
                for (const [name, plants] of grovesOf(wood.planted)) send({ what: 'grove', key: `${key} ${name}`, spots: Float32Array.from(evenly(plants, frame).flat()) });
                wood.things = null;
            }]);
        }
        for (const [key, one] of Object.entries(strewn)) {
            if (one.at) continue;
            jobs.push([key === 'small' ? LATER.small : LATER.trees, () => {
                one.at = here;
                one.planted = one.plants(frame.toPlace(...here), one.reach, frame, under, (layer) => known.of(layer));
                send({ what: 'grove', key, spots: Float32Array.from(evenly(one.planted, frame).flat()) });
            }]);
        }
        if (!bladesAt) {
            jobs.push([LATER.trees + BLADES_M[1], () => {
                bladesAt = here;
                const trees = [...woods.values(), ...(strewn.strewn ? [strewn.strewn] : [])].flatMap((one) => one.planted ?? []);
                send({ what: 'blades', ...bladesAround(frame.toPlace(...here), frame, under, trees) });
            }]);
        }
        if (!signsAt) {
            jobs.push([LATER.small, () => {
                signsAt = here;
                const list = signsAround([...pieces.values()].flatMap((piece) => piece.signs), ...here), now = JSON.stringify(list);
                if (now !== shown) send({ what: 'signs', list });
                shown = now;
            }]);
        }
        jobs.sort((a, b) => b[0] - a[0]);
    }

    return {
        /** names: its named ways, apart from the things. */
        addPiece(tile, things, names) {
            const key = `piece ${tile.x}/${tile.y}`, edges = edgesOf(tile, frame, PIECE_ZOOM);
            known.add(tile, things);
            pieces.set(key, { edges, things, squares: [], blocks: [], signs: signsOf(names, edges, bridgesOf(things, edges)) });
            signsAt = null;
            for (const one of Object.values(strewn)) if (away(edges, here) < one.reach) one.at = null;
            if (away(edges, here) < BLADES_M[1]) bladesAt = null;
            stale = true;
        },
        dropPiece(tile) {
            const key = `piece ${tile.x}/${tile.y}`;
            known.drop(tile);
            if (pieces.delete(key)) { prepared++; send({ what: 'drop', key }); }
            signsAt = lanternsAt = null;
            stale = true;
        },
        addTrees(tile, things) {
            woods.set(`wood ${tile.x}/${tile.y}`, { edges: edgesOf(tile, frame, TREE_ZOOM), things });
            stale = true;
        },
        dropTrees(tile) {
            const key = `wood ${tile.x}/${tile.y}`;
            if (woods.delete(key)) send({ what: 'drop', key });
            stale = true;
        },
        /** The child is at this place now. */
        around(lat, lon) {
            here = frame.toXY(lat, lon);
            if (bladesAt && Math.hypot(bladesAt[0] - here[0], bladesAt[1] - here[1]) > BLADES_AGAIN_M) bladesAt = null;
            if (lanternsAt && Math.hypot(lanternsAt[0] - here[0], lanternsAt[1] - here[1]) > LANTERNS_AGAIN_M) lanternsAt = null;
            if (signsAt && Math.hypot(signsAt[0] - here[0], signsAt[1] - here[1]) > SIGNS_AGAIN_M) signsAt = null;
            for (const [key, one] of Object.entries(strewn)) if (one.at && Math.hypot(one.at[0] - here[0], one.at[1] - here[1]) > REPLANT_M[key]) one.at = null;
            stale = true;
        },
        /** All houses of the pieces that are there as they are seen from far away (simple-house.js), and whether a place lies in one of these pieces. version: another number when there are others. */
        afar() {
            const there = [...pieces.values()].filter((piece) => !piece.things);
            return { real: there.flatMap((piece) => piece.simple ??= piece.blocks.flatMap((block) => block.houses.flatMap((house) => simpleHouse(house, frame)))), known: (x, y) => there.some(({ edges }) => away(edges, [x, y]) === 0) };
        },
        version: () => prepared,
        /** Does the most urgent unit of work. -> false when everything is built */
        step() {
            if (stale) plan();
            const job = jobs.pop();
            job?.[1]();
            return Boolean(job);
        }
    };
}
