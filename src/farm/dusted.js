// The earth of the farm while snow lies: it has caught on every clod that looks up and not in the furrows, so a bed is still a bed. Pure but for the canvas.
import { copyOf } from '../kit/snow.js';
import { snowPoint } from '../kit/winter.js';

const CAUGHT = [0.2, 0.52], MOST = 0.85; // from this brightness of the painted earth on, and wholly from there; so much of it at most
const soft = (t) => { const inside = Math.max(0, Math.min(1, t)); return inside * inside * (3 - 2 * inside); };

/** How much snow lies on a point of the earth, 0..1; red, green, blue: 0..255 */
export const caughtOn = (red, green, blue) => MOST * soft(((0.3 * red + 0.59 * green + 0.11 * blue) / 255 - CAUGHT[0]) / (CAUGHT[1] - CAUGHT[0]));

/** -> a canvas of the same earth with snow on it */
export function dusted(picture) {
    const { canvas, ctx, all } = copyOf(picture), points = all.data;
    for (let i = 0; i < points.length; i += 4) snowPoint(points, i, -1, caughtOn(points[i], points[i + 1], points[i + 2]), 0.08);
    ctx.putImageData(all, 0, 0);
    return canvas;
}
