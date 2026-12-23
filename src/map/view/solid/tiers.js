// The boughs of the conifers (three/conifers.js) for the sheet of plants: the painted tiers without their colour, two in a cell.
import { canvasOf } from '../../drawn.js';
import { TIERS } from '../../three/conifers.js';
import { grey } from './clumps.js';

/** pictures: the tiers of this cell, the lower one first -> a square canvas. */
export function boughsOf(pictures, cell, size) {
    const [canvas, ctx] = canvasOf(size, size, { read: true });
    TIERS.filter((tier) => tier.cell === cell).forEach(({ cut: [x, y, wide, high] }, i) => ctx.drawImage(pictures[i], x * size, (1 - y - high) * size, wide * size, high * size));
    grey(ctx, size, 1.75);
    return canvas;
}

/** A tier drawn by code, for where the painting is missing: a skirt with a ragged hem. */
export function drawnTier() {
    const [canvas, ctx] = canvasOf(256, 120), hem = (y, deep) => {
        ctx.beginPath();
        ctx.moveTo(92, 4);
        ctx.lineTo(164, 4);
        for (let i = 0; i <= 12; i++) ctx.lineTo(250 - i * 20.3, y - (i % 2 ? deep : 0) + Math.sin(i / 12 * Math.PI) * 10);
        ctx.closePath();
    };
    ctx.lineJoin = 'round';
    ctx.lineWidth = 6;
    ctx.strokeStyle = 'rgb(24 34 20)';
    for (const [y, fill] of [[104, 'rgb(84 108 58)'], [74, 'rgb(108 134 70)']]) {
        hem(y, 16);
        ctx.fillStyle = fill;
        ctx.stroke();
        ctx.fill();
    }
    return canvas;
}
