// The front rim of every nest in a painted cavern as a layer of its own: who lies in the nest lies behind it.
import { sizeOf } from '../../unpacked.js';
import { PAINTED, nestAway, pointIn } from './spots.js';

const NEARER = 0.97; // so much nearer than the rim is painted: it stands before the dragon (BEFORE in room.js), and from where the eye rests it lies exactly on itself
const ASIDE = 0.05, DOWN = 0.06; // it goes on so far past the opening to both sides, and down below it, as shares of the painting's width and height
const WIDER = 1.24; // the rim goes on so far beyond the opening, in halves of its width: past it stands who stands beside the nest
const BENT = 0.25; // how flat the opening is seen: the way from its middle to its front edge, in halves of its width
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
    const { x, lip, half } = masked, middle = [(x - left) * wide, (lip - BENT * half - top) * high], across = half * wide;
    ctx.globalCompositeOperation = 'destination-in';
    ctx.filter = `blur(${SOFT}px)`;
    ctx.beginPath();
    ctx.ellipse(middle[0], middle[1], across, BENT * half * high, 0, Math.PI, 0, true);
    ctx.ellipse(middle[0], middle[1], across * WIDER, canvas.height - middle[1], 0, 0, Math.PI);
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
        const { x, lip, half } = nest, layer = pictures.near && isThere(pictures.near, x, lip + DOWN / 4) ? 'near' : 'behind';
        const box = [Math.max(0, x - half - ASIDE), lip - BENT * half - 0.004, Math.min(1, x + half + ASIDE), lip + DOWN * (half / 0.1)], away = nestAway(depth, nest) * NEARER;
        const [a, b, c, d] = [[box[0], box[3]], [box[2], box[3]], [box[0], box[1]], [box[2], box[1]]].map(([u, v]) => pointIn(picture, u, v, away));
        const shape = pictures[`${layer}Shape`];
        stage.mesh(`rim${index}`, { positions: [...a, ...b, ...c, ...c, ...b, ...d], uvs: [0, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 0] }, pieceOf(pictures[layer], box, nest), { edges: true, shape: shape ? pieceOf(shape, box) : null });
    }
}
