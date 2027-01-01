// "Steinschatz": the pit as one painting behind the whole game. Above the ground the land of the start screen at this hour, with the hill the dragon
// stands on; below it the layers over the whole width, lit from the upper left, with stones that stick out of the walls. Painted once for a round and a size.
import { artPath } from '../../art.js';
import { HILLS } from '../../data/hills.js';
import { snowOn } from '../../kit/snow.js';
import { nameOf } from '../../map/three/sunlit.js';
import { inHour } from '../hour.js';
import { sharpnessOf } from '../zoom.js';

/** The colour of a layer: shows through its picture, which makes that calmer, and stands alone where there is none. */
const TINTS = { soil: '#6b4a32', gravel: '#a39d92', pudding: '#b9a67c', flinz: '#a3a283', seasand: '#cbb98a', deeplime: '#a9abae', slab: '#cfc2a2', lime: '#b9b3a0', sandstone: '#96613a', clay: '#545a66', grus: '#b8a898', granite: '#a8918c' };
const TILE = 230, THROUGH = 0.2; // px a picture of a layer covers; how much of the tint shows through it
const LAND = { base: 1112, tower: 930 }, HILL = { top: 1130, middle: 535 }, NEAR = 0.62; // px of the start screen's pictures: the foot of the village, its tower, where on the hill the dragon stands; px on the page for one of the hill's
const LEAST = 0.45; // the land is never shown smaller than this
const WAVE = 4.5; // px a layer's edge goes up and down
const STONES = [[1, 0.24, 62, 20], [0, 0.56, 46, 70], [1, 0.8, 76, -30], [0, 0.96, 66, 10]]; // side, share of the depth, width in px, turned by
const IN_EARTH = [0.62, 0.62, 0.62, 0.3]; // the light on them, as hourOf gives it. Not as the context's `filter`: with one the whole painting takes four times as long
const SNOW = { colour: '#e9eff9', shade: '#b9c8de', high: 7, tufts: 3 }; // what lies on the turf: px; only one tuft in so many looks out of it

const chance = (n) => { const wild = Math.sin(n * 127.1 + 11.7) * 43758.5453; return wild - Math.floor(wild); };
const soft = (t) => t * t * (3 - 2 * t);
/** smooth noise along a line, from -1 to 1 */
const noise = (at, seed) => { const n = Math.floor(at), a = chance(n + seed * 57.3), b = chance(n + 1 + seed * 57.3); return 2 * (a + (b - a) * soft(at - n)) - 1; };
const edgeOf = (y, seed, high = WAVE) => (x) => y + high * noise(x / 45, seed) + high * 0.45 * noise(x / 11, seed + 50);

const asked = new Map();
/** -> the picture, or null where there is none */
const picture = (name) => {
    if (!asked.has(name)) { const image = Object.assign(new Image(), { src: artPath(name) }); asked.set(name, image.decode().then(() => image, () => null)); }
    return asked.get(name);
};

/** A canvas as large as the painting, counted in px of the page. */
function sheet({ width, height, ratio }) {
    const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(width * ratio), height: Math.round(height * ratio) }), ctx = canvas.getContext('2d');
    ctx.scale(ratio, ratio);
    return { canvas, ctx };
}

const trace = (ctx, width, edge, by = 0) => { ctx.beginPath(); for (let x = -4; x <= width + 4; x += 3) ctx.lineTo(x, edge(x) + by); };

/** The layers from the ground down, each a little behind the one above it. */
function wall(ctx, { width, height, ground, foot, layers, white }, art) {
    const at = (share) => ground + (foot - ground) * share, turf = edgeOf(ground, 1, 2.5);
    ctx.lineJoin = 'round';
    for (const [i, { id, from }] of layers.entries()) {
        const edge = i ? edgeOf(at(from), 10 + i) : turf, tile = art.get(id), top = at(from) - 2 * WAVE;
        const low = i + 1 < layers.length ? at(layers[i + 1].from) + 2 * WAVE : height; // a little under the next one's edge: what lies deeper is covered anyway
        if (i) { trace(ctx, width, edge, -4); ctx.strokeStyle = 'rgb(255 240 205 / 0.22)'; ctx.lineWidth = 4; ctx.stroke(); } // the lower lip of the layer above takes the light
        ctx.save();
        trace(ctx, width, edge);
        ctx.lineTo(width + 4, low);
        ctx.lineTo(-4, low);
        ctx.clip();
        ctx.fillStyle = TINTS[id] ?? '#a39d92';
        ctx.fillRect(0, top, width, low - top);
        if (tile) {
            const pattern = ctx.createPattern(tile, 'repeat');
            pattern.setTransform(new DOMMatrix().translate(-97 * i, at(from) - 4).scale(TILE / tile.width));
            ctx.globalAlpha = 1 - THROUGH;
            ctx.fillStyle = pattern;
            ctx.fillRect(0, top, width, low - top);
            ctx.globalAlpha = 1;
        }
        trace(ctx, width, edge);
        for (const wide of [24, 9]) { ctx.strokeStyle = 'rgb(38 24 18 / 0.24)'; ctx.lineWidth = wide; ctx.stroke(); } // and throws a shadow
        if (i) { ctx.strokeStyle = 'rgb(48 32 26 / 0.8)'; ctx.lineWidth = 2; ctx.stroke(); }
        ctx.restore();
    }
    ctx.save();
    trace(ctx, width, turf);
    ctx.lineTo(width + 4, height);
    ctx.lineTo(-4, height);
    ctx.clip();
    const over = (blend, fill, y = 0) => { ctx.globalCompositeOperation = blend; ctx.fillStyle = fill; ctx.fillRect(0, y, width, height); };
    over('saturation', 'rgb(128 128 128 / 0.18)');
    const deep = ctx.createLinearGradient(0, ground, 0, height), end = (foot - ground) / (height - ground);
    for (const [share, grey] of [[0, 1], [end, 0.8], [Math.min(1, end + 0.6 * (1 - end)), 0.42], [1, 0.36]]) deep.addColorStop(share, `rgb(${Math.round(250 * grey)} ${Math.round(242 * grey)} ${Math.round(236 * grey)})`);
    over('multiply', deep);
    ctx.globalCompositeOperation = 'source-over';
    for (const [x, to] of [[0, 34], [width, width - 34]]) { // the pit's own walls at both sides
        const side = ctx.createLinearGradient(x, 0, to, 0);
        side.addColorStop(0, 'rgb(24 15 12 / 0.55)');
        side.addColorStop(1, 'rgb(24 15 12 / 0)');
        ctx.fillStyle = side;
        ctx.fillRect(0, ground, width, height);
    }
    ctx.restore();
    const stone = art.get('stone') && inHour(art.get('stone'), IN_EARTH);
    if (stone) for (const [side, share, wide, turned] of STONES) {
        ctx.save();
        ctx.translate(side * width + (side ? 6 : -4), at(share));
        ctx.rotate((turned * Math.PI) / 180);
        ctx.shadowColor = 'rgb(20 12 8 / 0.7)';
        ctx.shadowBlur = 14;
        ctx.drawImage(stone, -wide / 2, (-wide * stone.height) / stone.width / 2, wide, (wide * stone.height) / stone.width);
        ctx.restore();
    }
    const grass = art.get('grass');
    if (grass) for (let x = -4, n = 0; x < width + 10; x += 7.5, n++) {
        if (white && n % SNOW.tufts) continue;
        const wide = 13 + 10 * chance(n), high = (wide * grass.height) / grass.width, at = x + 5 * chance(n + 70) - 2.5;
        ctx.drawImage(grass, at - wide / 2, turf(at) + 5 - high, wide, high);
    }
    else if (!white) { trace(ctx, width, turf); ctx.strokeStyle = '#5f8a3c'; ctx.lineWidth = 7; ctx.stroke(); }
    if (!white) return;
    const drift = edgeOf(ground - SNOW.high, 4, 3);
    for (const [fill, by] of [[SNOW.shade, 3], [SNOW.colour, 0]]) { // its lower edge lies in the shade
        trace(ctx, width, drift);
        for (let x = width + 4; x >= -4; x -= 3) ctx.lineTo(x, turf(x) + by);
        ctx.fillStyle = fill;
        ctx.fill();
    }
}

/** The land and the hill, from the top of the window down to the ground. top: where the hill on the left has its top, [x, y]. */
function land(ctx, { width, ground, top }, far, near) {
    const sky = ctx.createLinearGradient(0, 0, 0, ground);
    sky.addColorStop(0, '#9dbfd8');
    sky.addColorStop(1, '#e8ddc0');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, ground + 12);
    if (far) {
        const by = Math.max(LEAST, width / far.width), left = Math.min(0, Math.max(width - far.width * by, width * 0.72 - LAND.tower * by));
        ctx.drawImage(far, left, ground + 8 - LAND.base * by, far.width * by, far.height * by);
    }
    if (near) ctx.drawImage(near, top[0] - HILL.middle * NEAR, top[1] - 5 - HILL.top * NEAR, near.width * NEAR, near.height * NEAR);
}

/**
 * Paints the pit. place: { width, height, ground, foot, top }: px of the game's frame, where the ground and the cut's lowest depth lie in it.
 * layers: [{ id, from }], from: the share of the depth it begins at. time, hour: of the shell. white: snow lies there. Through when it is painted.
 */
export async function paintPit(canvas, place, layers, { time = 'day', hour = null, white = false, most = 2 } = {}) {
    const look = HILLS[white ? 'winter' : 'summer'][nameOf(time)].art, names = [...layers.map(({ id }) => [id, `dig/${id}`]), ['stone', 'encounter/rock'], ['grass', 'encounter/grass']];
    const [far, near, ...rest] = await Promise.all([`deep/${look}-behind`, `deep/${look}-near`, ...names.map(([, name]) => name)].map(picture));
    const size = { ...place, layers, white, ratio: sharpnessOf(canvas, most) }, cut = sheet(size);
    const art = new Map(names.map(([key], i) => [key, rest[i]])), grass = art.get('grass');
    if (white && grass) art.set('grass', snowOn(grass, true, true));
    wall(cut.ctx, size, art);
    canvas.width = cut.canvas.width;
    canvas.height = cut.canvas.height;
    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.scale(size.ratio, size.ratio);
    land(ctx, size, far, near);
    ctx.restore();
    // the names and numbers in the pit are read at every hour, so it takes half of the night only
    ctx.drawImage(inHour(cut.canvas, hour && hour.map((part, i) => (i < 3 ? (1 + part) / 2 : part / 2))), 0, 0);
}
