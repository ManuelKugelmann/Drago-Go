// Where the light iris of a dragon lies in its paintings. Pure. Places are shares of the cell, y down.
import { IRISES } from '../../../data/dragonIrises.js';
import { IRIS_COLOURS } from '../../../data/dragonIrisColours.js';
import { netOnEye } from '../eyes.js';

/** The picture of an iris is so much larger than the iris: an empty edge round it, wide enough that nothing dark reaches the rim when it is drawn small. */
export const EDGE = 1.4;
/** The iris covers the edge of the painted one. */
const OVER = 1.05;
const PUPIL = 0.25; // half the width of the pupil at rest, a share of half the iris
const STEPS = 20; // so finely it gets wider

/** The kinds of iris that suit this species. */
export const irisesFor = (species) => (Object.hasOwn(IRISES, species) ? Object.keys(IRIS_COLOURS) : []);

/** -> { colour, eyes: { sit: [[x, y, half width, half height, rays?, lean?] …], hungry, stand and sitFar (the far eye), front, heads, quarter } } of this dragon, null: its eyes are as painted */
export const irisOf = ({ species, look }) => (irisesFor(species).includes(look?.iris) ? { colour: look.iris, eyes: IRISES[species] } : null);

/** How wide the pupil is: wider in a good mood. mood: of data/dragonMoods.js */
export const pupilIn = ({ pupil }) => Math.round((PUPIL + pupil) * STEPS) / STEPS;

/** Places in the cell -> places in the picture of the iris. */
export const inIris = (places, [cx, cy, rx, ry, , lean = 0]) => Float32Array.from(places.flatMap(([x, y]) => [0.5 + (x - cx - lean * (y - cy)) / (2 * rx * OVER * EDGE), 0.5 + (y - cy) / (2 * ry * OVER * EDGE)]));

/** A step in the cell -> that step in the picture of the iris. */
export const stepInIris = ([right, down], [, , rx, ry, , lean = 0]) => [(right - lean * down) / (2 * rx * OVER * EDGE), down / (2 * ry * OVER * EDGE)];

/** A net over the picture of the iris alone, for an eye that does not move. -> { shares, triangles } */
export function netOnIris([cx, cy, rx, ry, , lean = 0]) {
    const { shares, triangles } = netOnEye([cx, cy, rx * OVER * EDGE, ry * OVER * EDGE]);
    return { shares: shares.map(([x, y]) => [x + lean * (y - cy), y]), triangles };
}
