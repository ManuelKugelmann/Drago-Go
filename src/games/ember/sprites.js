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

// A ball of fluff: soft puffs round a soft body, light from above, with a few curls of wool on it.
function wool(ctx, puffs, seed, body) {
    const chance = (i) => ((i * 0.618 + seed) % 1), soft = (x, y, r, tone, alpha) => {
        const fill = ctx.createRadialGradient(x - r * 0.2, y - r * 0.3, r * 0.1, x, y, r);
        fill.addColorStop(0, `rgb(${tone} / ${alpha})`);
        fill.addColorStop(0.6, `rgb(${tone} / ${alpha * 0.8})`);
        fill.addColorStop(1, `rgb(${tone} / 0)`);
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
        ctx.fill();
    };
    for (let i = 0; i < puffs; i++) { // the puffs of the edge, darker below
        const a = (i / puffs) * TAU + seed, far = body * (0.78 + 0.16 * chance(i * 3)), low = Math.sin(a) * 0.5 + 0.5, tone = Math.round(225 - 62 * low);
        soft(Math.cos(a) * far, Math.sin(a) * far * 0.92, body * (0.5 + 0.16 * chance(i)), `${tone} ${tone} ${tone + 12}`, 0.95);
    }
    soft(0, 0, body * 1.08, '226 226 236', 1);
    soft(-body * 0.2, -body * 0.32, body * 0.66, '255 255 255', 0.85);
    ctx.lineCap = 'round';
    ctx.lineWidth = 0.014;
    for (let i = 0; i < puffs; i++) { // curls
        const a = i * 2.39996 + seed, far = body * (0.45 + 0.6 * chance(i * 7)), r = body * (0.14 + 0.1 * chance(i * 5)), turn = chance(i * 11) * TAU;
        ctx.strokeStyle = i % 2 ? 'rgb(255 255 255 / 0.6)' : 'rgb(150 150 178 / 0.5)';
        ctx.beginPath();
        ctx.arc(Math.cos(a) * far, Math.sin(a) * far * 0.92, r, turn, turn + 3.6);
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
    draw(FLUFF, () => wool(ctx, 9, 0.3, 0.3));
    draw(WOOL, () => wool(ctx, 7, 1.7, 0.28));
    draw(SLEEPY, () => { wool(ctx, 13, 0.9, 0.33); sleepyFace(ctx); });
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
