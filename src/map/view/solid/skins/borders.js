// The strips where one ground meets another (three/borders.js) and over the edges of the houses (three/edging.js), for the paintings: their alpha is kept, it tells what is cut out and
// which colours are their own.
import { canvasOf } from '../../../drawn.js';
import { SIZE } from './brush.js';

const ROWS = 8, HIGH = SIZE / ROWS;

/** Without the picture of what hangs over the edges of a house there is nothing, and the edges are straight. */
export const nothing = () => canvasOf(SIZE, SIZE)[1];

/** Without the picture: a tone for the own ground with a ragged hem, in the same place. */
export function hems() {
    const [, ctx] = canvasOf(SIZE, SIZE);
    for (let row = 0; row < ROWS; row++) {
        ctx.fillStyle = 'rgb(118 118 118 / 0.8)';
        for (let x = 0; x < SIZE; x += 4) ctx.fillRect(x, row * HIGH + HIGH * 0.3, 4, HIGH * (0.28 + 0.12 * Math.sin((x / SIZE) * Math.PI * 22) + 0.08 * Math.sin((x / SIZE) * Math.PI * 58)));
    }
    return ctx;
}

/** Where nothing is painted the colour of the nearest paint above or below is put, still unseen: or the rims turn black from afar. */
export function bled(pixels) {
    for (let row = 0; row < ROWS; row++) {
        for (let x = 0; x < SIZE; x++) {
            let from = -1;
            const put = (y) => { const at = (y * SIZE + x) * 4; if (pixels[at + 3] > 40) from = at; else if (from >= 0) for (let i = 0; i < 3; i++) pixels[at + i] = pixels[from + i]; };
            for (let y = row * HIGH; y < (row + 1) * HIGH; y++) put(y);
            for (let y = (row + 1) * HIGH - 1; y >= row * HIGH; y--) put(y);
        }
    }
    return pixels;
}
