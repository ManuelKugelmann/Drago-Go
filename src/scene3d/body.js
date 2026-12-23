// A painted place with depth of its own: its pictures and numbers from public/art/deep/ (scripts/cut-places.py), hung up on a stage.
import { artPath, numbersPath } from '../art.js';
import { letGo, unpacked } from '../unpacked.js';
import { reliefMesh, unpackLayer } from './relief.js';

/** -> { horizon, slope, columns, rows, near, behind, aspect }, null where this place has none */
export async function bodyNumbers(place) {
    try {
        const numbers = await (await fetch(numbersPath(`deep/${place}`))).json();
        return { ...numbers, aspect: numbers.columns / numbers.rows }; // the knots of the net are as far apart to the side as down
    } catch { return null; }
}

/** -> the two layers as pictures { near, behind }, null where they are missing */
export async function bodyPictures(place) {
    try {
        const [near, behind] = await Promise.all(['near', 'behind'].map((layer) => unpacked(artPath(`deep/${place}-${layer}`))));
        return { near, behind };
    } catch { return null; }
}

/**
 * Puts both layers on a stage; called again it hangs them anew. hung: of hangRelief; eye: where the painter stood; sides: so much of the width
 * goes on past each edge, mirrored, and below: so much of the height past the lower one; lamps: a picture of what shines on it; front: as in stage.mesh.
 */
export function hangBody(stage, numbers, { near, behind }, { hung, eye, sides, below, lamps, front }) {
    const far = reliefMesh(numbers, unpackLayer(numbers.behind), hung, eye, { sides, below });
    stage.mesh('behind', far, behind);
    if (lamps) stage.mesh('lamps', far, lamps, { soft: true, glow: true });
    stage.mesh('near', reliefMesh(numbers, unpackLayer(numbers.near), hung, eye, { sides, holes: true }), near, { edges: true, front });
}

export const letBodyGo = (pictures) => { letGo(pictures.near); letGo(pictures.behind); };
