// The roofs: round tiles, and the sheets of a flat one.
import { SIZE, TAU, dabs, tone, wash } from './brush.js';

export function tiles({ ctx, between }) {
    // round-bottomed tiles, each row over the one below: painted from the eaves up. y runs down the roof
    const rows = 9, cols = 12, h = SIZE / rows, w = SIZE / cols;
    for (let row = rows; row >= -1; row--) {
        const y = row * h, seedRow = ((row % rows) + rows) % rows;
        for (let col = -1; col <= cols; col++) {
            const pick = Math.abs(Math.sin((((col + cols) % cols) + 1) * 12.99 + seedRow * 78.23) * 4375.5) % 1;
            const x = (col + (seedRow % 2) / 2) * w;
            ctx.fillStyle = tone(0.62, 0, 0.75);
            ctx.beginPath(); ctx.roundRect(x + 1, y, w - 1, h * 1.2, [0, 0, w * 0.45, w * 0.45]); ctx.fill();
            ctx.fillStyle = tone(0.88 + pick * 0.24, (pick * 7) % 1 - 0.35);
            ctx.beginPath(); ctx.roundRect(x + 1.5, y, w - 3, h * 1.12, [0, 0, w * 0.45, w * 0.45]); ctx.fill();
            ctx.fillStyle = tone(1.28, 0.5, 0.4);
            ctx.beginPath(); ctx.ellipse(x + w * 0.38, y + h * 0.72, w * 0.16, h * 0.2, 0.2, 0, TAU); ctx.fill();
        }
    }
    // moss and weather, over a few tiles at a time
    for (let i = 0; i < 26; i++) {
        ctx.fillStyle = tone(between(0.8, 1.15), between(-0.9, 0.4), 0.16);
        ctx.beginPath(); ctx.ellipse(between(60, SIZE - 60), between(50, SIZE - 50), between(24, 60), between(16, 44), 0, 0, TAU); ctx.fill();
    }
}

export function lid(paper) {
    const { ctx } = paper;
    wash(paper, 16, 0.08, 0.5);
    dabs(paper, 170, { length: [30, 80], width: [6, 14], light: [0.94, 1.06], warm: [-0.4, 0.5], alpha: 0.4, wild: 0.2, follow: 0 });
    // seams of the sheets it is covered with
    for (let i = 0; i < 4; i++) {
        ctx.fillStyle = tone(0.82, 0.1, 0.5); ctx.fillRect(0, i * 128 + 60, SIZE, 3);
        ctx.fillStyle = tone(1.14, 0.2, 0.5); ctx.fillRect(0, i * 128 + 57, SIZE, 3);
        ctx.fillStyle = tone(0.86, 0.1, 0.4); ctx.fillRect((i * 128 + (i % 2) * 64 + 20) % SIZE, 0, 3, SIZE);
    }
}
