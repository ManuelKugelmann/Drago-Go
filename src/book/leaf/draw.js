// Paints a page of the book: the parchment in its binding and the border of vines (vines.js) with leaf gold. After old handwritten books, all drawn by code.
import { seeded } from '../../dragons/random.js';
import { pressed } from '../press/picture.js';
import { gold, INK, shade } from './gilding.js';

const TAU = Math.PI * 2, FINE = 0.42; // how fine the strokes are in what is small
const GOLDEN = 5; // of the eight kinds of leaves: the one laid out in gold
const ENLARGED = 2.4, BLADES = 34;
const px = (v) => Math.round(v * 10) / 10;

function leaf(ctx, { x, y, turn, long, kind, small }, colours) {
    const colour = kind === GOLDEN ? '#d9a441' : colours[kind % colours.length];
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    ctx.lineCap = 'round';
    ctx.strokeStyle = INK;
    ctx.lineWidth = small ? 0.5 : 0.7;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(long * 0.36, 0); ctx.stroke();
    const at = long * 0.3, l = long * 0.8, w = long * 0.42;
    ctx.beginPath();
    if (kind % 2) { // three lobes, like ivy
        ctx.moveTo(at, 0);
        ctx.bezierCurveTo(at - l * 0.1, -w * 0.7, at + l * 0.1, -w * 1.25, at + l * 0.32, -w * 1.1);
        ctx.quadraticCurveTo(at + l * 0.4, -w * 0.7, at + l * 0.46, -w * 0.5);
        ctx.quadraticCurveTo(at + l * 0.8, -w * 0.5, at + l, 0);
        ctx.quadraticCurveTo(at + l * 0.8, w * 0.5, at + l * 0.46, w * 0.5);
        ctx.quadraticCurveTo(at + l * 0.4, w * 0.7, at + l * 0.32, w * 1.1);
        ctx.bezierCurveTo(at + l * 0.1, w * 1.25, at - l * 0.1, w * 0.7, at, 0);
    } else { // a slim one that bends
        ctx.moveTo(at * 0.6, 0);
        ctx.bezierCurveTo(at + l * 0.15, -w * 1.1, at + l * 0.7, -w * 0.9, at + l * 1.1, -w * 0.25);
        ctx.bezierCurveTo(at + l * 0.75, w * 0.35, at + l * 0.3, w * 0.55, at * 0.6, 0);
    }
    const body = ctx.createLinearGradient(at, -w, at + l * 0.4, w);
    body.addColorStop(0, shade(colour, 0.42));
    body.addColorStop(0.5, colour);
    body.addColorStop(1, shade(colour, -0.35));
    ctx.fillStyle = body;
    ctx.fill();
    ctx.lineWidth = small ? 0.45 : 0.65;
    ctx.stroke();
    if (!small) { ctx.strokeStyle = shade(colour, 0.7); ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(at + l * 0.1, 0); ctx.quadraticCurveTo(at + l * 0.5, -w * 0.12, at + l * 0.86, -w * 0.05); ctx.stroke(); }
    ctx.restore();
}

function drop(ctx, { x, y, r, turn }) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.45;
    for (let n = 0; n < 6; n++) { const a = turn + n / 6 * TAU; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); ctx.lineTo(x + Math.cos(a) * r * 1.9, y + Math.sin(a) * r * 1.9); ctx.stroke(); }
    ctx.fillStyle = gold(ctx, x - r, y, r);
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke();
}

function flower(ctx, x, y, r, colour, turn) {
    for (let n = 0; n < 5; n++) {
        const a = turn + n / 5 * TAU, cx = x + Math.cos(a) * r * 0.52, cy = y + Math.sin(a) * r * 0.52, body = ctx.createRadialGradient(x, y, r * 0.1, cx, cy, r * 0.62);
        body.addColorStop(0, shade(colour, -0.35)); body.addColorStop(0.55, colour); body.addColorStop(1, shade(colour, 0.5));
        ctx.fillStyle = body; ctx.strokeStyle = INK; ctx.lineWidth = 0.6;
        ctx.beginPath(); ctx.ellipse(cx, cy, r * 0.52, r * 0.43, a, 0, TAU); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = gold(ctx, x, y, r * 0.3);
    ctx.beginPath(); ctx.arc(x, y, r * 0.26, 0, TAU); ctx.fill(); ctx.stroke();
}

function line(ctx, points, broad, colour) {
    ctx.lineCap = 'round';
    for (const [width, ink] of [[broad + 1.1, INK], [broad, colour]]) {
        ctx.strokeStyle = ink;
        for (let n = 1; n < points.length; n++) { ctx.lineWidth = width * (points[n][2] ?? 1); ctx.beginPath(); ctx.moveTo(...points[n - 1].slice(0, 2)); ctx.lineTo(...points[n].slice(0, 2)); ctx.stroke(); }
    }
}

const BLOCK = 5, ROUND = 9; // px: the edges of the pages under this one, seen at its right and lower side; how round its corners are
/** The skin the page is written on. It lies in its binding of leather, sewn in at the left, on all the pages that come after it. */
export function drawParchment(ctx, width, height, seed = 5) {
    ctx.fillStyle = '#3d2417';
    ctx.fillRect(0, 0, width, height);
    for (let n = BLOCK; n >= 0; n--) {
        ctx.fillStyle = n ? (n % 2 ? '#c9b283' : '#8f7548') : '#efe0bd';
        ctx.beginPath(); ctx.roundRect(-ROUND, 0, width - BLOCK + n - 1 + ROUND, height - BLOCK + n - 1, [0, ROUND * 0.7, ROUND, 0]); ctx.fill();
    }
    ctx.clip(); // from here on only the page itself
    const chance = seeded(seed);
    for (let n = 0; n < 60; n++) { // clouds in the skin
        const x = chance() * width, y = chance() * height, r = 30 + chance() * 130, cloud = ctx.createRadialGradient(x, y, 0, x, y, r), dark = chance() < 0.5;
        cloud.addColorStop(0, dark ? 'rgb(150 112 60 / 0.05)' : 'rgb(255 250 232 / 0.09)'); cloud.addColorStop(1, 'rgb(150 112 60 / 0)');
        ctx.fillStyle = cloud; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    for (let n = 0; n < width * height / 260; n++) { ctx.fillStyle = `rgb(110 80 44 / ${px(0.05 + chance() * 0.13)})`; ctx.fillRect(chance() * width, chance() * height, 0.5 + chance() * 0.7, 0.5 + chance() * 0.7); }
    const edge = ctx.createRadialGradient(width / 2, height / 2, Math.min(width, height) * 0.42, width / 2, height / 2, Math.hypot(width, height) * 0.54);
    edge.addColorStop(0, 'rgb(120 78 34 / 0)'); edge.addColorStop(1, 'rgb(120 78 34 / 0.3)');
    ctx.fillStyle = edge; ctx.fillRect(0, 0, width, height);
    const fold = ctx.createLinearGradient(0, 0, 30, 0); // where it bends down to the thread
    for (const [at, dark] of [[0, 0.62], [0.16, 0.36], [0.45, 0.13], [1, 0]]) fold.addColorStop(at, `rgb(74 44 18 / ${dark})`);
    ctx.fillStyle = fold; ctx.fillRect(0, 0, 30, height);
}

/** border: of borderOf() (vines.js); look: of BOOK_LEAVES. Every second circle stays empty for what drawCarried() puts there. */
export function drawVines(ctx, { stems, shoots, leaves, blooms, drops }, look, seed) {
    const chance = seeded(seed + 1);
    for (const one of drops) drop(ctx, one);
    for (const one of leaves) if (!one.small) leaf(ctx, one, look.leaves);
    for (const { points } of shoots) line(ctx, points, 1.3, look.stem);
    for (const arc of stems) line(ctx, arc, 1.8, look.stem);
    for (const one of leaves) if (one.small) leaf(ctx, one, look.leaves);
    for (const { x, y, r } of blooms) flower(ctx, x, y, r, look.flower, chance() * TAU);
    shoots.forEach(({ x, y, r }, n) => { if (n % 2 === 0) flower(ctx, x, y, r * 0.95, n % 4 ? look.leaves[0] : look.flower, chance() * TAU); });
}

/** What the vines carry in their circles. art: its pictures, those that are there; without any it is flowers */
export function drawCarried(ctx, { shoots }, look, art) {
    const prints = new Map(), printed = (picture, wide, high) => { if (!prints.has(picture)) prints.set(picture, pressed(picture, wide, high, { fine: FINE, engraved: 0 })); return prints.get(picture); }; // the same thing hangs there again and again
    shoots.forEach(({ x, y, r, whole }, n) => {
        if (n % 2 === 0) return;
        const picture = art[(n >> 1) % art.length];
        if (!picture) { flower(ctx, x, y, r * 0.95, look.leaves[0], n); return; }
        const by = Math.min(whole * 1.25 / picture.height, whole * 1.35 / picture.width), wide = picture.width * by, high = picture.height * by;
        ctx.drawImage(printed(picture, wide, high), x - wide / 2, y - high / 2, wide, high);
    });
}

/** What grows under the words, on a little ground of ink, in the middle of a canvas of so many px; at most ENLARGED times as large as the picture itself is, which a drawing in ink bears (ratio: device pixels in a px) */
export function drawFoot(ctx, picture, width, height, ratio) {
    const by = Math.min((height - 14) / picture.height, (width * 0.7) / picture.width, ENLARGED / ratio), wide = picture.width * by, high = picture.height * by, x = width / 2, y = height - 8;
    ctx.drawImage(pressed(picture, wide, high, { fine: 0.8 }), x - wide / 2, y - high, wide, high);
    ctx.strokeStyle = INK;
    ctx.lineCap = 'round';
    for (const [from, to, down, broad] of [[-0.72, 0.66, 0, 1], [-0.5, 0.82, 2.6, 0.7], [-0.2, 0.42, 4.8, 0.5]]) {
        ctx.lineWidth = broad;
        ctx.beginPath(); ctx.moveTo(x + from * wide, y + down); ctx.quadraticCurveTo(x + (from + to) * wide / 2, y + down - 2.4, x + to * wide, y + down + 0.6); ctx.stroke();
    }
    // blades of grass before it: some of these plants end in a straight cut
    const tall = Math.min(26, high * 0.09);
    ctx.lineWidth = Math.max(0.8, tall / 17);
    for (let i = 0; i < BLADES; i++) {
        const at = i / (BLADES - 1) - 0.5, up = tall * (0.5 + 0.5 * Math.abs(Math.sin(i * 2.4))) * (1 - Math.abs(at)), root = x + at * wide * 0.62 + Math.sin(i * 5.1) * 3, tip = root + tall * (at * 0.7 + 0.3 * Math.sin(i * 3.7));
        ctx.beginPath(); ctx.moveTo(root, y + 1.5); ctx.quadraticCurveTo(root, y - up * 0.6, tip, y - up); ctx.stroke();
    }
}
