// A painted place with depth of its own: its pictures and numbers from public/art/deep/ (scripts/cut-places.py), hung up on a stage.
import { artPath, numbersPath } from '../art.js';
import { LIVING } from '../data/living.js';
import { fidelity } from '../fidelity.js';
import { letGo, pointsOf, unpacked } from '../unpacked.js';
import { solidOf } from './apart.js';
import { reliefMesh, unpackLayer } from './relief.js';

const SWAYS = 0.12; // of the painting's width: so much a wing goes on past its end at least, for an eye that moves to the side
const known = new Map(); // the numbers of the places that were asked for, so nobody fetches them twice

/** -> { horizon, slope, columns, rows, near, behind, aspect, wings }, null where this place has none. near: null where nothing stands near in the painting. wings: { left, right }: pictures that lie over its
 * edges and carry it on (scripts/shape-wings.py), each { from, to, columns, near }, from and to as shares of its width; only where there are some. */
export function bodyNumbers(place) {
    if (!known.has(place)) {
        known.set(place, fetch(numbersPath(`deep/${place}`)).then((answer) => answer.json())
            .then((numbers) => ({ ...numbers, aspect: numbers.columns / numbers.rows })) // the knots of the net are as far apart to the side as down
            .catch(() => { known.delete(place); return null; })); // next time it may be there
    }
    return known.get(place);
}

/**
 * -> the two layers as pictures { near, behind }, with `shaped` also which way they face { nearShape, behindShape } (null where there is none);
 * and the wings, where it has some { left, right, leftShape, rightShape }; with `living` also what moves in them { nearLiving, behindLiving }, where the place has such pictures (data/living.js; like the numbers they belong to `relief`: a hill in another season moves alike) and the device
 * lights its paintings anew; null where the layers are missing. A place in whose painting nothing stands near has no near layer: near and nearShape are null, nothing is loaded for them. relief: the place whose numbers it has, where these are not its own.
 */
export async function bodyPictures(place, shaped = false, relief = place, living = false) {
    const bare = (await bodyNumbers(relief))?.near === null, picture = (layer, ending = '') => (bare && layer === 'near' ? null : unpacked(artPath(`deep/${place}-${layer}${ending}`)));
    const names = ['near', 'behind', ...Object.keys((await bodyNumbers(relief))?.wings ?? {})], shapes = !shaped || fidelity() === 'light' ? [] : names.map((layer) => picture(layer, '-shape')?.catch(() => null) ?? null);
    const layers = names.map((layer) => picture(layer)), moving = !living || fidelity() === 'light' ? [] : (LIVING[relief] ?? []).map(async (layer) => [`${layer}Living`, await unpacked(artPath(`deep/${relief}-${layer}-living`)).catch(() => null)]);
    try {
        const pictures = await Promise.all(layers), forms = await Promise.all(shapes);
        return Object.fromEntries([...names.flatMap((name, i) => [[name, pictures[i]], [`${name}Shape`, forms[i] ?? null]]), ...await Promise.all(moving)]);
    } catch { return null; }
}

/**
 * Puts both layers on a stage; called again it hangs them anew, also after the stage has taken the pictures and their pixels were let go. hung: of hangRelief; eye: where the painter stood; sides: so much of the width
 * goes on past each edge, mirrored; lamps: a picture of what shines on it; front: as in stage.mesh.
 * under(positions): is told the triangles of the far layer, the painted ground among them (under.js), for whoever stands something on it.
 * -> the near things as triangles, only where they are solid (apart.js)
 */
export function hangBody(stage, numbers, { near, behind, nearShape, behindShape, nearLiving = null, behindLiving = null, ...more }, { hung, eye, sides = 0, lamps, front, under }) {
    const { wings = {} } = numbers, far = reliefMesh(numbers, unpackLayer(numbers.behind), hung, eye, { sides: [wings.left ? 0 : sides, wings.right ? 0 : sides] });
    for (const [side, wing] of Object.entries(wings)) {
        const reaches = side === 'left' ? -wing.from : wing.to - 1, past = Math.max(SWAYS, sides - reaches) / (wing.to - wing.from), one = reliefMesh({ ...numbers, columns: wing.columns }, unpackLayer(wing.near), hung, eye, { ...wing, sides: side === 'left' ? [past, 0] : [0, past], holes: true });
        stage.mesh(side, one, more[side], { edges: true, shape: more[`${side}Shape`] });
    }
    under?.(far.positions);
    stage.mesh('behind', far, behind, { back: true, shape: behindShape, living: behindLiving });
    if (lamps) stage.mesh('lamps', far, lamps, { soft: true, glow: true });
    if (!near) return []; // nothing stands near in this painting
    const things = reliefMesh(numbers, unpackLayer(numbers.near), hung, eye, { sides, holes: true });
    stage.mesh('near', things, near, { edges: true, front, shape: nearShape, living: nearLiving });
    return solidOf(things, solidIn(near, numbers));
}

// How solid a picture is around a point: looked up in a copy as small as the net of the place. The copy is kept, so that a place can
// be hung anew after the pixels of its pictures were let go.
const solids = new WeakMap();
function solidIn(picture, { columns, rows }) {
    if (!solids.has(picture)) solids.set(picture, pointsOf([picture], columns, rows));
    const data = solids.get(picture), cell = (share, count) => Math.min(count - 1, Math.floor(share * count));
    return (u, v) => data[(cell(v, rows) * columns + cell(u, columns)) * 4 + 3] / 255;
}

export const letBodyGo = (pictures) => Object.values(pictures).forEach(letGo);

/** Takes a hung body off the stage again: another one of the place hangs there next. Its pictures (those of its lamps may be among them) are given back by the graphics card, too. */
export function unhangBody(stage, pictures) {
    for (const key of ['behind', 'lamps', 'near', 'left', 'right']) stage.remove(key);
    Object.values(pictures).filter(Boolean).forEach(stage.forget);
}
