// A bridge of planks out of what is painted already: its rail out of the garden's fence (posts and rails cut out of that picture), its planks out of the
// board of the kit, one beside the other. Where a picture is missing: the drawn bridge (bridge.js).
import { artPath } from '../art.js';
import { CELL_PX as CELL } from '../data/land.js';
import { BRIDGE_ART, LAND_THINGS } from '../data/landThings.js';

const SHARP = 2; // px of the picture for one px of the land
const IN = 5, UNDER = 2; // px: the first post stands so far in from the end; so far the posts' feet go behind the planks
const fetched = new Map();

function fetchArt(name) {
    if (!fetched.has(name)) {
        const image = new Image();
        image.src = artPath(name);
        fetched.set(name, image.decode().then(() => image));
    }
    return fetched.get(name);
}

/** A layer in one colour: what is drawn on it keeps its light and dark (a white fence becomes a red one). */
function tinted(layer, colour) {
    const sheet = Object.assign(document.createElement('canvas'), { width: layer.width, height: layer.height }), pen = sheet.getContext('2d');
    pen.drawImage(layer, 0, 0);
    pen.globalCompositeOperation = 'multiply';
    pen.fillStyle = colour;
    pen.fillRect(0, 0, sheet.width, sheet.height);
    pen.globalCompositeOperation = 'destination-in';
    pen.drawImage(layer, 0, 0);
    return sheet;
}

/** One plank: the board's rim around a band of its grain. n: which plank of the bridge it is. */
function plankOver(pen, image, { size, across, down, corner: [side, edge], band, bands }, n, [x, y, wide, high]) {
    const columns = [[0, across, x, side], [across, size - 2 * across, x + side, wide - 2 * side], [size - across, across, x + wide - side, side]];
    const rows = [[0, down, y, edge], [bands[n % bands.length], band, y + edge, high - 2 * edge], [size - down, down, y + high - edge, edge]];
    for (const [sx, sw, dx, dw] of columns) for (const [sy, sh, dy, dh] of rows) pen.drawImage(image, sx, sy, sw, sh, dx, dy, dw, dh);
}

/** kind: a thing laid out of planks; wide: cells it is long; look: one of its looks, colour: of that look. -> a promise of a canvas, all of the bridge; it fails without the pictures */
export async function paintBridge(kind, wide, look, colour) {
    const { fence, board, rail } = BRIDGE_ART, { tall, plank } = LAND_THINGS[kind];
    const [palings, plankArt] = await Promise.all([fetchArt(`garden/things/fence-${rail[look]}`), fetchArt(board.art)]);
    const long = wide * CELL, deck = plank.thick * 2 * CELL, top = tall * 2 * CELL, each = plank.long * CELL, by = top / fence.high;
    const canvas = Object.assign(document.createElement('canvas'), { width: long * SHARP, height: Math.ceil(top + deck) * SHARP });
    const railing = Object.assign(document.createElement('canvas'), { width: canvas.width, height: canvas.height }), pen = railing.getContext('2d');
    pen.scale(SHARP, SHARP);
    pen.imageSmoothingQuality = 'high';
    const foot = top + UNDER, postWide = fence.posts[0][1] * by;
    const posts = Array.from({ length: wide / plank.long + 1 }, (_, n) => Math.max(IN + postWide / 2, Math.min(long - IN - postWide / 2, n * each))); // at both ends and where two planks meet
    posts.slice(1).forEach((to, n) => { // the rails from post to post: each a piece of the fence's own, drawn out along its length
        fence.bars.forEach(([y, high], bar) => {
            const [x, w] = fence.rails[(n * fence.bars.length + bar) % fence.rails.length];
            pen.drawImage(palings, x, y, w, high, posts[n], foot - (fence.foot - y) * by, to - posts[n], high * by);
        });
    });
    posts.forEach((at, n) => {
        const [x, w] = fence.posts[n % fence.posts.length];
        pen.drawImage(palings, x, fence.top, w, fence.foot - fence.top, at - w * by / 2, foot - (fence.foot - fence.top) * by, w * by, (fence.foot - fence.top) * by);
    });
    const all = canvas.getContext('2d');
    all.drawImage(rail[look] === look ? railing : tinted(railing, colour), 0, 0);
    all.scale(SHARP, SHARP);
    all.imageSmoothingQuality = 'high';
    for (let n = 0; n * each < long; n++) plankOver(all, plankArt, board, n, [n * each + 0.5, top, each - 1, deck]);
    return canvas;
}
