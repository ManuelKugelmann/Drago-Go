// The painted things that stand in single cells of the land: the ladder, a piece for every cell with an end of its own, and the crystal lamp.
// Until a picture is there, and where its file is missing, things.js draws them.
import { artPath } from '../art.js';
import { STANDING } from '../data/land.js';
import { inLight } from './tiles.js';

const LAMP_DOWN = 1.5; // px: the lamp's foot ends a little above the lower edge of its picture

/** light: [r, g, b] of the hour on things; changed(): a picture has come. spot(u, v): where a point of the cell is on the canvas. Both -> whether it was drawn. */
export function createPainted({ light, changed }) {
    const made = {};
    for (const [name, art] of Object.entries(STANDING)) {
        const image = new Image();
        image.onload = () => { made[name] = name === 'lamp' ? image : inLight(image, light); changed(); }; // the lamp shines by itself
        image.src = artPath(art);
    }
    function whole(pen, picture, spot, down = 0) {
        if (!picture) return false;
        const [left, top] = spot(0, 0), [right, foot] = spot(1, 1);
        pen.drawImage(picture, left, top + down, right - left, foot - top + 0.5);
        return true;
    }
    return {
        /** ends: no ladder stands on this one, it is the upper end. */
        ladder: (pen, ends, spot) => whole(pen, made[ends ? 'ladderEnd' : 'ladder'], spot),
        lamp: (pen, spot) => whole(pen, made.lamp, spot, LAMP_DOWN),
    };
}
