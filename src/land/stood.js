// The garden's things as they stand in the land: the garden's painted pictures in the light of the hour, each fetched when it is first seen;
// where a file is missing, the thing as the garden draws it (garden/shapes/).
import { artPath } from '../art.js';
import { STEPS } from '../data/garden.js';
import { GARDEN_ART } from '../data/gardenArt.js';
import { CELL_PX as CELL, LOOKS } from '../data/land.js';
import { LAND_THINGS } from '../data/landThings.js';
import { SHAPES } from '../garden/scene.js';
import { SHADE } from '../garden/shapes/svg.js';
import { columnsOf } from './room.js';
import { glow } from './things.js';
import { drop, inLight } from './tiles.js';

const METRE = CELL * 2; // a cell is half a metre
const SUNK = 2, DRAWN = 3; // px the foot stands in the ground; px of a drawn thing for one of the garden's units
const PALE = 0.6; // of a thing that is not set yet

/** The picture of a thing in one of its looks: painted, or drawn where the painting is missing. -> a promise of an image */
export function fetchThing(kind, look) {
    const image = new Image();
    image.src = artPath(`garden/things/${kind}-${look}`);
    return image.decode().then(() => image, () => {
        const step = STEPS.find(({ id }) => id === kind), [x, y, wide, high] = GARDEN_ART[kind], drawn = new Image();
        const shape = SHAPES[step.shape](...step.looks.find(({ id }) => id === look).colors);
        drawn.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${wide} ${high}" width="${wide * DRAWN}" height="${high * DRAWN}">${SHADE}${shape}</svg>`)}`;
        return drawn.decode().then(() => drawn);
    });
}

/** A thing as it lies in the row of what is held: all of its picture on a small canvas of its own. */
export function smallThing(kind, size = 44) {
    const canvas = document.createElement('canvas'), pen = canvas.getContext('2d'), sharp = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = canvas.height = Math.round(size * sharp);
    fetchThing(kind, LAND_THINGS[kind].looks[0]).then((image) => {
        const by = (canvas.width - 2 * sharp) / Math.max(image.width, image.height), wide = image.width * by, high = image.height * by;
        pen.drawImage(image, (canvas.width - wide) / 2, (canvas.height - high) / 2, wide, high);
    }, () => {});
    return canvas;
}

/** Where a thing's picture lies when spotOf(x, y) says where a point of the land is: { left, top, wide, high } px. Its middle over the middle of its columns, its zero line a little in the ground. */
export function pictureBox({ kind, x, y }, spotOf, near = 1) {
    const [left, top, wide, high] = GARDEN_ART[kind], by = LAND_THINGS[kind].tall * METRE * near / -top, [first, end] = columnsOf(kind);
    const [middle, ground] = spotOf(x + (first + end) / 2, y + 1);
    return { left: middle - wide * by / 2, top: ground + (top * by) + SUNK * near, wide: wide * by, high: high * by };
}

/** light: [r, g, b, faded] of the hour on things; changed(): a picture has come. -> { draw(pen, things, spotOf, window, pale), shine(pen, things, spotOf), drop() } */
export function createStood({ light, changed }) {
    const made = new Map(); // 'kind look' -> its sheet in the light; null while it is on the way
    let gone = false;
    function sheet({ kind, look }) {
        const key = `${kind} ${look}`;
        if (!made.has(key)) {
            made.set(key, null);
            fetchThing(kind, look).then((image) => { if (gone) return; made.set(key, inLight(image, light)); changed(); }, () => {});
        }
        return made.get(key);
    }
    return {
        /** window: { wide, high } px of what is seen; pale: the thing is only held over its place. */
        draw(pen, things, spotOf, { wide, high }, pale = false) {
            for (const thing of things) {
                const box = pictureBox(thing, spotOf);
                if (box.left > wide || box.left + box.wide < 0 || box.top > high || box.top + box.high < 0) continue;
                const picture = sheet(thing);
                if (!picture) continue;
                pen.globalAlpha = pale ? PALE : 1;
                pen.drawImage(picture, box.left, box.top, box.wide, box.high);
                pen.globalAlpha = 1;
            }
        },
        /** The light of those that shine, in the evening and at night. */
        shine(pen, things, spotOf) {
            for (const thing of things) {
                const { glows, shines } = LAND_THINGS[thing.kind];
                if (!glows) continue;
                const box = pictureBox(thing, spotOf);
                glow(pen, LOOKS.lamp.glow, [box.left + shines[0] * box.wide, box.top + shines[1] * box.high], glows * CELL);
            }
        },
        drop() { gone = true; for (const one of made.values()) if (one) drop(one); made.clear(); },
    };
}
