import { SIZE, dab, dabs, own, tone, wash } from './brush.js';
import { CELL, PANE, door, flowers, pane, sill } from './openings.js';

const BEAM = 11, OAK = ['#6e4529', '#5e3a24', '#7c5030'];

/** One beam from a to b: dark at its lower side, a worn light line along the upper one. */
function beam({ ctx, between, at }, [ax, ay], [bx, by], wide = BEAM) {
    const long = Math.hypot(bx - ax, by - ay), turn = Math.atan2(by - ay, bx - ax), oak = OAK[Math.floor(between(0, OAK.length))];
    at((ax + bx) / 2, (ay + by) / 2, long / 2 + wide, () => {
        ctx.rotate(turn);
        ctx.fillStyle = 'rgba(70, 56, 48, 0.35)'; ctx.fillRect(-long / 2, -wide / 2 + 3, long, wide);
        ctx.fillStyle = own(oak); ctx.fillRect(-long / 2, -wide / 2, long, wide);
        ctx.fillStyle = own('#2e1c12', 1, 0.5); ctx.fillRect(-long / 2, wide / 2 - 3, long, 3);
        ctx.fillStyle = own('#b98554', 1, 0.55); ctx.translate(0, -wide / 2 + 2.5); dab(ctx, long * 0.9, 1.8);
    });
}

/** Timber frame over a ground floor of plaster. */
export function timber(paper, glass) {
    const { ctx } = paper;
    wash(paper, 20, 0.07, 0.5);
    dabs(paper, 200, { length: [18, 46], width: [5, 10], light: [0.95, 1.08], warm: [-0.1, 0.5], alpha: 0.4, wild: 1.5 });
    for (let row = 0; row < 3; row++) {
        const y = row * CELL;
        for (let col = 0; col < 4; col++) {
            const x = col * CELL, left = x + (CELL - PANE.w) / 2 - 12, right = left + PANE.w + 24;
            // braces in the field beside every other window, leaning towards it
            if ((row + col) % 2) { beam(paper, [x + 4, y + CELL - 6], [left - 2, y + 30], 8); beam(paper, [x + CELL - 4, y + CELL - 6], [right + 2, y + 30], 8); }
            beam(paper, [left, y], [left, y + CELL], 9);
            beam(paper, [right, y], [right, y + CELL], 9);
            beam(paper, [left, y + PANE.top + PANE.h + 14], [right, y + PANE.top + PANE.h + 14], 8);
            beam(paper, [x, y], [x, y + CELL]);
        }
    }
    for (const y of [0, CELL, CELL * 2, CELL * 3]) beam(paper, [0, y], [SIZE, y], y === CELL * 3 ? 15 : 12);
    for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 4; col++) {
            const { w, h, top } = PANE, x = col * CELL, y = row * CELL, px = x + (CELL - w) / 2, py = y + top;
            if (row === 3 && col === 2) { door(ctx, x, y); continue; }
            pane(ctx, glass, px, py, w, h);
            if (row === 3) sill(ctx, px, py, w, h);
            if ((row * 3 + col) % 4 === 1) flowers(paper, px - 5, py + h, w + 10);
        }
    }
    ctx.fillStyle = tone(1.1, 0.3, 0.25); ctx.fillRect(0, CELL * 3 + 8, SIZE, 3);
}
