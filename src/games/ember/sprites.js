// The little pictures of "Funkenfluss", drawn once: sparks in the shape of the dragon's element, soft glows, and the fluff
// of the grey – round, woolly, some of it with sleepy eyes. All in light tones; the colour comes when they are painted.
export const CELL = 96, ACROSS = 3; // px of one picture on the sheet, pictures side by side
export const GLOW = 0, SPARK = 1, SHAPE = 2, FLUFF = 3, WOOL = 4, SLEEPY = 5, RING = 6, STAR = 7, MOTE = 8;
const TAU = Math.PI * 2;

const glow = (ctx, stops) => {
    const fill = ctx.createRadialGradient(0, 0, 0, 0, 0, 0.5);
    for (const [at, alpha] of stops) fill.addColorStop(at, `rgb(255 255 255 / ${alpha})`);
    ctx.fillStyle = fill;
    ctx.fillRect(-0.5, -0.5, 1, 1);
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

// A ball of wool: many short curved hairs round a soft body.
function wool(ctx, hairs, seed, body = 0.3) {
    const fill = ctx.createRadialGradient(-0.07, -0.1, 0.02, 0, 0, body * 1.25);
    fill.addColorStop(0, 'rgb(255 255 255 / 1)');
    fill.addColorStop(0.55, 'rgb(205 205 215 / 0.95)');
    fill.addColorStop(1, 'rgb(170 170 190 / 0)');
    ctx.fillStyle = fill;
    ctx.fillRect(-0.5, -0.5, 1, 1);
    ctx.lineCap = 'round';
    for (let i = 0; i < hairs; i++) {
        const a = i * 2.39996 + seed, near = body * (0.35 + 0.5 * ((i * 0.618 + seed) % 1)), far = body * (1.05 + 0.4 * ((i * 0.377 + seed) % 1)), bend = i % 2 ? 0.5 : -0.5;
        ctx.strokeStyle = i % 3 ? 'rgb(214 214 226 / 0.55)' : 'rgb(255 255 255 / 0.6)';
        ctx.lineWidth = 0.018;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * near, Math.sin(a) * near);
        ctx.quadraticCurveTo(Math.cos(a + bend * 0.5) * (near + far) * 0.55, Math.sin(a + bend * 0.5) * (near + far) * 0.55, Math.cos(a + bend * 0.6) * far, Math.sin(a + bend * 0.6) * far);
        ctx.stroke();
    }
}

function sleepyFace(ctx) { // fast asleep and content: closed eyes, rosy cheeks, a small smile
    ctx.fillStyle = 'rgb(255 170 190 / 0.6)';
    for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(side * 0.17, 0.07, 0.045, 0.028, 0, 0, TAU);
        ctx.fill();
    }
    ctx.strokeStyle = 'rgb(38 34 66)';
    ctx.lineWidth = 0.028;
    for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(side * 0.1, -0.02, 0.055, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0.06, 0.04, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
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
    draw(SPARK, () => glow(ctx, [[0, 1], [0.16, 1], [0.26, 0.55], [0.55, 0.14], [1, 0]]));
    draw(SHAPE, () => {
        glow(ctx, [[0, 0.5], [0.5, 0.18], [1, 0]]);
        ctx.fillStyle = ctx.strokeStyle = '#fff';
        SHAPES[shape](ctx);
    });
    draw(FLUFF, () => wool(ctx, 34, 0.3));
    draw(WOOL, () => wool(ctx, 26, 1.7, 0.27));
    draw(SLEEPY, () => { wool(ctx, 60, 0.9, 0.3); sleepyFace(ctx); });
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
