// A picture of ground without its large light and dark patches: laid many times side by side, they are what shows that it repeats. The strokes stay.
import { copyOf } from './snow.js';

/** points: 0..255, four each, of a picture that goes on over its edges; cells: so many averages across and down; share: so much of the patches is taken away. In place. Pure. */
export function evenOut(points, width, height, cells, share) {
    const sums = new Float64Array(cells * cells * 4), whole = [0, 0, 0];
    for (let y = 0, i = 0; y < height; y++) for (let x = 0; x < width; x++, i += 4) {
        const cell = (Math.floor((y * cells) / height) * cells + Math.floor((x * cells) / width)) * 4;
        for (let c = 0; c < 3; c++) { sums[cell + c] += points[i + c]; whole[c] += points[i + c] / (width * height); }
        sums[cell + 3]++;
    }
    const mean = (column, row, c) => { const cell = (((row + cells) % cells) * cells + ((column + cells) % cells)) * 4; return sums[cell + c] / sums[cell + 3]; };
    for (let y = 0, i = 0; y < height; y++) for (let x = 0; x < width; x++, i += 4) {
        const [across, down] = [((x + 0.5) * cells) / width - 0.5, ((y + 0.5) * cells) / height - 0.5], [column, row] = [Math.floor(across), Math.floor(down)], [a, b] = [across - column, down - row];
        for (let c = 0; c < 3; c++) {
            const patch = (mean(column, row, c) * (1 - a) + mean(column + 1, row, c) * a) * (1 - b) + (mean(column, row + 1, c) * (1 - a) + mean(column + 1, row + 1, c) * a) * b;
            points[i + c] += (whole[c] - patch) * share;
        }
    }
}

/** -> a canvas of the same picture, evened */
export function evened(picture, cells = 26, share = 0.92) {
    const { canvas, ctx, width, height, all } = copyOf(picture);
    evenOut(all.data, width, height, cells, share);
    ctx.putImageData(all, 0, 0);
    return canvas;
}
