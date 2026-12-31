// The form of a flat picture (blown.js) as a picture for the stage.
import { pointsOf, sizeOf } from '../unpacked.js';
import { blownUp } from './blown.js';

const LONGER = 96; // px of its longer side: enough for a round edge

const kept = new Map(); // name -> its form: working one out reads the picture back, and that makes the page wait

/** name: under which this picture is always the same one; its form is then worked out only once */
export function formOfPicture(picture, name = null) {
    if (name !== null && kept.has(name)) return kept.get(name);
    const [wide, tall] = sizeOf(picture), share = LONGER / Math.max(wide, tall), size = [wide, tall].map((side) => Math.max(8, Math.round(side * share)));
    const points = pointsOf([picture], ...size), alpha = Float32Array.from({ length: size[0] * size[1] }, (_, i) => points[i * 4 + 3] / 255);
    const canvas = document.createElement('canvas');
    [canvas.width, canvas.height] = size;
    canvas.getContext('2d', { willReadFrequently: true }).putImageData(new ImageData(blownUp(alpha, ...size), ...size), 0, 0);
    if (name !== null) kept.set(name, canvas);
    return canvas;
}
