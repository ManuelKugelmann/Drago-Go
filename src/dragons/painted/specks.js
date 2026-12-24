// Paints the small things that float about a dragon of an element: soft, without an outline. All of them are on one
// small sheet that is drawn once, when the first is needed.
const CELL = 64;

const glow = (ctx, radius, stops) => {
    const tone = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
    for (const [at, colour] of stops) tone.addColorStop(at, colour);
    ctx.fillStyle = tone;
    ctx.fillRect(-CELL / 2, -CELL / 2, CELL, CELL);
};

/** A colour that fades from the middle outwards; stops: [share of the radius, how much of it]. */
function faded(ctx, radius, colour, stops) {
    const tone = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
    for (const [at, much] of stops) tone.addColorStop(at, `rgba(${colour},${much})`);
    return tone;
}

const PAINT = {
    ember(ctx) {
        glow(ctx, 31, [[0, 'rgba(255,214,110,0.95)'], [0.45, 'rgba(255,170,60,0.6)'], [1, 'rgba(255,140,40,0)']]);
        const flame = (wide, top, foot) => { ctx.beginPath(); ctx.moveTo(3, -top); ctx.bezierCurveTo(2, -top / 2, wide * 1.3, 0, wide, foot * 0.5); ctx.bezierCurveTo(wide * 0.8, foot * 1.1, -wide * 0.8, foot * 1.1, -wide, foot * 0.5); ctx.bezierCurveTo(-wide * 1.2, -2, -2, -top * 0.4, 3, -top); ctx.fill(); };
        ctx.fillStyle = '#ffb02e';
        flame(12, 25, 18);
        ctx.fillStyle = '#fff3b0';
        flame(7, 10, 16);
    },
    glint(ctx) { // on pewter light only glimmers: its rays fade out, nothing is cut out white
        glow(ctx, 24, [[0, 'rgba(255,250,238,0.5)'], [0.4, 'rgba(238,238,236,0.2)'], [1, 'rgba(226,230,236,0)']]);
        const rays = ctx.createRadialGradient(0, 0, 0, 0, 0, 27);
        for (const [at, much] of [[0, 0.85], [0.25, 0.5], [0.6, 0.18], [1, 0]]) rays.addColorStop(at, `rgba(255,252,244,${much})`);
        ctx.fillStyle = rays;
        ctx.beginPath();
        for (let i = 0; i < 4; i++) {
            const a = (i * Math.PI) / 2, b = a + Math.PI / 4, r = i % 2 ? 29 : 22;
            ctx.lineTo(r * Math.cos(a), r * Math.sin(a));
            ctx.quadraticCurveTo(2 * Math.cos(b), 2 * Math.sin(b), (i % 2 ? 22 : 29) * Math.cos(a + Math.PI / 2), (i % 2 ? 22 : 29) * Math.sin(a + Math.PI / 2));
        }
        ctx.fill();
    },
    flake(ctx) { // a crystal of frost: fine needles that melt away towards their tips
        glow(ctx, 28, [[0, 'rgba(255,255,255,0.8)'], [0.4, 'rgba(226,243,252,0.4)'], [1, 'rgba(206,232,246,0)']]);
        ctx.strokeStyle = faded(ctx, 27, '120,170,205', [[0, 0.95], [0.6, 0.8], [1, 0]]);
        ctx.lineCap = 'round';
        for (let i = 0; i < 6; i++) {
            const long = i % 2 ? 20 : 27;
            ctx.rotate(Math.PI / 3);
            ctx.lineWidth = 2.6;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(0, long);
            ctx.stroke();
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            for (const at of [0.38, 0.62]) { const out = 7 * (1.15 - at); ctx.moveTo(-out, long * at + out); ctx.lineTo(0, long * at); ctx.lineTo(out, long * at + out); }
            ctx.stroke();
        }
    },
    pebble(ctx) { // a chip of rock with crumbs about it, lit from the upper left
        const side = (colour, points) => { ctx.fillStyle = colour; ctx.beginPath(); for (const [x, y] of points) ctx.lineTo(x, y); ctx.fill(); };
        side('#6b5541', [[-20, 5], [-14, -8], [-1, -14], [13, -9], [20, 3], [12, 11], [-6, 14], [-17, 11]]);
        side('#a58a69', [[-20, 5], [-14, -8], [-7, -1], [-9, 13], [-17, 11]]);
        side('#cdb48e', [[-14, -8], [-1, -14], [13, -9], [5, -3], [-7, -1]]);
        side('#84694e', [[-7, -1], [5, -3], [9, 11.5], [-6, 14], [-9, 13]]);
        for (const [x, y, r] of [[23, 13, 3.4], [-23, -9, 2.8], [19, -19, 2.2], [-19, 21, 2.4]]) { side('#7c644b', [[x - r, y], [x, y - r], [x + r, y - r * 0.2], [x + r * 0.4, y + r]]); side('#bfa57f', [[x - r, y], [x, y - r], [x + r * 0.3, y - r * 0.1]]); }
    },
    mote(ctx) {
        glow(ctx, 31, [[0, 'rgba(255,240,150,0.9)'], [0.35, 'rgba(255,222,110,0.5)'], [1, 'rgba(255,214,90,0)']]);
        glow(ctx, 11, [[0, '#ffffff'], [0.6, '#fffbdc'], [1, 'rgba(255,248,200,0)']]);
    },
    spark(ctx) { // a crackle: a fine crooked thread of light with two twigs
        glow(ctx, 30, [[0, 'rgba(176,226,255,0.6)'], [0.45, 'rgba(140,205,255,0.28)'], [1, 'rgba(120,195,255,0)']]);
        ctx.lineCap = ctx.lineJoin = 'round';
        const thread = (points, wide) => { for (const [colour, much] of [['112,176,236', 2.6], ['255,252,226', 1]]) { ctx.strokeStyle = faded(ctx, 30, colour, [[0, 1], [0.7, 0.85], [1, 0]]); ctx.lineWidth = wide * much; ctx.beginPath(); for (const [x, y] of points) ctx.lineTo(x, y); ctx.stroke(); } };
        thread([[8, -28], [1, -17], [6, -9], [-4, 0], [3, 7], [-5, 16], [-3, 28]], 2.4);
        thread([[6, -9], [14, -5], [18, 3]], 1.5);
        thread([[-4, 0], [-12, 4], [-15, 12]], 1.5);
    },
    bubble(ctx) {
        glow(ctx, 27, [[0, 'rgba(226,255,150,0.25)'], [0.62, 'rgba(180,240,80,0.55)'], [0.84, 'rgba(120,200,50,0.95)'], [0.9, 'rgba(120,200,50,0.9)'], [1, 'rgba(120,200,50,0)']]);
        ctx.fillStyle = 'rgba(255,255,255,0.95)';
        ctx.beginPath();
        ctx.ellipse(-8, -10, 7, 4.5, -0.7, 0, 7);
        ctx.fill();
    },
    soap(ctx) {
        const tone = ctx.createLinearGradient(-20, -20, 20, 20);
        ['#ffa9c4', '#ffe08a', '#a8ecb4', '#9fd4ff', '#cfb2ff'].forEach((colour, i) => tone.addColorStop(i / 4, colour));
        ctx.fillStyle = tone;
        ctx.strokeStyle = tone;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(0, 0, 21, 0, 7);
        ctx.globalAlpha = 0.45;
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.95)';
        ctx.beginPath();
        ctx.ellipse(-8, -9, 6.5, 4, -0.7, 0, 7);
        ctx.fill();
    },
    orb(ctx) {
        glow(ctx, 31, [[0, 'rgba(120,240,255,0.95)'], [0.4, 'rgba(120,190,255,0.6)'], [1, 'rgba(200,120,255,0)']]);
        glow(ctx, 13, [[0, '#ffffff'], [0.6, '#dffcff'], [1, 'rgba(180,245,255,0)']]);
    },
    star(ctx) { // a twinkle, as in a clear night: four long rays, four short ones
        glow(ctx, 26, [[0, 'rgba(255,246,206,0.75)'], [0.4, 'rgba(236,224,206,0.28)'], [1, 'rgba(210,206,236,0)']]);
        ctx.fillStyle = faded(ctx, 30, '255,240,190', [[0, 1], [0.45, 0.9], [1, 0]]);
        for (const [long, wide, from] of [[30, 3.4, 0], [15, 2.4, Math.PI / 4]]) for (let i = 0; i < 4; i++) {
            const a = from + (i * Math.PI) / 2, x = Math.cos(a), y = Math.sin(a);
            ctx.beginPath();
            ctx.moveTo(-wide * y, wide * x);
            ctx.lineTo(long * x, long * y);
            ctx.lineTo(wide * y, -wide * x);
            ctx.fill();
        }
        glow(ctx, 8, [[0, '#fffdf2'], [0.5, 'rgba(255,250,226,0.9)'], [1, 'rgba(255,246,206,0)']]);
    },
    leaf(ctx) { // one half in the light, one in the shade, a stalk and fine veins
        const half = (colour, bow) => { ctx.fillStyle = colour; ctx.beginPath(); ctx.moveTo(-18, 6); ctx.bezierCurveTo(-12, bow[0], 8, bow[1], 26, -9); ctx.quadraticCurveTo(4, -1, -18, 6); ctx.fill(); };
        half('#93a653', [-14, -20]);
        half('#5f7a38', [17, 15]);
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#4a5f2c';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-28, 11);
        ctx.quadraticCurveTo(-22, 8, -18, 6);
        ctx.quadraticCurveTo(4, -1, 23, -8);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(70,92,42,0.6)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        for (const [x, y] of [[-9, 3], [0, 0], [9, -3]]) { ctx.moveTo(x, y); ctx.lineTo(x + 5, y - 8); ctx.moveTo(x, y); ctx.lineTo(x + 8, y + 6); }
        ctx.stroke();
    },
};
const KINDS = Object.keys(PAINT);
let sheet = null;

/** Paints all of them once, ahead of the first dragon that wears any. */
export function specksReady() {
    if (sheet) return sheet;
    sheet = document.createElement('canvas');
    sheet.width = CELL * KINDS.length;
    sheet.height = CELL;
    const ctx = sheet.getContext('2d');
    KINDS.forEach((kind, i) => {
        ctx.save();
        ctx.beginPath();
        ctx.rect(i * CELL, 0, CELL, CELL);
        ctx.clip();
        ctx.translate((i + 0.5) * CELL, CELL / 2);
        PAINT[kind](ctx);
        ctx.restore();
    });
    return sheet;
}

/** things: signsAt() (signs.js). x, floor: where the dragon stands; tall: how tall it is, high: how high it reaches in this pose; side: 1 or -1, which way it looks. */
export function paintSpecks(ctx, things, x, floor, tall, high, side, larger = 1) {
    for (const { kind, x: out, y, size, turn, light } of things) {
        if (light <= 0) continue;
        const wide = size * tall * larger;
        ctx.save();
        ctx.translate(x + side * out * tall, floor - y * high);
        ctx.rotate(turn);
        ctx.globalAlpha = light;
        ctx.drawImage(specksReady(), KINDS.indexOf(kind) * CELL, 0, CELL, CELL, -wide / 2, -wide / 2, wide, wide);
        ctx.restore();
    }
}
