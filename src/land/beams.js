// Beams from point to point in the land, beside what is built in cells: where one may lie, what it costs, whether all that hangs together holds,
// what comes away with one, where the dragon walks on them, and where a piece that is built in a cell holds on one. Pure. Beams are stored in land.beams (joints.js).
// Whether they hold is tried out with the weights and springs of the bridges (games/builder/truss.js): nothing is built that would fall.
import { MATERIALS } from '../care/materials.js';
import { BEAMS } from '../data/land.js';
import { STEP, createTruss, stepTruss } from '../games/builder/truss.js';
import { cellAt, isFree, isGround } from './cells.js';
import { beamOf, longOf, pointOf, sameJoint } from './joints.js';

const name = ([x, y]) => `${x},${y}`;
const ends = ({ a, b }) => [a, b];
const isFlat = ({ a, b }) => a[1] === b[1];

/** The joint a finger means in a cell: in ground that was tapped it lies on top of it; null inside the ground. */
export function jointAt(ground, land, [x, y]) {
    if (!isGround(cellAt(ground, land, x, y))) return [x, y];
    return isGround(cellAt(ground, land, x, y - 1)) ? null : [x, y - 1];
}
/** Whether a joint rests: on ground or on something built under it, or in a wall that was built round it. */
export const rests = (ground, land, [x, y]) => isGround(cellAt(ground, land, x, y + 1)) || isGround(cellAt(ground, land, x, y));

/** What a beam costs, as a whole purse: a piece of wood for every BEAMS.each cells of it that were begun. */
export const beamPrice = (beam) => Object.fromEntries(MATERIALS.map((material) => [material, material === 'wood' ? Math.ceil(longOf(beam) / BEAMS.each - 1e-9) : 0]));

/** Whether a beam would go through ground or something built: tried a little over its line, so one may lie on the ground. */
function blocked(ground, land, beam) {
    const [from, to] = ends(beam).map(pointOf), steps = Math.ceil(longOf(beam) * 4);
    for (let n = 1; n < steps; n++) {
        const x = from[0] + ((to[0] - from[0]) * n) / steps, y = from[1] + ((to[1] - from[1]) * n) / steps - 0.05;
        if (isGround(cellAt(ground, land, Math.floor(x), Math.floor(y)))) return true;
    }
    return false;
}

/** The beams that hang together with one: through joints that do not rest. What rests passes nothing on. */
function together(ground, land, beams, first) {
    const group = [first], free = (end) => !rests(ground, land, end);
    for (let n = 0; n < group.length; n++) {
        for (const end of ends(group[n]).filter(free)) {
            for (const other of beams) if (!group.includes(other) && ends(other).some((theirs) => sameJoint(theirs, end))) group.push(other);
        }
    }
    return group;
}

/**
 * Whether beams that hang together hold: under their own weight, and with the dragon in the middle of one flat beam after the other.
 * Nothing may break, and no joint may give way by more than BEAMS.sag.
 */
export function holds(ground, land, beams) {
    const places = new Map(), nodes = [];
    const nodeOf = (end) => {
        if (!places.has(name(end))) { const [x, y] = pointOf(end); places.set(name(end), nodes.length); nodes.push({ x, y: -y, fixed: rests(ground, land, end) }); }
        return places.get(name(end));
    };
    const bars = beams.map((beam, id) => ({ id, a: nodeOf(beam.a), b: nodeOf(beam.b), flat: isFlat(beam) }));
    if (!nodes.some(({ fixed }) => fixed)) return false;
    const flats = bars.filter(({ flat }) => flat);
    return (flats.length ? flats : [null]).every((walked) => {
        const truss = createTruss({ nodes, bars: bars.map(({ id, a, b }) => ({ id, a, b, kind: id === walked?.id ? 'plank' : 'strut' })) });
        const loads = walked ? [{ x: (nodes[walked.a].x + nodes[walked.b].x) / 2, weight: 1 }] : [];
        for (let time = 0; time < BEAMS.settle; time += STEP) {
            if (stepTruss(truss, loads) || truss.nodes.some((node) => Math.hypot(node.x - node.x0, node.y - node.y0) > BEAMS.sag)) return false;
        }
        return true;
    });
}

/**
 * A beam from one cell to another, as the finger drew it.
 * -> { beam, long, price } where it may lie, else { beam: the one that was meant or null, why: a key of BEAM_WORDS (data/land.js) }.
 * tried: false while the finger is still down: then it is not tried out whether it holds.
 */
export function beamPlan(ground, land, from, to, tried = true) {
    const [p, q] = [jointAt(ground, land, from), jointAt(ground, land, to)];
    if (!p || !q || sameJoint(p, q)) return { beam: null, why: 'drag' };
    const beam = beamOf(p, q), long = longOf(beam), { beams } = land;
    const held = (end) => rests(ground, land, end) || beams.some((other) => ends(other).some((theirs) => sameJoint(theirs, end)));
    const why = long > BEAMS.most ? 'far'
        : beams.some((other) => sameJoint(other.a, beam.a) && sameJoint(other.b, beam.b)) ? 'twice'
        : blocked(ground, land, beam) ? 'through'
        : !ends(beam).some(held) ? 'loose'
        : tried && !holds(ground, land, together(ground, land, [...beams, beam], beam)) ? 'falls' : null;
    return why ? { beam, why } : { beam, long, price: beamPrice(beam) };
}

export const withBeam = (land, beam) => ({ ...land, beams: [...land.beams, beam] });

/**
 * A beam is taken down: with it comes all that hung on it and holds no longer. Nothing falls: every piece of wood comes back.
 * -> { land, gone: the beams that came away, back: materials }
 */
export function withoutBeam(ground, land, beam) {
    const mates = together(ground, land, land.beams, beam).filter((one) => one !== beam), gone = [beam];
    let left = land.beams.filter((one) => one !== beam);
    for (const mate of mates) {
        if (gone.includes(mate)) continue;
        const group = together(ground, land, left, mate);
        if (holds(ground, land, group)) continue;
        gone.push(...group);
        left = left.filter((one) => !group.includes(one));
    }
    const back = Object.fromEntries(MATERIALS.map((material) => [material, gone.reduce((sum, one) => sum + beamPrice(one)[material], 0)]));
    return { land: { ...land, beams: left }, gone, back };
}

/** The beam a tap of the shovel on a cell means: only where the cell holds nothing else, so what is built on a beam, and the ground beside one, go first. */
export const beamTapped = (ground, land, [x, y]) => (isFree(cellAt(ground, land, x, y)) ? beamNear(land.beams, [x + 0.5, y + 0.5]) : null);
/** The beam that lies nearest to a point of the land (cells), nearer than BEAMS.grip; or null. */
export function beamNear(beams, [x, y]) {
    let best = null, least = BEAMS.grip;
    for (const beam of beams) {
        const [[ax, ay], [bx, by]] = ends(beam).map(pointOf), along = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / longOf(beam) ** 2));
        const far = Math.hypot(x - ax - (bx - ax) * along, y - ay - (by - ay) * along);
        if (far < least) { least = far; best = beam; }
    }
    return best;
}

const floors = new WeakMap(), feet = new WeakMap(), ways = new WeakMap(); // of a list of beams: every cell on whose floor a flat one lies, every cell of ground under a joint, every cell one goes through
function listed(kept, beams, cellsOf) {
    let cells = kept.get(beams);
    if (!cells) { cells = new Set(beams.flatMap(cellsOf).map(name)); kept.set(beams, cells); }
    return cells;
}
const floorOf = (beam) => (isFlat(beam) ? Array.from({ length: beam.b[0] - beam.a[0] + 1 }, (_, n) => [beam.a[0] + n, beam.a[1]]) : []);
/** Whether a flat beam lies on the floor of a cell: it bears whoever walks there, as ground does. */
export const beamUnder = (beams, x, y) => listed(floors, beams, floorOf).has(name([x, y]));
/** Whether a cell of ground bears a joint: it is not dug away from under it. */
export const bearsBeam = (beams, x, y) => listed(feet, beams, (beam) => ends(beam).map(([u, v]) => [u, v + 1])).has(name([x, y]));
/** The cells a beam goes through, and those on whose floor it lies: tried a little over its line, as in blocked(). */
function wayOf(beam) {
    const [from, to] = ends(beam).map(pointOf), steps = Math.ceil(longOf(beam) * 8), cells = new Map();
    for (let n = 0; n <= steps; n++) {
        const cell = [Math.floor(from[0] + ((to[0] - from[0]) * n) / steps), Math.floor(from[1] + ((to[1] - from[1]) * n) / steps - 0.05)];
        cells.set(name(cell), cell);
    }
    return [...cells.values()];
}
/** Whether a beam goes through a cell, or lies on its floor: a piece that is set there holds on the beam. */
export const beamHolds = (beams, x, y) => listed(ways, beams, wayOf).has(name([x, y]));
/** How many cells higher than the floor a foot stands at x in the row y: on a beam that lies there. */
export const beamRise = (beams, x, y) => (beamUnder(beams, Math.floor(x), y) ? BEAMS.wide / 2 : 0);
