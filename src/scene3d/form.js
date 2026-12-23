// The form of a flat picture (blown.js) as a picture for the stage.
import { pointsOf, sizeOf } from '../unpacked.js';
import { blownUp } from './blown.js';

const LONGER = 96; // px of its longer side: enough for a round edge

export function formOfPicture(picture) {
    const [wide, tall] = sizeOf(picture), share = LONGER / Math.max(wide, tall), size = [wide, tall].map((side) => Math.max(8, Math.round(side * share)));
    const points = pointsOf([picture], ...size), alpha = Float32Array.from({ length: size[0] * size[1] }, (_, i) => points[i * 4 + 3] / 255);
    const canvas = document.createElement('canvas');
    [canvas.width, canvas.height] = size;
    canvas.getContext('2d').putImageData(new ImageData(blownUp(alpha, ...size), ...size), 0, 0);
    return canvas;
}
