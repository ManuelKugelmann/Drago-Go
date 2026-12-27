// "Schatzkarte": an old sheet of paper with an island drawn on it, as SVG markup: shore, meadows, hills and dunes. All of it is pure.
import { artPath } from '../../art.js';
import { seeded } from '../../dragons/random.js';

const OVER = 9; // px the ragged edge of the sheet reaches over the picture
const SEA = 13; // px of water around the island at the least
const WAVE = 8; // px the shore goes in and out
const STEP = 34; // px from one bay to the next
const CORNER = 16; // px the corners are rounded
const PEBBLE = 25; // px: pebbles hold the sheet down at its corners, clear of the crossings

/** A closed path that bends softly past these points. */
function rounded(points) {
    const middle = (a, b) => `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`;
    return `M${middle(points.at(-1), points[0])}${points.map((point, i) => `Q${point.map((value) => value.toFixed(1)).join(' ')} ${middle(point, points[(i + 1) % points.length])}`).join('')}Z`;
}

/** The shore as a closed path in a picture of this size. The same size always gives the same island. */
export function shore(width, height) {
    const [x, y, w, h] = [SEA, SEA, width - 2 * SEA, height - 2 * SEA], points = [];
    // along each side from corner to corner; the sea bites in a little, never out over the edge
    const side = (fromX, fromY, toX, toY, inX, inY, seed) => {
        const long = Math.abs(toX - fromX) + Math.abs(toY - fromY), bays = Math.max(2, Math.round(long / STEP));
        for (let i = 0; i <= bays; i++) {
            const t = i / bays, bite = WAVE * (0.5 + 0.32 * Math.sin(i * 2.3 + seed) + 0.18 * Math.sin(i * 0.9 + 2 * seed));
            points.push([fromX + (toX - fromX) * t + inX * bite, fromY + (toY - fromY) * t + inY * bite]);
        }
    };
    side(x + CORNER, y, x + w - CORNER, y, 0, 1, 1);
    side(x + w, y + CORNER, x + w, y + h - CORNER, -1, 0, 2.2);
    side(x + w - CORNER, y + h, x + CORNER, y + h, 0, -1, 3.1);
    side(x, y + h - CORNER, x, y + CORNER, 1, 0, 4.7);
    return rounded(points);
}

const FULL = 58, LEAST = 34; // px between two crossings where a drawing has its full size, and where there is room for one at all
// Drawn with a few strokes of ink over a wash, round the middle of a square between four crossings, 36 px wide at the most.
const DRAWN = {
    hills: ['<path class="wash green" d="M-18 10Q-13-7-7-8Q-1-8 2 1Q5-13 10-13Q15-12 18 10Z"/><path class="wash shade" d="M-7-8Q-1-8 2 1L4 10H-3Q0-1-7-8ZM10-13Q15-12 18 10H11Q14-3 10-13Z"/>', 'M-18 10Q-13-7-7-8Q-1-8 2 1M-2 10Q4-13 10-13Q15-12 18 10M-13 6Q-12 1-9-3M-9 8Q-8 4-6 1M5 5Q6-2 9-7M9 8Q10 3 11 0'],
    dunes: ['<path class="wash pale" d="M-18 3Q-9-9 1-2Q6 4 12 1Q6 9-4 7Q-11 4-18 3Z"/><path class="wash dry" d="M-6-4Q-2-5 1-2Q6 4 12 1Q6 7 0 6Q3 1-6-4Z"/>', 'M-18 3Q-9-9 1-2Q6 4 13 0M-7 9Q3 1 11 6Q14 9 18 8M-11 1Q-8-2-4-2'],
    grass: ['<ellipse class="wash shade" cx="1" cy="7" rx="14" ry="3"/>', 'M-10 7Q-10 0-14-4M-8 7Q-8-2-7-7M-6 7Q-5 1-1-2M6 5Q6-1 3-4M8 5Q8-4 10-8M10 5Q11 0 15-2'],
};
const ON_GREEN = ['hills', 'grass'], ON_SAND = ['dunes', 'dunes', 'grass']; // no stones and no trees: those are landmarks
const DRAWN_ON = 0.6; // so many of the squares have a drawing
const WASHES = [1.2, 1.09, 0.98, 0.87, 0.74], RIM = 34; // how far each wash of a meadow reaches: one over the other they fade out to the sand; points along its rim
const MEADOWS = [[0.26, 0.3, 0.27, 0.24], [0.74, 0.62, 0.25, 0.3], [0.3, 0.86, 0.2, 0.12]]; // middle and reach, shares of the picture

/** What is drawn on the island: { meadows: paths, things: [{ kind, x, y, size }] }. The things keep to the squares between the crossings: those are read and tapped. squares: { pad, pitch, columns, rows, free(column, row): whether a square may have one }. The same map always looks the same. */
export function country(width, height, { pad, pitch, columns, rows, free = () => true }) {
    const random = seeded(columns * 31 + rows), things = [];
    const meadows = MEADOWS.flatMap(([x, y, wide, high]) => {
        const bays = Array.from({ length: 4 }, () => random() * 2 * Math.PI); // the same bays in every wash
        const wash = (much) => rounded(Array.from({ length: RIM }, (_, i) => {
            const turn = (i / RIM) * 2 * Math.PI, far = much * (1 + bays.reduce((sum, begins, n) => sum + 0.07 * Math.sin((n + 2) * turn + begins), 0) + 0.09 * (random() - 0.5));
            return [width * (x + wide * far * Math.cos(turn)), height * (y + high * far * Math.sin(turn))];
        }));
        return WASHES.map(wash);
    });
    for (let row = 0; row < rows; row++) for (let column = 0; column < columns; column++) {
        const [x, y] = [pad + (column + 0.5) * pitch, pad + (row + 0.5) * pitch], green = MEADOWS.some(([mx, my, wide, high]) => Math.hypot((x / width - mx) / wide, (y / height - my) / high) < 0.9), kinds = green ? ON_GREEN : ON_SAND;
        const drawn = random() < DRAWN_ON, kind = kinds[Math.floor(random() * kinds.length)];
        if (drawn && pitch >= LEAST && free(column, row)) things.push({ kind, x, y, size: Math.min(1, pitch / FULL) });
    }
    return { meadows, things };
}

/** A pebble on every corner of the sheet, each a little different and with its shade on the paper. */
const pebbles = (width, height) => [[-3, -2, 2, 1], [width + 1, 0, 4, 0.9], [-1, height, 5, 0.86], [width + 2, height + 1, 1, 1.06]].map(([x, y, stone, size]) => {
    const wide = PEBBLE * size;
    return `<ellipse class="treasure-shade" cx="${x + 2.5}" cy="${y + 4}" rx="${wide * 0.5}" ry="${wide * 0.36}"/><image href="${artPath(`things/stone-${stone}`)}" x="${x - wide / 2}" y="${y - wide / 2}" width="${wide}" height="${wide}"/>`;
}).join('');

/** The sheet, the sea as washes of blue along the shore, sand and meadows, hills and dunes, the shore in ink. squares: as for country(). The colours below the paintings show where these do not load (treasure.css). */
export function island(width, height, squares) {
    const outline = shore(width, height), { meadows, things } = country(width, height, squares);
    const tile = (id, art, size) => `<pattern id="${id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse"><image href="${artPath(art)}" width="${size}" height="${size}"/></pattern>`;
    return `<defs>${tile('treasure-sand', 'adventure/ground-island-low', 300)}${tile('treasure-meadow', 'adventure/ground-island-floor', 260)}<clipPath id="treasure-land"><path d="${outline}"/></clipPath></defs>`
        + `<rect class="treasure-paper" width="${width}" height="${height}" rx="6"/><image href="${artPath('boards/sheet')}" x="${-OVER}" y="${-OVER}" width="${width + 2 * OVER}" height="${height + 2 * OVER}" preserveAspectRatio="none"/>`
        + [24, 15, 7].map((wide) => `<path class="treasure-sea" stroke-width="${wide}" d="${outline}"/>`).join('')
        + `<path class="treasure-ground" d="${outline}"/><path class="treasure-sand" fill="url(#treasure-sand)" d="${outline}"/><g class="treasure-meadows" clip-path="url(#treasure-land)">${meadows.map((d) => `<path fill="url(#treasure-meadow)" d="${d}"/>`).join('')}</g>`
        + `<g class="treasure-drawn">${things.map(({ kind, x, y, size }) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${size.toFixed(2)})">${DRAWN[kind][0]}<path class="ink" d="${DRAWN[kind][1]}"/></g>`).join('')}</g><path class="treasure-shore" d="${outline}"/>` + pebbles(width, height);
}
