// Paints a page of the book: parchment, the border of vines (vines.js) with leaf gold, the frame of the picture, the golden first letter. After old handwritten books, all drawn by code.
import { seeded } from '../../dragons/random.js';

const TAU = Math.PI * 2, INK = '#4a3020', TOWARDS = 'saturate(0.78) sepia(0.18) brightness(1.08)'; // what is painted comes a little towards the parchment
const px = (v) => Math.round(v * 10) / 10;

/** Leaf gold: raised, lit from the upper left. */
function gold(ctx, x, y, high) {
    const shine = ctx.createLinearGradient(x, y - high, x + high * 0.5, y + high);
    for (const [at, colour] of [[0, '#f9e7a4'], [0.35, '#dfb04a'], [0.55, '#f3d98a'], [0.75, '#bd8428'], [1, '#8d5c1c']]) shine.addColorStop(at, colour);
    return shine;
}
const shade = (hex, by) => `rgb(${[1, 3, 5].map((n) => { const v = parseInt(hex.slice(n, n + 2), 16); return Math.round(by > 0 ? v + (255 - v) * by : v * (1 + by)); })})`;

function leaf(ctx, { x, y, turn, long, kind, small }, colours) {
    const colour = colours[kind % colours.length];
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

/** The skin the page is written on. */
export function drawParchment(ctx, width, height, seed = 5) {
    ctx.fillStyle = '#efe0bd';
    ctx.fillRect(0, 0, width, height);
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
    ctx.save();
    ctx.filter = TOWARDS;
    shoots.forEach(({ x, y, r, whole }, n) => {
        if (n % 2 === 0) return;
        const picture = art[(n >> 1) % art.length];
        if (!picture) { flower(ctx, x, y, r * 0.95, look.leaves[0], n); return; }
        const by = Math.min(whole * 1.25 / picture.height, whole * 1.35 / picture.width), wide = picture.width * by, high = picture.height * by;
        ctx.drawImage(picture, x - wide / 2, y - high / 2, wide, high);
    });
    ctx.restore();
}

/** What grows under the words, on a little ground of ink, in the middle of a canvas of so many px; never larger than the picture itself is (ratio: device pixels in a px) */
export function drawFoot(ctx, picture, width, height, ratio) {
    const by = Math.min((height - 14) / picture.height, (width * 0.7) / picture.width, 1 / ratio), wide = picture.width * by, high = picture.height * by, x = width / 2, y = height - 8;
    ctx.save();
    ctx.filter = TOWARDS;
    ctx.drawImage(picture, x - wide / 2, y - high, wide, high);
    ctx.restore();
    ctx.strokeStyle = INK;
    ctx.lineCap = 'round';
    for (const [from, to, down, broad] of [[-0.72, 0.66, 0, 1], [-0.5, 0.82, 2.6, 0.7], [-0.2, 0.42, 4.8, 0.5]]) {
        ctx.lineWidth = broad;
        ctx.beginPath(); ctx.moveTo(x + from * wide, y + down); ctx.quadraticCurveTo(x + (from + to) * wide / 2, y + down - 2.4, x + to * wide, y + down + 0.6); ctx.stroke();
    }
}

/** The edge of a picture as a path of svg; arch: how far its upper edge is a bow. */
export function outlineOf({ left, top, right, bottom }, arch) {
    const lean = (right - left) * 0.22, middle = (left + right) / 2, high = top + arch * 0.35;
    const upper = arch ? `C${left} ${high} ${left + lean} ${top} ${middle} ${top}C${right - lean} ${top} ${right} ${high} ${right} ${top + arch}` : `L${right} ${top}`;
    return `M${left} ${bottom}L${left} ${top + arch}${upper}L${right} ${bottom}Z`;
}

/** Its frame: a bar of colour between two of gold. */
export function drawFrame(ctx, box, arch, colour) {
    const shine = ctx.createLinearGradient(box.left, box.top, box.right, box.bottom), edge = new Path2D(outlineOf(box, arch));
    for (let n = 0; n <= 12; n++) shine.addColorStop(n / 12, ['#f6df94', '#c8923a', '#eccb74', '#a9742a'][n % 4]);
    ctx.lineJoin = 'miter';
    for (const [broad, ink] of [[9, INK], [7.6, shine], [4, INK], [3, colour]]) { ctx.lineWidth = broad; ctx.strokeStyle = ink; ctx.stroke(edge); }
}

/** The golden first letter on its painted square, with fine white scrolls. -> a canvas of size x size px */
export function drawInitial(letter, colour, size, ratio) {
    const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
    canvas.width = canvas.height = Math.round(size * ratio);
    ctx.scale(size * ratio / 64, size * ratio / 64);
    const square = (inset, fill) => { ctx.fillStyle = fill; ctx.strokeStyle = INK; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.rect(inset, inset, 64 - 2 * inset, 64 - 2 * inset); ctx.fill(); ctx.stroke(); };
    square(1, gold(ctx, 1, 32, 31));
    square(4.6, colour);
    const deep = ctx.createRadialGradient(32, 30, 6, 32, 32, 40);
    deep.addColorStop(0, 'rgb(255 255 255 / 0.16)'); deep.addColorStop(1, 'rgb(0 0 0 / 0.3)');
    ctx.fillStyle = deep; ctx.fillRect(5, 5, 54, 54);
    ctx.strokeStyle = 'rgb(255 246 224 / 0.62)'; ctx.fillStyle = 'rgb(255 246 224 / 0.75)'; ctx.lineWidth = 0.8;
    for (const [x, y, way, from] of [[17, 17, 1, 0.6], [47, 17, -1, 2.5], [17, 47, -1, -0.6], [47, 47, 1, 3.7]]) {
        ctx.beginPath();
        for (let t = 0; t <= 1; t += 0.02) { const r = 10.4 * (1 - t * 0.8), a = from + way * TAU * 1.5 * t; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
        ctx.stroke();
        for (const t of [0, 0.22, 0.44]) { const r = 10.4 * (1 - t * 0.8) + 2.2, a = from + way * TAU * 1.5 * t; ctx.beginPath(); ctx.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, 1.1, 0, TAU); ctx.fill(); }
    }
    ctx.font = "700 53px Georgia, 'Noto Serif', serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
    const { width, actualBoundingBoxAscent: up } = ctx.measureText(letter), by = Math.min(1, 48 / width);
    ctx.translate(32, 32 + up * by / 2); ctx.scale(by, by);
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.strokeText(letter, 0, 0);
    ctx.fillStyle = gold(ctx, -20, -up / 2, up * 0.6); ctx.fillText(letter, 0, 0);
    return canvas;
}
