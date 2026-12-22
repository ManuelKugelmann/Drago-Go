import { dabs, wash } from './brush.js';
import { CELL, PANE, door, flowers, pane, shutters, sill } from './openings.js';

/** Plaster with four by four windows. */
export function wall(paper, glass) {
    const { ctx } = paper;
    wash(paper, 20, 0.07, 0.4);
    dabs(paper, 220, { length: [24, 60], width: [5, 11], light: [0.95, 1.07], warm: [-0.2, 0.4], alpha: 0.4, wild: 1.5 });
    for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 4; col++) {
            const { w, h, top } = PANE, x = col * CELL, y = row * CELL, px = x + (CELL - w) / 2, py = y + top, pick = (row * 5 + col * 3) % 4;
            if (row === 3 && col === 1) { door(ctx, x, y); continue; }
            if ((row + col) % 2 === 0) shutters(ctx, px, py, w, h);
            pane(ctx, glass, px, py, w, h, row === 0 && col % 2 === 1);
            sill(ctx, px, py, w, h);
            if (pick === 1 && row > 0) flowers(paper, px - 5, py + h, w + 10);
        }
    }
}
