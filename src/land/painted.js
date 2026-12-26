// The painted things that stand in single cells of the land: the garden's ladder, cut into pieces of a cell, and the crystal lamp.
// Until a picture is there, and where its file is missing, things.js draws them.
import { artPath } from '../art.js';
import { PICTURES } from '../data/land.js';
import { inLight } from './tiles.js';

const LADDER = { cells: 3, wide: 0.7 }; // the picture is so many cells of ladder; the share of a cell it is wide
const LAMP_DOWN = 1.5; // px: the lamp's foot ends a little above the lower edge of its picture

/** light: [r, g, b] of the hour on things; changed(): a picture has come. spot(u, v): where a point of the cell is on the canvas. Both -> whether it was drawn. */
export function createPainted({ light, changed }) {
    const made = {};
    for (const name of ['ladder', 'lamp']) {
        const image = new Image();
        image.onload = () => { made[name] = name === 'lamp' ? image : inLight(image, light); changed(); }; // the lamp shines by itself
        image.src = artPath(PICTURES[name]);
    }
    return {
        /** y: the row of the cell: every cell shows the piece of the ladder that belongs to its height. */
        ladder(pen, y, spot) {
            if (!made.ladder) return false;
            const part = made.ladder.height / LADDER.cells, [left, top] = spot((1 - LADDER.wide) / 2, 0), [right] = spot((1 + LADDER.wide) / 2, 0), [, foot] = spot(0.5, 1);
            pen.drawImage(made.ladder, 0, (((y % LADDER.cells) + LADDER.cells) % LADDER.cells) * part, made.ladder.width, part, left, top, right - left, foot - top + 0.5);
            return true;
        },
        lamp(pen, spot) {
            if (!made.lamp) return false;
            const [left] = spot(0, 1), [right, foot] = spot(1, 1), size = right - left;
            pen.drawImage(made.lamp, left, foot - size + LAMP_DOWN, size, size);
            return true;
        },
    };
}
