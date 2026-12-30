// The golden first letter of a page on its painted square (its strokes: src/data/bookLetters.js).
import { BOOK_LETTERS } from '../../data/bookLetters.js';
import { DRAWN_ONCE, gold, INK, shade } from './gilding.js';

const STEPS = 9, TAU = Math.PI * 2; // STEPS: from one point of a stroke to the next

/** The edge of a stroke that swells: a closed line round it. points: [x, y, width]. Pure. */
export function edgeOf(points) {
    const at = (n) => points[Math.max(0, Math.min(points.length - 1, n))], line = [];
    for (let n = 0; n < points.length - 1; n++) for (let k = 0; k < STEPS + (n === points.length - 2); k++) {
        const t = k / STEPS, [a, b, c, d] = [at(n - 1), at(n), at(n + 1), at(n + 2)];
        line.push(b.map((_, i) => 0.5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t ** 3)));
    }
    const beside = (way) => line.map(([x, y, broad], n) => {
        const [x0, y0] = line[Math.max(0, n - 1)], [x1, y1] = line[Math.min(line.length - 1, n + 1)], far = Math.hypot(x1 - x0, y1 - y0) || 1, half = Math.max(1, broad) / 2 * way;
        return [x - (y1 - y0) / far * half, y + (x1 - x0) / far * half];
    });
    return [...beside(1), ...beside(-1).reverse()];
}

const pathOf = (points) => { const path = new Path2D(); points.forEach(([x, y], n) => (n ? path.lineTo(x, y) : path.moveTo(x, y))); path.closePath(); return path; };

/** Fine white scrolls and dots, as a pen lays them on the colour. */
function filigree(ctx) {
    ctx.strokeStyle = 'rgb(255 246 224 / 0.6)'; ctx.fillStyle = 'rgb(255 246 224 / 0.78)'; ctx.lineWidth = 1.1;
    for (const [x, y, way, from] of [[24, 24, 1, 0.6], [76, 24, -1, 2.5], [24, 76, -1, -0.6], [76, 76, 1, 3.7], [50, 50, 1, 1.8]]) {
        ctx.beginPath();
        for (let t = 0; t <= 1; t += 0.02) { const r = 16 * (1 - t * 0.8), a = from + way * TAU * 1.5 * t; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
        ctx.stroke();
        for (const t of [0, 0.16, 0.32, 0.48]) { const r = 16 * (1 - t * 0.8) + 3.2, a = from + way * TAU * 1.5 * t; ctx.beginPath(); ctx.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, 1.5, 0, TAU); ctx.fill(); }
    }
}

/** colour: of its square. -> a canvas of size x size px */
export function drawInitial(letter, colour, size, ratio) {
    const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d', DRAWN_ONCE), strokes = BOOK_LETTERS[letter]?.map((points) => pathOf(edgeOf(points)));
    canvas.width = canvas.height = Math.round(size * ratio);
    ctx.scale(size * ratio / 100, size * ratio / 100);
    ctx.lineJoin = ctx.lineCap = 'round';
    const square = (inset, fill) => { ctx.fillStyle = fill; ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.rect(inset, inset, 100 - 2 * inset, 100 - 2 * inset); ctx.fill(); ctx.stroke(); };
    square(1, gold(ctx, 2, 50, 48));
    square(7, colour);
    const deep = ctx.createLinearGradient(0, 7, 0, 93);
    deep.addColorStop(0, shade(colour, 0.16)); deep.addColorStop(1, shade(colour, -0.3));
    ctx.fillStyle = deep; ctx.fillRect(7.7, 7.7, 84.6, 84.6);
    filigree(ctx);
    ctx.translate(50, 50); ctx.scale(0.8, 0.8); ctx.translate(-50, -50);
    if (strokes) {
        ctx.strokeStyle = INK; ctx.lineWidth = 5; strokes.forEach((path) => ctx.stroke(path));
        ctx.fillStyle = '#fff3c4'; strokes.forEach((path) => ctx.fill(path)); // the rim where the light falls on the raised gold
        ctx.clip(strokes.reduce((all, path) => { all.addPath(path); return all; }, new Path2D())); ctx.translate(1.5, 1.7);
        ctx.fillStyle = gold(ctx, 6, 50, 48); strokes.forEach((path) => ctx.fill(path));
        return canvas;
    }
    ctx.font = "700 104px Georgia, 'Noto Serif', serif"; ctx.textAlign = 'center';
    const { width, actualBoundingBoxAscent: up } = ctx.measureText(letter), by = Math.min(1, 96 / width);
    ctx.translate(50, 50 + up * by / 2); ctx.scale(by, by);
    ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.strokeText(letter, 0, 0);
    ctx.fillStyle = gold(ctx, -40, -up / 2, up * 0.6); ctx.fillText(letter, 0, 0);
    return canvas;
}
