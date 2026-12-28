// The pump, painted: its body, its lever that goes up and down, and the water out of its spout, on one canvas that is drawn anew while somebody pumps; and a bucket, empty and full. Where a painted part is missing it is drawn by code.
import { artPath } from '../art.js';
import { letGo, unpacked } from '../unpacked.js';

const SIZE = 420; // px a side; the parts are painted on a square of this shape, the post in its middle (scripts/cut-pump.py)
/** On that square, shares of it: where the lever turns, how far (radians), and where the water leaves the spout and ends in the bucket. */
export const PIVOT = [0.63, 0.236], SWING = 0.55, SPOUT = { x: 0.283, from: 0.365, to: 0.9 };
const WOOD = '#8a6647', METAL = '#7d7355', INK = '#3b2a1c';

const sheet = (width, height = width) => Object.assign(document.createElement('canvas'), { width, height });
function stroke(ctx, width, colour, points) {
    for (const [wide, style] of [[width + 5, INK], [width, colour]]) {
        Object.assign(ctx, { lineWidth: wide, strokeStyle: style, lineCap: 'round', lineJoin: 'round' });
        ctx.beginPath();
        points.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x * SIZE, y * SIZE));
        ctx.stroke();
    }
}
const DRAWN = {
    pump(ctx) { stroke(ctx, 46, WOOD, [[0.5, 0.2], [0.5, 0.94]]); stroke(ctx, 16, METAL, [[0.44, 0.27], [0.32, 0.28], [SPOUT.x, SPOUT.from - 0.02]]); },
    lever(ctx) { stroke(ctx, 11, METAL, [PIVOT, [0.68, 0.4], [0.75, 0.64]]); },
};
function drawnBucket(full) {
    const canvas = sheet(120), ctx = canvas.getContext('2d');
    Object.assign(ctx, { lineWidth: 4, strokeStyle: INK, fillStyle: WOOD, lineJoin: 'round' });
    ctx.beginPath(); ctx.moveTo(14, 26); ctx.lineTo(28, 114); ctx.lineTo(92, 114); ctx.lineTo(106, 26); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = full ? '#8fc3d8' : '#4d3524';
    ctx.beginPath(); ctx.ellipse(60, 26, 46, 14, 0, 0, 7); ctx.fill(); ctx.stroke();
    return canvas;
}

/** -> { pump: a canvas, empty, full: pictures of a bucket, draw({ lever: 0 at rest .. 1 pressed down, water: 0..1 how strong, at: seconds }), leave() } */
export async function pumpPictures() {
    const [body, lever, empty, full] = await Promise.all(['farm/pump', 'farm/pump-lever', 'farm/bucket', 'farm/bucket-full'].map((art) => unpacked(artPath(art)).catch(() => null)));
    const pump = sheet(SIZE), ctx = pump.getContext('2d'), painted = body && lever;
    function draw({ lever: pressed, water, at }) {
        ctx.clearRect(0, 0, SIZE, SIZE);
        if (water > 0) pour(water, at);
        if (painted) ctx.drawImage(body, 0, 0, SIZE, SIZE); else DRAWN.pump(ctx);
        ctx.save();
        ctx.translate(PIVOT[0] * SIZE, PIVOT[1] * SIZE);
        ctx.rotate(-SWING * (1 - pressed));
        ctx.translate(-PIVOT[0] * SIZE, -PIVOT[1] * SIZE);
        if (painted) ctx.drawImage(lever, 0, 0, SIZE, SIZE); else DRAWN.lever(ctx);
        ctx.restore();
    }
    /** A clear stream with a few brighter threads that run down in it. */
    function pour(water, at) {
        const x = SPOUT.x * SIZE, [top, bottom] = [SPOUT.from * SIZE, SPOUT.to * SIZE], half = 11 * water;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(x - half * 0.7, top);
        ctx.quadraticCurveTo(x - half * 0.55, (top + bottom) / 2, x - half, bottom);
        ctx.lineTo(x + half, bottom);
        ctx.quadraticCurveTo(x + half * 0.55, (top + bottom) / 2, x + half * 0.7, top);
        ctx.closePath();
        ctx.fillStyle = 'rgb(168 208 224 / 0.86)';
        ctx.fill();
        ctx.clip();
        Object.assign(ctx, { strokeStyle: 'rgb(244 251 255 / 0.9)', lineWidth: 2.4, lineCap: 'round' });
        for (let i = 0; i < 6; i++) {
            const y = top + (((at * 1.9 + i * 0.37) % 1) * 1.2 - 0.1) * (bottom - top), aside = x + (((i * 0.61) % 1) - 0.5) * half * 1.5;
            ctx.beginPath(); ctx.moveTo(aside, y); ctx.lineTo(aside, y + 26); ctx.stroke();
        }
        ctx.restore();
    }
    draw({ lever: 0, water: 0, at: 0 });
    return { pump, empty: empty ?? drawnBucket(false), full: full ?? drawnBucket(true), draw, leave() { for (const one of [body, lever, empty, full]) letGo(one); } };
}
