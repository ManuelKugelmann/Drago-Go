// The front rim of every nest in a painted cavern as a layer of its own: who lies in the nest lies behind it.
import { sizeOf } from '../../unpacked.js';
import { PAINTED, pointIn, rimOf } from './spots.js';

const BELOW = 0.015; // so far under its front edge the rim itself is seen, share of the height
const SOFT = 1.5; // px of the painting: the edge of the rim

// Shares are those of the upright painting: a wide one has it in its middle. -> [px of its width, where it begins]
const uprightIn = (picture) => { const [wide, high] = sizeOf(picture), own = high * PAINTED; return [own, (wide - own) / 2]; };
// A piece of a picture, box = [left, top, right, bottom] as shares; masked: only the rim, between the front edge of the opening and its outer edge.
function pieceOf(picture, [left, top, right, bottom], masked) {
    const [, high] = sizeOf(picture), [wide, from] = uprightIn(picture), canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
    canvas.width = Math.round((right - left) * wide);
    canvas.height = Math.round((bottom - top) * high);
    ctx.drawImage(picture, from + left * wide, top * high, (right - left) * wide, (bottom - top) * high, 0, 0, canvas.width, canvas.height);
    if (!masked) return canvas;
    const { hole, whole } = masked, middle = [(masked.middle[0] - left) * wide, (masked.middle[1] - top) * high];
    ctx.globalCompositeOperation = 'destination-in';
    ctx.filter = `blur(${SOFT}px)`;
    ctx.beginPath();
    ctx.ellipse(middle[0], middle[1], hole[0] * wide, hole[1] * high, 0, Math.PI, 0, true);
    ctx.ellipse(middle[0], middle[1], whole[0] * wide, canvas.height - middle[1], 0, 0, Math.PI);
    ctx.fill();
    return canvas;
}
const isThere = (picture, x, y) => {
    const [, high] = sizeOf(picture), [wide, from] = uprightIn(picture), ctx = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d');
    ctx.drawImage(picture, Math.floor(from + x * wide), Math.floor(y * high), 1, 1, 0, 0, 1, 1);
    return ctx.getImageData(0, 0, 1, 1).data[3] > 127;
};

/** pictures: of a painted place (scene3d/body.js); depth: depthIn() in spots.js; nests: [{ x, lip, half }], as in data/worlds.js */
export function hangRims(stage, pictures, picture, depth, nests) {
    for (const [index, nest] of nests.entries()) {
        const { x, lip } = nest, layer = pictures.near && isThere(pictures.near, x, lip + BELOW) ? 'near' : 'behind', rim = rimOf(depth, nest), { box, away } = rim;
        const [a, b, c, d] = [[box[0], box[3]], [box[2], box[3]], [box[0], box[1]], [box[2], box[1]]].map(([u, v]) => pointIn(picture, u, v, away));
        const shape = pictures[`${layer}Shape`];
        stage.mesh(`rim${index}`, { positions: [...a, ...b, ...c, ...c, ...b, ...d], uvs: [0, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 0] }, pieceOf(pictures[layer], box, rim), { edges: true, shape: shape ? pieceOf(shape, box) : null });
    }
}
