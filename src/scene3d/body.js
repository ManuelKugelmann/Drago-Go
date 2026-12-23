// A painted place with depth of its own: its pictures and numbers from public/art/deep/ (scripts/cut-places.py), hung up on a stage.
import { artPath, numbersPath } from '../art.js';
import { fidelity } from '../fidelity.js';
import { letGo, unpacked } from '../unpacked.js';
import { solidOf } from './apart.js';
import { reliefMesh, unpackLayer } from './relief.js';

/** -> { horizon, slope, columns, rows, near, behind, aspect }, null where this place has none */
export async function bodyNumbers(place) {
    try {
        const numbers = await (await fetch(numbersPath(`deep/${place}`))).json();
        return { ...numbers, aspect: numbers.columns / numbers.rows }; // the knots of the net are as far apart to the side as down
    } catch { return null; }
}

/** -> the two layers as pictures { near, behind }, with `shaped` also which way they face { nearShape, behindShape } (null where there is none); null where the layers are missing */
export async function bodyPictures(place, shaped = false) {
    const layers = ['near', 'behind'].map((layer) => unpacked(artPath(`deep/${place}-${layer}`))), shapes = !shaped || fidelity() === 'light' ? [] : ['near', 'behind'].map((layer) => unpacked(artPath(`deep/${place}-${layer}-shape`)).catch(() => null));
    try {
        const [near, behind] = await Promise.all(layers), [nearShape = null, behindShape = null] = await Promise.all(shapes);
        return { near, behind, nearShape, behindShape };
    } catch { return null; }
}

/**
 * Puts both layers on a stage; called again it hangs them anew. hung: of hangRelief; eye: where the painter stood; sides: so much of the width
 * goes on past each edge, mirrored, and below: so much of the height past the lower one; lamps: a picture of what shines on it; front: as in stage.mesh.
 * -> the near things as triangles, only where they are solid (apart.js)
 */
export function hangBody(stage, numbers, { near, behind, nearShape, behindShape }, { hung, eye, sides, below, lamps, front }) {
    const far = reliefMesh(numbers, unpackLayer(numbers.behind), hung, eye, { sides, below });
    stage.mesh('behind', far, behind, { shape: behindShape });
    if (lamps) stage.mesh('lamps', far, lamps, { soft: true, glow: true });
    const things = reliefMesh(numbers, unpackLayer(numbers.near), hung, eye, { sides, holes: true });
    stage.mesh('near', things, near, { edges: true, front, shape: nearShape });
    return solidOf(things, solidIn(near, numbers));
}

// How solid a picture is around a point: looked up in a copy as small as the net of the place.
function solidIn(picture, { columns, rows }) {
    const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d', { willReadFrequently: true });
    canvas.width = columns;
    canvas.height = rows;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(picture, 0, 0, columns, rows);
    const { data } = ctx.getImageData(0, 0, columns, rows), cell = (share, count) => Math.min(count - 1, Math.floor(share * count));
    return (u, v) => data[(cell(v, rows) * columns + cell(u, columns)) * 4 + 3] / 255;
}

export const letBodyGo = (pictures) => Object.values(pictures).forEach(letGo);
