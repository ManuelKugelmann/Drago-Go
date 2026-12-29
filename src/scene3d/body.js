// A painted place with depth of its own: its pictures and numbers from public/art/deep/ (scripts/cut-places.py), hung up on a stage.
import { artPath, numbersPath } from '../art.js';
import { fidelity } from '../fidelity.js';
import { letGo, pointsOf, unpacked } from '../unpacked.js';
import { solidOf } from './apart.js';
import { reliefMesh, unpackLayer } from './relief.js';

const known = new Map(); // the numbers of the places that were asked for, so nobody fetches them twice

/** -> { horizon, slope, columns, rows, near, behind, aspect }, null where this place has none. near: null where nothing stands near in the painting. */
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
 * null where the layers are missing. A place in whose painting nothing stands near has no near layer: near and nearShape are null, nothing is loaded for them. relief: the place whose numbers it has, where these are not its own.
 */
export async function bodyPictures(place, shaped = false, relief = place) {
    const bare = (await bodyNumbers(relief))?.near === null, picture = (layer, ending = '') => (bare && layer === 'near' ? null : unpacked(artPath(`deep/${place}-${layer}${ending}`)));
    const layers = ['near', 'behind'].map((layer) => picture(layer)), shapes = !shaped || fidelity() === 'light' ? [] : ['near', 'behind'].map((layer) => picture(layer, '-shape')?.catch(() => null) ?? null);
    try {
        const [near, behind] = await Promise.all(layers), [nearShape = null, behindShape = null] = await Promise.all(shapes);
        return { near, behind, nearShape, behindShape };
    } catch { return null; }
}

/**
 * Puts both layers on a stage; called again it hangs them anew, also after the stage has taken the pictures and their pixels were let go. hung: of hangRelief; eye: where the painter stood; sides: so much of the width
 * goes on past each edge, mirrored; lamps: a picture of what shines on it; front: as in stage.mesh.
 * under(positions): is told the triangles of the far layer, the painted ground among them (under.js), for whoever stands something on it.
 * -> the near things as triangles, only where they are solid (apart.js)
 */
export function hangBody(stage, numbers, { near, behind, nearShape, behindShape }, { hung, eye, sides, lamps, front, under }) {
    const far = reliefMesh(numbers, unpackLayer(numbers.behind), hung, eye, { sides });
    under?.(far.positions);
    stage.mesh('behind', far, behind, { back: true, shape: behindShape });
    if (lamps) stage.mesh('lamps', far, lamps, { soft: true, glow: true });
    if (!near) return []; // nothing stands near in this painting
    const things = reliefMesh(numbers, unpackLayer(numbers.near), hung, eye, { sides, holes: true });
    stage.mesh('near', things, near, { edges: true, front, shape: nearShape });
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
    for (const key of ['behind', 'lamps', 'near']) stage.remove(key);
    Object.values(pictures).filter(Boolean).forEach(stage.forget);
}
