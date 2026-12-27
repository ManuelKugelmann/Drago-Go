// A tier of boughs of the conifers (three/conifers.js) drawn by code, for where the painting is missing. It has no colour, the shader gives every tree its own.
import { canvasOf } from '../../drawn.js';

/** cut: how wide and how high it is, as parts of a cell -> a skirt with a ragged hem, or, higher than wide, the tip of the tree. */
export function drawnTier([wide, high]) {
    const w = 256 * wide, h = 256 * high, head = high > wide ? 0.02 : 0.16, [canvas, ctx] = canvasOf(Math.round(w), Math.round(h)), hem = (y, deep) => {
        ctx.beginPath();
        ctx.moveTo(w * (0.5 - head), 4);
        ctx.lineTo(w * (0.5 + head), 4);
        for (let i = 0; i <= 12; i++) ctx.lineTo(w * (0.97 - i * 0.078), y - (i % 2 ? deep : 0) + Math.sin(i / 12 * Math.PI) * 10);
        ctx.closePath();
    };
    for (const [y, fill] of [[h - 16, 'rgb(96 96 96)'], [h * 0.7, 'rgb(132 132 132)'], [h * 0.42, 'rgb(164 164 164)']]) {
        ctx.save();
        ctx.translate(w / 2, 0);
        ctx.scale(0.4 + 0.6 * y / h, 1);
        ctx.translate(-w / 2, 0);
        hem(y, 16);
        ctx.restore();
        ctx.fillStyle = fill;
        ctx.fill();
    }
    return canvas;
}
