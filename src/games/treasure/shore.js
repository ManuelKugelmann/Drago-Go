// "Schatzkarte": the shore of the island. Pure.
import { rounded } from './lines.js';

const SEA = 13; // px of water around the island at the least
const WAVE = 8; // px the shore goes in and out
const STEP = 34; // px from one bay to the next
const CORNER = 16; // px the corners are rounded

/** The shore as a closed path in a picture of this size; out: so many px further out in the water, for the lines that follow it. The same size always gives the same island. */
export function shore(width, height, out = 0) {
    const sea = SEA - out, corner = CORNER + out / 2, [x, y, w, h] = [sea, sea, width - 2 * sea, height - 2 * sea], points = [];
    // along each side from corner to corner; the sea bites in a little, never out over the edge
    const side = (fromX, fromY, toX, toY, inX, inY, seed) => {
        const bays = Math.max(2, Math.round((Math.abs(toX - fromX) + Math.abs(toY - fromY) - out) / STEP));
        for (let i = 0; i <= bays; i++) {
            const t = i / bays, bite = WAVE * (0.5 + 0.32 * Math.sin(i * 2.3 + seed) + 0.18 * Math.sin(i * 0.9 + 2 * seed));
            points.push([fromX + (toX - fromX) * t + inX * bite, fromY + (toY - fromY) * t + inY * bite]);
        }
    };
    side(x + corner, y, x + w - corner, y, 0, 1, 1);
    side(x + w, y + corner, x + w, y + h - corner, -1, 0, 2.2);
    side(x + w - corner, y + h, x + corner, y + h, 0, -1, 3.1);
    side(x, y + h - corner, x, y + corner, 1, 0, 4.7);
    return rounded(points);
}
