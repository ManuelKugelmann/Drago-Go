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
    glint(ctx) {
        glow(ctx, 22, [[0, 'rgba(255,255,255,0.8)'], [0.35, 'rgba(232,244,255,0.4)'], [1, 'rgba(220,238,255,0)']]);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        for (let i = 0; i < 4; i++) {
            const a = (i * Math.PI) / 2, b = a + Math.PI / 4, r = i % 2 ? 29 : 22;
            ctx.lineTo(r * Math.cos(a), r * Math.sin(a));
            ctx.quadraticCurveTo(2 * Math.cos(b), 2 * Math.sin(b), (i % 2 ? 22 : 29) * Math.cos(a + Math.PI / 2), (i % 2 ? 22 : 29) * Math.sin(a + Math.PI / 2));
        }
        ctx.fill();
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
