import { SIZE, TAU, dab, tone, wash } from './brush.js';

/** An old roof: flat tiles of uneven width, some slipped, some new, moss in the joints. Each row lies over the one below; y runs down the roof. */
export function shingles(paper) {
    const { ctx, between, at } = paper, rows = 11, h = SIZE / rows;
    ctx.fillStyle = tone(0.6, 0.1); ctx.fillRect(0, 0, SIZE, SIZE);
    // what crosses the upper edge comes in below, so the rows of one sheet are laid once and painted twice
    const laid = Array.from({ length: rows }, () => {
        const row = [];
        for (let x = between(-20, 0); x < SIZE - 14;) { const w = Math.min(between(26, 46), SIZE + row[0]?.x - x || 99); row.push({ x, w, slip: between(0, 1) < 0.12 ? between(4, 9) : between(-1.5, 2), light: between(0, 1) < 0.08 ? 1.22 : between(0.84, 1.1), warm: between(-0.5, 0.5) }); x += w; }
        return row;
    });
    for (let row = rows; row >= -1; row--) {
        for (const { x, w, slip, light, warm } of laid[((row % rows) + rows) % rows]) {
            for (const ox of [0, SIZE]) {
                const y = row * h + slip;
                ctx.fillStyle = tone(0.5, 0, 0.6); ctx.beginPath(); ctx.roundRect(x + ox + 1, y, w - 1, h * 1.22, 4); ctx.fill();
                ctx.fillStyle = tone(light, warm); ctx.beginPath(); ctx.roundRect(x + ox + 1.5, y, w - 3.5, h * 1.13, [0, 0, 5, 7]); ctx.fill();
                ctx.fillStyle = tone(1.3, 0.4, 0.35); ctx.save(); ctx.translate(x + ox + w * 0.45, y + h * 1.02); dab(ctx, w * 0.6, 2.4); ctx.restore();
                ctx.fillStyle = tone(0.7, 0, 0.3); ctx.fillRect(x + ox + 2, y + h * 0.12, w - 5, 4);
            }
        }
    }
    for (let i = 0; i < 34; i++) {
        const x = between(0, SIZE), y = (Math.floor(between(0, rows)) + 0.16) * h, r = between(4, 12);
        at(x, y, r * 2, () => { ctx.fillStyle = `rgba(108, 132, 70, ${between(0.35, 0.7)})`; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(between(-r, r), between(-2, 3), r * 0.6, r * 0.3, 0, 0, TAU); ctx.fill(); } });
    }
    wash(paper, 12, 0.08, 0.5);
}
