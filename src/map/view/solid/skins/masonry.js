// Walls one sees the stones of: brick, and rough stone as old houses and castles have it.
import { SIZE, dab, own, tone, wash } from './brush.js';
import { CELL, PANE, door, flowers, pane, shutters, sill } from './openings.js';

/** Rows of stones across the whole sheet, no joint above another. row(i) -> its height; wide: from, to. stone(x, y, w, h): paints one. */
function courses({ ctx, between }, heights, wide, stone) {
    let y = 0;
    for (const h of heights) {
        const first = between(0, wide[1]);
        for (let x = first; x < first + SIZE - 1;) {
            let w = Math.min(between(...wide), first + SIZE - x);
            // no sliver at the end of a row
            if (first + SIZE - x - w < wide[0] * 0.6) w = first + SIZE - x;
            for (const ox of x + w > SIZE ? [0, -SIZE] : [0]) { ctx.save(); ctx.translate(x + ox, y); stone(w, h, Math.round(x * 7 + y * 13)); ctx.restore(); }
            x += w;
        }
        y += h;
    }
}

/** The same number for the same stone, so both halves of one that crosses the edge look alike. */
const pickOf = (n, k) => Math.abs(Math.sin(n * 12.9898 + k * 78.233) * 43758.5453) % 1;

function openings(paper, glass, arched) {
    const { ctx } = paper;
    for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 4; col++) {
            const { w, h, top } = PANE, x = col * CELL, y = row * CELL, px = x + (CELL - w) / 2, py = y + top;
            if (row === 3 && col === 2) { door(ctx, x, y); continue; }
            if (!arched && (row + col) % 2 === 1) shutters(ctx, px, py, w, h);
            pane(ctx, glass, px, py, w, h, arched);
            sill(ctx, px, py, w, h);
            if ((row * 5 + col * 3) % 7 === 1) flowers(paper, px - 5, py + h, w + 10);
        }
    }
}

export function brick(paper, glass) {
    const { ctx, between } = paper;
    ctx.fillStyle = own('#cfae8c'); ctx.fillRect(0, 0, SIZE, SIZE);
    courses(paper, Array(28).fill(SIZE / 28), [30, 40], (w, h, n) => {
        const light = pickOf(n, 1) < 0.1 ? 0.78 : 0.9 + pickOf(n, 2) * 0.2, clay = ['#b9512f', '#a8472c', '#c4623a', '#963f2a'][Math.floor(pickOf(n, 3) * 4)];
        ctx.fillStyle = own(clay, light); ctx.beginPath(); ctx.roundRect(1.2, 1.2, w - 2.4, h - 2.6, 2.5); ctx.fill();
        ctx.fillStyle = own('#e08a5c', light, 0.6); ctx.fillRect(3, 2, w - 7, 2.4);
        ctx.fillStyle = own('#6b2a1c', light, 0.5); ctx.fillRect(3, h - 4, w - 6, 2.4);
    });
    // smoke and rain have left their marks here and there
    for (let i = 0; i < 60; i++) { ctx.save(); ctx.translate(between(40, SIZE - 40), between(20, SIZE - 20)); ctx.fillStyle = own(i % 3 ? '#6d3022' : '#e0906a', 1, 0.14); dab(ctx, between(40, 80), between(8, 18)); ctx.restore(); }
    // a light band under every floor
    for (let row = 0; row < 4; row++) {
        ctx.fillStyle = own('#5e2f24', 1, 0.6); ctx.fillRect(0, row * CELL + 9, SIZE, 4);
        ctx.fillStyle = own('#ecd9bd'); ctx.fillRect(0, row * CELL, SIZE, 9);
    }
    openings(paper, glass, false);
}

export function masonry(paper, glass) {
    const { ctx, between } = paper, heights = [30, 24, 36, 27, 33, 22, 34, 28, 31, 25, 38, 26, 32, 29, 35, 24, 38];
    ctx.fillStyle = tone(0.68, 0.1); ctx.fillRect(0, 0, SIZE, SIZE);
    heights[heights.length - 1] += SIZE - heights.reduce((sum, h) => sum + h, 0);
    courses(paper, heights, [28, 66], (w, h, n) => {
        const light = 0.88 + pickOf(n, 1) * 0.26, warm = pickOf(n, 2) * 1.3 - 0.55, soft = 5 + pickOf(n, 3) * 6;
        ctx.fillStyle = tone(light * 0.8, warm); ctx.beginPath(); ctx.roundRect(1.5, 1.5, w - 3, h - 3, soft); ctx.fill();
        ctx.fillStyle = tone(light, warm); ctx.beginPath(); ctx.roundRect(1.5, 1.5, w - 5, h - 6, soft); ctx.fill();
        // the light on its upper edge, a stroke or two over its face
        ctx.fillStyle = tone(light * 1.2, 0.5, 0.7); ctx.save(); ctx.translate(w * 0.46, 5.5); dab(ctx, w * 0.7, 2.6); ctx.restore();
        for (let k = 0; k < 2; k++) { ctx.fillStyle = tone(light * (k ? 1.1 : 0.9), warm, 0.5); ctx.save(); ctx.translate(w * (0.3 + pickOf(n, 4 + k) * 0.4), h * (0.4 + pickOf(n, 6 + k) * 0.3)); dab(ctx, w * 0.4, 3); ctx.restore(); }
    });
    wash(paper, 14, 0.1, 0.7);
    // moss in the joints
    for (let i = 0; i < 40; i++) { const r = between(3, 9), x = between(r * 2, SIZE - r * 2), y = between(r * 2, SIZE - r * 2); ctx.fillStyle = own('#7d8f4e', 1, between(0.25, 0.5)); ctx.save(); ctx.translate(x, y); dab(ctx, r * 3, r * 0.6); ctx.restore(); }
    openings(paper, glass, true);
}
