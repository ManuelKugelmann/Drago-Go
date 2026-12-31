// The small things of the background, drawn by code: light without an edge, leaf, petal, flake and bird with a lighter and a darker side.
import { shinePixels } from './shine.js';
import { CELLS } from './timing.js';

const LEAF = '#8a9c4e', PETAL = '#dc8f98', SPARK = '#ffb45e', DUST = '#fff2cf', BIRD = '#5d5560';

/** A round light that runs out. stops: [share of the radius, how much of it] */
function light(ctx, half, rgb, stops) {
    const glow = ctx.createRadialGradient(half, half, 0, half, half, half);
    for (const [at, much] of stops) glow.addColorStop(at, `rgb(${rgb} / ${much})`);
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 2 * half, 2 * half);
}

/** A thin gleam that is broadest in the middle. */
function ray(ctx, half, long, thick, turn) {
    ctx.save();
    ctx.translate(half, half);
    ctx.rotate(turn);
    ctx.beginPath();
    ctx.moveTo(-long, 0);
    ctx.quadraticCurveTo(0, -thick, long, 0);
    ctx.quadraticCurveTo(0, thick, -long, 0);
    ctx.fill();
    ctx.restore();
}

const DRAW = {
    lamp: (ctx, half) => light(ctx, half, '255 190 105', [[0, 0.75], [0.22, 0.42], [0.55, 0.13], [1, 0]]),
    // the light round it (shine.js)
    shine(ctx, half, cell, tint, line) {
        const px = 2 * half;
        ctx.putImageData(new ImageData(shinePixels(px, line), px, px), 0, 0);
    },
    star(ctx, half) {
        light(ctx, half, '214 228 255', [[0, 0.5], [0.4, 0.12], [1, 0]]);
        ctx.fillStyle = '#f4f8ff';
        ray(ctx, half, half * 0.92, half * 0.16, 0);
        ray(ctx, half, half * 0.92, half * 0.16, Math.PI / 2);
    },
    // yellow all through and without an edge: a pale disc looks grey while it comes and goes over a dark lawn
    firefly(ctx, half) {
        light(ctx, half, '206 226 70', [[0, 0.7], [0.18, 0.45], [0.5, 0.14], [1, 0]]);
        light(ctx, half, '255 246 120', [[0, 1], [0.1, 0.95], [0.24, 0]]);
    },
    // a handful of motes that hang in the light together
    dust(ctx, half, cell, tint = DUST) {
        ctx.fillStyle = tint;
        for (let i = 0; i < 9; i++) {
            const turn = i * 2.4, far = half * 0.86 * Math.sqrt((i + 0.6) / 9.6);
            ctx.globalAlpha = 0.45 + 0.5 * ((i * 0.37) % 1);
            ctx.beginPath();
            ctx.arc(half + Math.cos(turn) * far, half + Math.sin(turn) * far, half * (0.018 + 0.016 * ((i * 0.61) % 1)), 0, 7);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
    },
    glint(ctx, half) {
        ctx.fillStyle = '#eefaff';
        ray(ctx, half, half * 0.95, half * 0.075, 0);
        ctx.translate(half * 0.2, half * 0.16);
        ray(ctx, half, half * 0.5, half * 0.05, 0);
    },
    flake: (ctx, half) => light(ctx, half, '248 252 255', [[0, 1], [0.45, 0.9], [0.75, 0.3], [1, 0]]),
    spark(ctx, half, cell, tint = SPARK) {
        const [r, g, b] = [1, 3, 5].map((at) => Number.parseInt(tint.slice(at, at + 2), 16));
        light(ctx, half, `${r} ${g} ${b}`, [[0, 0.8], [0.25, 0.32], [0.6, 0.08], [1, 0]]);
        ctx.fillStyle = '#fff0cf';
        ctx.beginPath();
        ctx.arc(half, half, half * 0.14, 0, 7);
        ctx.fill();
    },
    // the drop, then the ring it leaves, seen at a slant
    drop(ctx, half, cell) {
        ctx.fillStyle = ctx.strokeStyle = '#e6f6ff';
        ctx.beginPath();
        if (cell === 0) {
            ctx.moveTo(half, half * 0.62);
            ctx.quadraticCurveTo(half * 1.16, half * 1.05, half, half * 1.14);
            ctx.quadraticCurveTo(half * 0.84, half * 1.05, half, half * 0.62);
            ctx.fill();
            return;
        }
        for (const [far, much] of [[0.92, 0.9], [0.55, 0.45]]) {
            ctx.globalAlpha = much;
            ctx.lineWidth = half * 0.05;
            ctx.beginPath();
            ctx.ellipse(half, half, half * far, half * far * 0.3, 0, 0, 7);
            ctx.stroke();
        }
        ctx.globalAlpha = 1;
    },
    // it turns round its long axis: broad, narrow, its other side
    leaf(ctx, half, cell, tint = LEAF) {
        const broad = Math.cos((cell / CELLS.leaf) * Math.PI * 2), wide = half * (0.12 + 0.34 * Math.abs(broad));
        ctx.translate(half, half);
        ctx.rotate(-0.6);
        const side = (sign) => { ctx.beginPath(); ctx.moveTo(-half * 0.8, 0); ctx.quadraticCurveTo(-half * 0.05, sign * wide * 2, half * 0.72, 0); ctx.closePath(); ctx.fill(); };
        ctx.fillStyle = tint;
        side(1);
        side(-1);
        ctx.fillStyle = broad > 0 ? 'rgb(255 250 220 / 0.32)' : 'rgb(30 24 40 / 0.28)';
        side(-1);
        ctx.strokeStyle = 'rgb(40 34 30 / 0.45)';
        ctx.lineWidth = half * 0.06;
        ctx.beginPath();
        ctx.moveTo(-half * 0.95, 0);
        ctx.lineTo(half * 0.6, 0);
        ctx.stroke();
    },
    // it turns as a leaf does: narrow where it grew, broad and with a notch at its other end, a light rim, no rib
    petal(ctx, half, cell, tint = PETAL) {
        const broad = Math.cos((cell / CELLS.petal) * Math.PI * 2), wide = half * (0.16 + 0.44 * Math.abs(broad)), bent = half * 0.2 * (1 - Math.abs(broad)); // edge-on it is seen to be hollow
        ctx.translate(half, half);
        ctx.rotate(-0.6);
        ctx.beginPath();
        ctx.moveTo(-half * 0.62, bent);
        ctx.bezierCurveTo(-half * 0.42, -wide * 0.75 - bent, half * 0.1, -wide * 1.3 - bent, half * 0.56, -wide * 0.62 - bent * 0.4);
        ctx.quadraticCurveTo(half * 0.66, -wide * 0.2, half * 0.5, 0);
        ctx.quadraticCurveTo(half * 0.7, wide * 0.24, half * 0.54, wide * 0.66 - bent * 0.4);
        ctx.bezierCurveTo(half * 0.08, wide * 1.3 - bent * 0.6, -half * 0.42, wide * 0.75, -half * 0.62, bent);
        ctx.closePath();
        ctx.fillStyle = tint;
        ctx.fill();
        const shade = ctx.createLinearGradient(-half * 0.62, 0, half * 0.62, 0);
        for (const [at, colour] of broad > 0 ? [[0, 'rgb(120 40 60 / 0.3)'], [0.45, 'rgb(255 240 236 / 0)'], [1, 'rgb(255 244 238 / 0.5)']] : [[0, 'rgb(90 34 56 / 0.36)'], [1, 'rgb(90 34 56 / 0.1)']]) shade.addColorStop(at, colour);
        ctx.fillStyle = shade;
        ctx.fill();
        const rim = ctx.createLinearGradient(-half * 0.1, 0, half * 0.62, 0);
        for (const [at, much] of [[0, 0], [1, broad > 0 ? 0.6 : 0.3]]) rim.addColorStop(at, `rgb(255 240 232 / ${much})`);
        ctx.strokeStyle = rim;
        ctx.lineWidth = half * 0.045;
        ctx.stroke();
    },
    // far away and from the side: body and two wings, up, level, down, level
    bird(ctx, half, cell, tint = BIRD) {
        const up = [0.62, 0.16, -0.34, 0.16][cell] * half;
        ctx.translate(half, half);
        ctx.fillStyle = tint;
        ctx.beginPath();
        ctx.ellipse(0, 0, half * 0.3, half * 0.085, -0.06, 0, 7);
        ctx.fill();
        for (const [tip, much] of [[-0.5, 0.7], [0.12, 1]]) {
            ctx.globalAlpha = much;
            ctx.beginPath();
            ctx.moveTo(half * 0.16, 0);
            ctx.quadraticCurveTo(half * (tip + 0.3), -up * 0.9, half * tip, -up);
            ctx.quadraticCurveTo(half * (tip + 0.02), -up * 0.35, -half * 0.12, half * 0.03);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
    },
};

/** Draws one of them over the whole of a square canvas, in px. line: of data/ambient.js, or as much of it as its kind and its tint. */
export function drawKind(canvas, line, cell) {
    const ctx = canvas.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    DRAW[line.kind](ctx, canvas.width / 2, cell, line.tint, line);
}

/** One of them as a picture of its own, px wide. */
export function pictureOf(line, px, cell = 0) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = px;
    drawKind(canvas, line, cell);
    return canvas;
}
