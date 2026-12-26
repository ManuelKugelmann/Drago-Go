// Lily pads or pieces of ice that rock on the water, larger the nearer they are.
const TAU = Math.PI * 2, COUNT = 8;
const hash = (i) => { const t = Math.sin(i * 127.1 + 311.7) * 43758.5453; return t - Math.floor(t); };

function shape(ctx, kind, i, r) {
    ctx.beginPath();
    if (kind === 'floe') for (let k = 0; k < 7; k++) { const a = (k / 7) * TAU, far = r * (1 + 0.45 * hash(i * 7 + k)); ctx.lineTo(Math.cos(a) * far, Math.sin(a) * far); }
    else { ctx.arc(0, 0, r, 0.5, TAU + 0.05); ctx.lineTo(0, 0); }
    ctx.closePath();
    ctx.fill();
}

/** top: where the open water in front of the bridge begins, px. */
export function drawFloats(ctx, kind, width, top, bottom, time) {
    if (!kind) return; // nothing swims there
    for (let i = 0; i < COUNT; i++) {
        const near = (i + 0.35) / COUNT, r = 9 + 19 * near;
        const x = width * ((hash(i + 71) * 0.5 + i * 0.37) % 1.04) + 3 * Math.sin(time * 0.5 + i), y = top + (bottom - top) * near + 1.6 * Math.sin(time * 1.1 + i * 2);
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(1, 0.36);
        ctx.translate(0, 8);
        ctx.fillStyle = 'rgb(20 60 80 / 0.3)';
        shape(ctx, kind, i, r);
        ctx.translate(0, -8);
        ctx.fillStyle = kind === 'floe' ? '#f2fafd' : i % 2 ? '#7fb56a' : '#97c67c';
        shape(ctx, kind, i, r);
        ctx.restore();
        if (kind !== 'lily' || i % 3 !== 1) continue;
        for (let k = 0; k < 6; k++) { // its flower
            const a = (k / 6) * TAU;
            ctx.fillStyle = k % 2 ? '#ffffff' : '#ffd9e6';
            ctx.beginPath();
            ctx.ellipse(x + 5 * Math.cos(a), y - 4 + 2.5 * Math.sin(a), 5, 3, a, 0, TAU);
            ctx.fill();
        }
        ctx.fillStyle = '#ffcf4a';
        ctx.beginPath();
        ctx.arc(x, y - 5, 2.6, 0, TAU);
        ctx.fill();
    }
}
