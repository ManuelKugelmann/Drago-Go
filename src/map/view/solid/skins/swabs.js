import { SIZE, TAU, board, dab } from './brush.js';

/** How strongly a dab of paint shows, and how many there are, the wide ones first. */
const SWABS = [[90, [70, 150], [20, 34], 0.5], [170, [40, 95], [10, 20], 0.55], [150, [22, 50], [5, 10], 0.6]];

/**
 * What makes a surface look painted by hand, whatever it is: in red wide dabs of opaque paint that lie over each other, in green hatching with a pen, thin strokes
 * side by side in groups. Middle grey is nothing. The painting of the surface itself is only seen from near by, this at every distance.
 */
export function swabs(paper) {
    const { ctx, canvas } = paper, lines = board(4711), read = (from) => from.getImageData(0, 0, SIZE, SIZE);
    ctx.fillStyle = 'rgb(128, 128, 128)';
    ctx.fillRect(0, 0, SIZE, SIZE);
    for (const [count, long, wide, strong] of SWABS) {
        for (let i = 0; i < count; i++) {
            const x = paper.between(0, SIZE), y = paper.between(0, SIZE), l = paper.between(...long), w = paper.between(...wide), grey = Math.round(128 + paper.between(-1, 1) * 78);
            // most of them go the way the hand goes, from the lower left to the upper right
            const turn = -0.62 + 0.35 * Math.sin((x / SIZE) * TAU) + paper.between(-0.35, 0.35);
            paper.at(x, y, l, () => { ctx.rotate(turn); ctx.fillStyle = `rgba(${grey}, ${grey}, ${grey}, ${strong})`; dab(ctx, l, w); });
        }
    }
    lines.ctx.fillStyle = '#fff';
    lines.ctx.fillRect(0, 0, SIZE, SIZE);
    lines.ctx.strokeStyle = '#000';
    for (let i = 0; i < 46; i++) {
        const x = lines.between(0, SIZE), y = lines.between(0, SIZE), many = Math.round(lines.between(4, 9)), long = lines.between(18, 40);
        lines.at(x, y, 90, () => {
            lines.ctx.rotate(-0.95);
            for (let k = 0; k < many; k++) {
                const own = Math.abs(Math.sin((i * 9 + k) * 12.99)) * 0.5 + 0.5, off = (k - many / 2) * 7;
                lines.ctx.lineWidth = 1.2 + own;
                lines.ctx.beginPath();
                lines.ctx.moveTo(-long * own, off);
                lines.ctx.quadraticCurveTo(0, off + 1.5, long * own, off - 1);
                lines.ctx.stroke();
            }
        });
    }
    const all = read(ctx), pen = read(lines.ctx);
    for (let i = 0; i < all.data.length; i += 4) all.data[i + 1] = pen.data[i];
    ctx.putImageData(all, 0, 0);
    return canvas;
}
