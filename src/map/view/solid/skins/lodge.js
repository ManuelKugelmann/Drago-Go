import { SIZE, dab, dabs, own, tone, wash } from './brush.js';
import { CELL, PANE, door, flowers, pane, shutters, sill } from './openings.js';

const PLANK = SIZE / 32;

/** A house as it stands in Upper Bavaria: a plastered ground floor, dark wood above, a balcony with flowers. */
export function lodge(paper, glass) {
    const { ctx, between } = paper, high = CELL * 3;
    wash(paper, 18, 0.06, 0.4);
    dabs(paper, 90, { length: [24, 60], width: [5, 11], light: [0.96, 1.08], warm: [-0.1, 0.4], alpha: 0.4, wild: 1.5 });
    // upright planks, no two of the same brown
    for (let i = 0; i < 32; i++) {
        const x = i * PLANK, light = between(0.84, 1.16);
        ctx.fillStyle = own('#935d36', light); ctx.fillRect(x, 0, PLANK, high);
        ctx.fillStyle = own('#40271a', 1, 0.8); ctx.fillRect(x, 0, 2.5, high);
        for (let k = 0; k < 5; k++) {
            ctx.save(); ctx.translate(x + between(5, PLANK - 3), between(20, high - 20)); ctx.rotate(Math.PI / 2);
            ctx.fillStyle = k % 2 ? own('#c28a56', 1, 0.45) : own('#5a3620', 1, 0.45); dab(ctx, between(24, 60), 1.8); ctx.restore();
        }
    }
    for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 4; col++) {
            const { w, h, top } = PANE, x = col * CELL, y = row * CELL, px = x + (CELL - w) / 2, py = y + top;
            if (row === 3 && col === 1) { door(ctx, x, y); continue; }
            if (row === 3 || (row + col) % 2) shutters(ctx, px, py, w, h);
            pane(ctx, glass, px, py, w, h);
            if (row === 3) sill(ctx, px, py, w, h);
        }
    }
    // the balcony of the first floor runs around the house, the floors above have flowers only
    {
        const y = CELL * 2 + 84, tall = 44;
        ctx.fillStyle = own('#23150d', 1, 0.45); ctx.fillRect(0, y + tall, SIZE, 9);
        for (let i = 0; i < 48; i++) { ctx.fillStyle = i % 2 ? own('#b4783f') : own('#a26a37'); ctx.beginPath(); ctx.roundRect((i * SIZE) / 48 + 1, y + 4, SIZE / 48 - 2.5, tall - 4, 3); ctx.fill(); }
        ctx.fillStyle = own('#7a4b2a'); ctx.fillRect(0, y, SIZE, 7); ctx.fillRect(0, y + tall - 6, SIZE, 7);
        ctx.fillStyle = own('#d9a468', 1, 0.7); ctx.fillRect(0, y, SIZE, 2);
        for (let col = 0; col < 4; col++) flowers(paper, col * CELL + 14, y - 4, CELL - 28);
    }
    for (const row of [0, 1]) for (let col = row; col < 4; col += 2) flowers(paper, col * CELL + CELL / 2 - 24, row * CELL + PANE.top + PANE.h + 2, 48);
    ctx.fillStyle = tone(0.7, 0.2, 0.5); ctx.fillRect(0, high, SIZE, 7);
}
