// The pictures of the course, made ready once: every painted sprite in three sizes, the far ones paler and softer,
// so a frame only copies. A picture that does not load is drawn by code instead.
import { artPath } from '../../art.js';
import { RACE_GROUPS } from '../../data/raceGroups.js';
import { turnLeaves } from './autumn.js';
import { growTogether } from './together.js';

const WAIT_MS = 6000, LATE_MS = 250; // a flight never waits longer than this for all its pictures together (as long as for the child's own dragon, OWN_MOST in scene.js): what is missing then stays drawn for the whole flight; one asked for after that still gets a moment, it may lie ready on the device
const SIZES = [192, 88, 36]; // px, for near, middle and far
const VEIL = [0, 0.2, 0.46]; // how much haze lies over each of them
const SUNK = 0.1; // of its height, what stands in water has under it (look 'sunk')

/** Lets the page paint and hear a finger between two long pieces of work. */
export const breather = () => new Promise((done) => setTimeout(done));

const loaded = new Map();
let snowy = null, until = 0;
/** pictures: { name: address } of those that are white in this flight (white.js), or null. A flight begins with it: from here on its pictures are waited for. */
export const dress = (pictures) => { snowy = pictures; until = performance.now() + WAIT_MS; };

/** The picture, however long it takes; null if it cannot be had. */
export function arriving(name) {
    const src = snowy?.get(name) ?? artPath(name);
    if (!loaded.has(src)) {
        const image = new Image();
        const ready = new Promise((done) => { image.onload = () => done(image); image.onerror = () => { loaded.delete(src); done(null); }; });
        image.src = src;
        loaded.set(src, ready);
    }
    return loaded.get(src);
}

/** Asks for pictures at once, as soon as a flight begins: the far painting, the ground and all that grows then come side by side, and none is asked for only when another is there. names: pictures or groups (raceGroups.js). */
export const askFor = (names) => { for (const name of names) for (const [part] of RACE_GROUPS[name]?.parts ?? [[name]]) arriving(part); };

/** The picture, or null if it is not there WAIT_MS after the flight began (dress()): then code draws in its place for this flight. The far painting, the ground and the plants are asked for one after the other, and wait together no longer than that. */
export const picture = (name) => Promise.race([arriving(name), new Promise((done) => setTimeout(done, Math.max(LATE_MS, until - performance.now()), null))]);

/** '#rrggbb' -> [r, g, b] */
export const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
/** Two colours '#rrggbb', and how much of the second one. -> a css colour */
export const mixed = (a, b, share) => `rgb(${channels(a).map((v, i) => Math.round(v + (channels(b)[i] - v) * share)).join(' ')})`;

export function sheet(width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(width));
    canvas.height = Math.max(1, Math.round(height));
    return canvas;
}

const TAU = Math.PI * 2;
const LINE = '#4a2f2a';
const outlined = (ctx, fill, width = 7) => { ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = LINE; ctx.lineWidth = width; ctx.stroke(); };

// Drawn by code, 192 × 192 with the foot at the bottom centre: what stands there while a painting is missing.
const DRAWN = {
    cactus(ctx) {
        const arm = (points, wide) => { for (const [w, c] of [[wide + 12, LINE], [wide, '#6fae5c']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); points.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.stroke(); } };
        arm([[60, 122], [44, 118], [40, 84]], 20);
        arm([[128, 104], [146, 98], [148, 66]], 18);
        arm([[94, 182], [94, 44]], 40);
        ctx.strokeStyle = '#a5d481';
        ctx.lineWidth = 6;
        for (const [x, a, b] of [[103, 44, 160], [43, 84, 104], [151, 66, 86]]) { ctx.beginPath(); ctx.moveTo(x, a); ctx.lineTo(x, b); ctx.stroke(); }
        ctx.strokeStyle = '#4c8646';
        ctx.lineWidth = 4;
        for (const x of [82, 92]) { ctx.beginPath(); ctx.moveTo(x, 50); ctx.lineTo(x, 172); ctx.stroke(); }
        for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; ctx.beginPath(); ctx.arc(94 + Math.cos(a) * 11, 22 + Math.sin(a) * 9, 8, 0, TAU); outlined(ctx, '#ff8fb0', 4); }
        ctx.beginPath(); ctx.arc(94, 22, 7, 0, TAU); outlined(ctx, '#ffe08a', 3);
    },
    palm(ctx) {
        for (const [w, c] of [[24, LINE], [14, '#b98652']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(92, 186); ctx.quadraticCurveTo(84, 120, 104, 66); ctx.stroke(); }
        for (const [a, long] of [[-2.9, 80], [-2.35, 72], [-0.8, 72], [-0.25, 80], [0.35, 62], [2.8, 62], [-1.57, 52]]) {
            ctx.save(); ctx.translate(104, 62); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(long * 0.5, -26, long, 12); ctx.quadraticCurveTo(long * 0.45, 4, 0, 0); outlined(ctx, a > 0 ? '#5f9c4e' : '#7fbf5d', 5); ctx.restore();
        }
    },
    stone(ctx) { ctx.beginPath(); ctx.moveTo(24, 184); ctx.quadraticCurveTo(24, 96, 90, 84); ctx.quadraticCurveTo(164, 88, 168, 184); ctx.closePath(); outlined(ctx, '#a9a4a6'); ctx.beginPath(); ctx.ellipse(112, 112, 26, 12, 0.3, 0, TAU); ctx.fillStyle = '#c9c5c5'; ctx.fill(); },
    leaves(ctx) { for (const [x, y, r] of [[60, 140, 44], [132, 140, 44], [96, 104, 50]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); outlined(ctx, '#7dbb5e'); } ctx.fillStyle = '#a3d57c'; for (const [x, y] of [[80, 92], [122, 122], [58, 128]]) { ctx.beginPath(); ctx.arc(x, y, 14, 0, TAU); ctx.fill(); } },
    tree(ctx) { ctx.fillStyle = '#8a5f3c'; ctx.fillRect(84, 130, 24, 58); ctx.strokeStyle = LINE; ctx.lineWidth = 6; ctx.strokeRect(84, 130, 24, 58); for (const [x, y, r] of [[58, 96, 40], [134, 96, 40], [96, 60, 50], [96, 108, 40]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); outlined(ctx, '#6fb058', 6); } },
};
const standIn = (name) => (/palm/.test(name) ? 'palm' : /desert-bush/.test(name) ? 'cactus' : /tree|fir/.test(name) ? 'tree' : /rock|boulder|crystal|heap|spikes/.test(name) ? 'stone' : 'leaves');

/** One thing beside the way: [near, middle, far] canvases with the foot at the bottom centre; a group (raceGroups.js) has its own shape, all others are square. look: 'autumn' | 'sunk' | none. */
async function prepare(name, look, { haze, foot }) {
    const group = RACE_GROUPS[name];
    if (group) return inSizes(await growTogether(foot ? { ...group, foot } : group, picture, haze), haze);
    const image = await picture(name);
    const whole = sheet(192, 192), ctx = whole.getContext('2d');
    ctx.lineJoin = ctx.lineCap = 'round';
    ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = 'rgb(30 45 50 / 0.24)'; // a soft shadow at its foot, or it would hover
    ctx.beginPath();
    ctx.ellipse(100, 181, 74, 10, 0, 0, TAU);
    ctx.fill();
    if (image) { // whole and unstretched, standing on the lower edge
        const grown = 192 / Math.max(image.naturalWidth, image.naturalHeight), wide = image.naturalWidth * grown, high = image.naturalHeight * grown;
        ctx.drawImage(image, (192 - wide) / 2, 192 - high * (look === 'sunk' ? 1 - SUNK : 1), wide, high);
    }
    else DRAWN[standIn(name)](ctx);
    if (look === 'autumn') { const all = ctx.getImageData(0, 0, 192, 192); turnLeaves(all.data); ctx.putImageData(all, 0, 0); }
    return inSizes(whole, haze);
}

// The same picture for near, middle and far, the far ones in haze.
function inSizes(whole, haze) {
    let from = whole;
    return SIZES.map((size, i) => {
        const side = Math.round((whole.width * size) / SIZES[0]), high = Math.round((whole.height * size) / SIZES[0]), canvas = sheet(side, high), into = canvas.getContext('2d');
        into.imageSmoothingQuality = 'high';
        into.drawImage(from, 0, 0, side, high);
        from = canvas;
        const veiled = sheet(side, high), over = veiled.getContext('2d');
        over.drawImage(canvas, 0, 0);
        over.globalCompositeOperation = 'source-atop';
        over.globalAlpha = VEIL[i];
        over.fillStyle = haze;
        over.fillRect(0, 0, side, high);
        return veiled;
    });
}

/** Everything that grows in a land: { plants, far, row, rim } (rim: null where it has none) with entries { sizes, wide, until }; `until` is where its share of 0..1 ends. */
export async function preparePlants(land) {
    const made = new Map();
    const of = (name, look) => { const key = `${name}|${look ?? ''}`; if (!made.has(key)) made.set(key, prepare(name, look, land)); return made.get(key); };
    const list = async (entries) => {
        const all = entries.reduce((sum, [, , often]) => sum + often, 0);
        let until = 0;
        return Promise.all(entries.map(async ([name, wide, often, look]) => { until += often / all; const end = until; return { sizes: await of(name, look), wide, until: end }; }));
    };
    const [plants, far, row, rim] = await Promise.all([list(land.plants), list(land.far), of(land.row[0]), land.rim ? list(land.rim) : null]);
    return { plants, far, row: { sizes: row, wide: land.row[1] }, rim };
}

/** The size to draw from for `px` device pixels. */
export const fitting = (sizes, px) => (px > sizes[1].width * 1.15 ? sizes[0] : px > sizes[2].width * 1.2 ? sizes[1] : sizes[2]);
