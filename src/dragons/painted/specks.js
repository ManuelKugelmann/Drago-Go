// Paints the small things that float about a dragon of an element: soft, without an outline. All of them are on one
// small sheet that is drawn once, when the first is needed.
const CELL = 64;

const glow = (ctx, radius, stops) => {
    const tone = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
    for (const [at, colour] of stops) tone.addColorStop(at, colour);
    ctx.fillStyle = tone;
    ctx.fillRect(-CELL / 2, -CELL / 2, CELL, CELL);
};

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
    flake(ctx) {
        glow(ctx, 30, [[0, 'rgba(255,255,255,0.85)'], [0.5, 'rgba(214,240,255,0.5)'], [1, 'rgba(200,232,255,0)']]);
        ctx.strokeStyle = '#5fa9de';
        ctx.lineCap = 'round';
        ctx.lineWidth = 4;
        for (let i = 0; i < 6; i++) {
            ctx.rotate(Math.PI / 3);
            ctx.beginPath();
            for (const [x, y] of [[0, 0], [0, 23]]) ctx.lineTo(x, y);
            ctx.moveTo(-7, 20);
            ctx.lineTo(0, 13);
            ctx.lineTo(7, 20);
            ctx.stroke();
        }
    },
    pebble(ctx) {
        glow(ctx, 31, [[0, 'rgba(255,240,205,0.8)'], [0.6, 'rgba(255,236,196,0.4)'], [1, 'rgba(255,236,196,0)']]);
        const tone = ctx.createLinearGradient(-12, -16, 12, 18);
        tone.addColorStop(0, '#d9c3a0');
        tone.addColorStop(1, '#80664a');
        ctx.fillStyle = tone;
        ctx.beginPath();
        ctx.moveTo(-19, 4);
        ctx.quadraticCurveTo(-18, -14, 0, -17);
        ctx.quadraticCurveTo(20, -14, 19, 3);
        ctx.quadraticCurveTo(15, 17, -4, 16);
        ctx.quadraticCurveTo(-18, 15, -19, 4);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,248,226,0.65)';
        ctx.beginPath();
        ctx.ellipse(-5, -8, 8, 4, -0.4, 0, 7);
        ctx.fill();
    },
    mote(ctx) {
        glow(ctx, 31, [[0, 'rgba(255,240,150,0.9)'], [0.35, 'rgba(255,222,110,0.5)'], [1, 'rgba(255,214,90,0)']]);
        glow(ctx, 11, [[0, '#ffffff'], [0.6, '#fffbdc'], [1, 'rgba(255,248,200,0)']]);
    },
    spark(ctx) {
        glow(ctx, 31, [[0, 'rgba(190,240,255,0.9)'], [0.5, 'rgba(140,215,255,0.5)'], [1, 'rgba(120,205,255,0)']]);
        ctx.fillStyle = '#ffe14a';
        ctx.beginPath();
        for (const [x, y] of [[5, -25], [-13, 3], [-2, 3], [-6, 25], [13, -5], [2, -5]]) ctx.lineTo(x, y);
        ctx.fill();
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#ffe14a';
        ctx.lineWidth = 3;
        ctx.closePath();
        ctx.stroke();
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
    star(ctx) {
        glow(ctx, 30, [[0, 'rgba(255,244,190,0.85)'], [0.5, 'rgba(210,205,255,0.4)'], [1, 'rgba(200,200,255,0)']]);
        ctx.fillStyle = '#ffeb9a';
        ctx.strokeStyle = '#ffeb9a';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 5;
        ctx.beginPath();
        for (let i = 0; i < 10; i++) { const r = i % 2 ? 9 : 20, a = (i * Math.PI) / 5 - Math.PI / 2; ctx.lineTo(r * Math.cos(a), r * Math.sin(a)); }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    },
    leaf(ctx) {
        glow(ctx, 31, [[0, 'rgba(255,255,225,0.75)'], [0.6, 'rgba(255,255,225,0.4)'], [1, 'rgba(255,255,225,0)']]);
        const tone = ctx.createLinearGradient(-14, -14, 14, 14);
        tone.addColorStop(0, '#d4ec6e');
        tone.addColorStop(1, '#5fa83c');
        ctx.fillStyle = tone;
        ctx.beginPath();
        ctx.moveTo(-25, 6);
        ctx.quadraticCurveTo(-8, -21, 25, -6);
        ctx.quadraticCurveTo(8, 21, -25, 6);
        ctx.fill();
        ctx.strokeStyle = 'rgba(246,255,200,0.9)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-22, 5);
        ctx.quadraticCurveTo(0, 2, 20, -4);
        ctx.stroke();
    },
};
const KINDS = Object.keys(PAINT);
let sheet = null;

function sheetOfAll() {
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
        ctx.drawImage(sheetOfAll(), KINDS.indexOf(kind) * CELL, 0, CELL, CELL, -wide / 2, -wide / 2, wide, wide);
        ctx.restore();
    }
}
