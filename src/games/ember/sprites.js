// The little pictures of "Funkenfluss", drawn once: sparks in the shape of the dragon's element, soft glows, and the void
// – patches without an edge, darker in the middle. All in light tones; the colour comes when they are painted.
export const CELL = 96, ACROSS = 3; // px of one picture on the sheet, pictures side by side
export const GLOW = 0, SPARK = 1, SHAPE = 2, BLOT = 3, WISP = 4, DEEP = 5, RING = 6, STAR = 7, MOTE = 8;
export const SHADED = [BLOT, WISP, DEEP]; // their own grey counts: it makes the middle darker
const TAU = Math.PI * 2;

const glow = (ctx, stops) => {
    const fill = ctx.createRadialGradient(0, 0, 0, 0, 0, 0.5);
    for (const [at, alpha] of stops) fill.addColorStop(at, `rgb(255 255 255 / ${alpha})`);
    ctx.fillStyle = fill;
    ctx.fillRect(-0.5, -0.5, 1, 1);
};
// The warm heart of a spark: the painter keeps its colour whatever the spark's own colour is (gl.js).
const heart = (ctx, r) => {
    const fill = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    fill.addColorStop(0, 'rgb(255 208 124)');
    fill.addColorStop(0.55, 'rgb(255 208 124 / 0.85)');
    fill.addColorStop(1, 'rgb(255 208 124 / 0)');
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fill();
};
const path = (ctx, points, close = true) => {
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    if (close) ctx.closePath();
};

// The element's own spark, about 0.6 wide, upright.
const SHAPES = {
    crystal(ctx) { // a snow crystal
        ctx.lineWidth = 0.055;
        for (let arm = 0; arm < 6; arm++) {
            ctx.rotate(TAU / 6);
            path(ctx, [[0, 0], [0, -0.36]], false);
            ctx.stroke();
            path(ctx, [[-0.1, -0.33], [0, -0.22], [0.1, -0.33]], false);
            ctx.stroke();
        }
    },
    star(ctx) {
        path(ctx, Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 0.16 : 0.38, a = (i * TAU) / 10; return [Math.sin(a) * r, -Math.cos(a) * r]; }));
        ctx.fill();
    },
    twinkle(ctx) { // a star with four rays, the upright ones longer
        path(ctx, Array.from({ length: 8 }, (_, i) => { const r = i % 2 ? 0.1 : i % 4 ? 0.26 : 0.4, a = (i * TAU) / 8; return [Math.sin(a) * r, -Math.cos(a) * r]; }));
        ctx.fill();
    },
    leaf(ctx) {
        ctx.beginPath();
        ctx.moveTo(0, -0.38);
        ctx.quadraticCurveTo(0.32, -0.02, 0, 0.34);
        ctx.quadraticCurveTo(-0.32, -0.02, 0, -0.38);
        ctx.fill();
    },
    drop(ctx) {
        ctx.beginPath();
        ctx.moveTo(0, -0.38);
        ctx.bezierCurveTo(0.12, -0.12, 0.26, 0, 0.26, 0.12);
        ctx.arc(0, 0.12, 0.26, 0, Math.PI);
        ctx.bezierCurveTo(-0.26, 0, -0.12, -0.12, 0, -0.38);
        ctx.fill();
    },
    flame(ctx) {
        ctx.beginPath();
        ctx.moveTo(0.04, -0.4);
        ctx.bezierCurveTo(0.1, -0.16, 0.28, -0.08, 0.25, 0.14);
        ctx.bezierCurveTo(0.22, 0.4, -0.22, 0.4, -0.25, 0.14);
        ctx.bezierCurveTo(-0.26, 0, -0.14, -0.04, -0.12, -0.18);
        ctx.bezierCurveTo(-0.04, -0.12, 0.02, -0.22, 0.04, -0.4);
        ctx.fill();
    },
    gem(ctx) {
        path(ctx, [[0, -0.38], [0.24, -0.12], [0.16, 0.3], [-0.16, 0.3], [-0.24, -0.12]]);
        ctx.fill();
    },
};

// The void: a patch without light and colour. No edge anywhere, darker towards its middle; the tone comes when it is painted
// (grey here: 255 keeps the tone, less darkens it). Nothing in it is a thing or a being.
function blot(ctx, x, y, r, deep, alpha) {
    const fill = ctx.createRadialGradient(x, y, 0, x, y, r), level = (share) => Math.round(255 * (1 - deep * share));
    for (const [at, dark, thick] of [[0, 1, 1], [0.35, 0.8, 0.9], [0.65, 0.3, 0.5], [0.85, 0.05, 0.16], [1, 0, 0]]) fill.addColorStop(at, `rgb(${level(dark)} ${level(dark)} ${level(dark)} / ${alpha * thick})`);
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
}
// a smear of it: a few patches that run into each other along a bent way
function wisp(ctx, seed) {
    for (let i = 0; i < 5; i++) {
        const along = i / 4 - 0.5, chance = (i * 0.618 + seed) % 1;
        blot(ctx, along * 0.52, Math.sin(along * 3 + seed) * 0.12, 0.17 + 0.09 * chance, 0.5, 0.6);
    }
}

/** The sheet with all pictures. shape: one of SPARK_SHAPES in src/data/ember.js. */
export function drawSprites(shape) {
    const sheet = document.createElement('canvas');
    sheet.width = sheet.height = CELL * ACROSS;
    const ctx = sheet.getContext('2d');
    const draw = (cell, paint) => {
        ctx.save();
        ctx.beginPath();
        ctx.rect((cell % ACROSS) * CELL, Math.floor(cell / ACROSS) * CELL, CELL, CELL);
        ctx.clip();
        ctx.translate(((cell % ACROSS) + 0.5) * CELL, (Math.floor(cell / ACROSS) + 0.5) * CELL);
        ctx.scale(CELL * 0.98, CELL * 0.98);
        ctx.fillStyle = ctx.strokeStyle = '#fff';
        ctx.lineCap = ctx.lineJoin = 'round';
        paint();
        ctx.restore();
    };
    draw(GLOW, () => glow(ctx, [[0, 0.85], [0.18, 0.5], [0.45, 0.16], [0.75, 0.04], [1, 0]]));
    draw(SPARK, () => { glow(ctx, [[0, 1], [0.16, 1], [0.26, 0.55], [0.55, 0.14], [1, 0]]); heart(ctx, 0.11); });
    draw(SHAPE, () => {
        glow(ctx, [[0, 0.5], [0.5, 0.18], [1, 0]]);
        ctx.fillStyle = ctx.strokeStyle = '#fff';
        SHAPES[shape](ctx);
        heart(ctx, 0.13);
    });
    draw(BLOT, () => blot(ctx, 0, 0, 0.48, 0.45, 0.85));
    draw(WISP, () => wisp(ctx, 0.7));
    draw(DEEP, () => blot(ctx, 0, 0, 0.5, 0.75, 0.95));
    draw(RING, () => {
        const fill = ctx.createRadialGradient(0, 0, 0.26, 0, 0, 0.48);
        fill.addColorStop(0, 'rgb(255 255 255 / 0)');
        fill.addColorStop(0.65, 'rgb(255 255 255 / 0.7)');
        fill.addColorStop(1, 'rgb(255 255 255 / 0)');
        ctx.fillStyle = fill;
        ctx.fillRect(-0.5, -0.5, 1, 1);
    });
    draw(STAR, () => { // a long soft twinkle
        glow(ctx, [[0, 0.8], [0.2, 0.3], [0.6, 0.06], [1, 0]]);
        ctx.fillStyle = '#fff';
        path(ctx, Array.from({ length: 8 }, (_, i) => { const r = i % 2 ? 0.055 : 0.47, a = (i * TAU) / 8; return [Math.sin(a) * r, -Math.cos(a) * r]; }));
        ctx.fill();
    });
    draw(MOTE, () => glow(ctx, [[0, 1], [0.3, 0.9], [0.42, 0.25], [1, 0]]));
    return sheet;
}
