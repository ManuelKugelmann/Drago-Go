// "Schatzkarte": the land the map shows, a sandy island in the sea, as SVG markup. The outline of the shore is pure.
import { artPath } from '../../art.js';

const SEA = 13; // px of water around the island at the least
const WAVE = 4; // px the shore goes in and out
const STEP = 34; // px from one bay to the next
const CORNER = 26; // px the corners are rounded

/** The shore as a closed path in a picture of this size. The same size always gives the same island. */
export function shore(width, height) {
    const [x, y, w, h] = [SEA, SEA, width - 2 * SEA, height - 2 * SEA], points = [];
    // along each side from corner to corner; the sea bites in a little, never out over the edge
    const side = (fromX, fromY, toX, toY, inX, inY, seed) => {
        const long = Math.abs(toX - fromX) + Math.abs(toY - fromY), bays = Math.max(2, Math.round(long / STEP));
        for (let i = 0; i <= bays; i++) {
            const t = i / bays, bite = WAVE * (0.5 + 0.5 * Math.sin(i * 2.3 + seed));
            points.push([fromX + (toX - fromX) * t + inX * bite, fromY + (toY - fromY) * t + inY * bite]);
        }
    };
    side(x + CORNER, y, x + w - CORNER, y, 0, 1, 1);
    side(x + w, y + CORNER, x + w, y + h - CORNER, -1, 0, 2.2);
    side(x + w - CORNER, y + h, x + CORNER, y + h, 0, -1, 3.1);
    side(x, y + h - CORNER, x, y + CORNER, 1, 0, 4.7);
    const middle = (a, b) => `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`;
    const last = points.at(-1);
    return `M${middle(last, points[0])}${points.map((point, i) => `Q${point.map((value) => value.toFixed(1)).join(' ')} ${middle(point, points[(i + 1) % points.length])}`).join('')}Z`;
}

/** Sea, shallow water, foam and sand. The colours below the paintings show where these do not load (treasure.css). */
export function island(width, height) {
    const outline = shore(width, height);
    const tile = (id, art, size) => `<pattern id="${id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse"><image href="${artPath(art)}" width="${size}" height="${size}"/></pattern>`;
    return `<defs>${tile('treasure-sand', 'adventure/ground-island-low', 300)}${tile('treasure-sea', 'adventure/ground-island-water', 170)}</defs>`
        + `<rect class="treasure-sea" width="${width}" height="${height}"/><rect fill="url(#treasure-sea)" width="${width}" height="${height}"/>`
        + `<path class="treasure-shallow" d="${outline}"/><path class="treasure-foam" d="${outline}"/>`
        + `<path class="treasure-ground" d="${outline}"/><path fill="url(#treasure-sand)" d="${outline}"/><path class="treasure-shore" d="${outline}"/>`;
}
