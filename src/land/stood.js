// The garden's things as they stand in the land: the garden's painted pictures in the light of the hour, each fetched when it is first seen;
// where a file is missing, the thing as the garden draws it (garden/shapes/). A bridge of planks is put together as long as it was laid (bridge-painted.js), or drawn (bridge.js).
import { artPath } from '../art.js';
import { STEPS } from '../data/garden.js';
import { GARDEN_ART } from '../data/gardenArt.js';
import { CELL_PX as CELL, LOOKS } from '../data/land.js';
import { LAND_THINGS } from '../data/landThings.js';
import { SHAPES } from '../garden/scene.js';
import { SHADE } from '../garden/shapes/svg.js';
import { drawBridge } from './bridge.js';
import { paintBridge } from './bridge-painted.js';
import { columnsOf } from './room.js';
import { glow } from './things.js';
import { drop, inLight } from './tiles.js';

const METRE = CELL * 2; // a cell is half a metre
const SUNK = 2, DRAWN = 3; // px the foot stands in the ground; px of a drawn thing for one of the garden's units
const PALE = { fits: 0.62, not: 0.3 }; // of a thing that is not set yet: where it can stand, where it cannot

/** The picture of a thing in one of its looks: painted, or drawn where the painting is missing; wide: cells a bridge is long. -> a promise of an image or a canvas */
export function fetchThing(kind, look, wide) {
    const { plank } = LAND_THINGS[kind];
    if (plank) {
        const long = wide ?? plank.least * plank.long, { colors } = STEPS.find(({ id }) => id === kind).looks.find(({ id }) => id === look);
        return paintBridge(kind, long, look, colors[0]).catch(() => drawBridge(kind, long, colors));
    }
    const image = new Image();
    image.src = artPath(`garden/things/${kind}-${look}`);
    return image.decode().then(() => image, () => {
        const step = STEPS.find(({ id }) => id === kind), [x, y, wide, high] = GARDEN_ART[kind], drawn = new Image();
        const shape = SHAPES[step.shape](...step.looks.find(({ id }) => id === look).colors);
        drawn.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${wide} ${high}" width="${wide * DRAWN}" height="${high * DRAWN}">${SHADE}${shape}</svg>`)}`;
        return drawn.decode().then(() => drawn);
    });
}

/** The room the pictures of some things take together: { left, top, wide, high } px. */
export function picturesBox(things, spotOf) {
    const boxes = things.map((thing) => pictureBox(thing, spotOf)), left = Math.min(...boxes.map((box) => box.left)), top = Math.min(...boxes.map((box) => box.top));
    return { left, top, wide: Math.max(...boxes.map((box) => box.left + box.wide)) - left, high: Math.max(...boxes.map((box) => box.top + box.high)) - top };
}

/** A thing as it lies in the row of what is held: all of its picture on a small canvas of its own. */
export function smallThing(kind, size = 44) {
    const canvas = document.createElement('canvas'), pen = canvas.getContext('2d'), sharp = 2; // enough for a row shown larger in a large window
    canvas.width = canvas.height = Math.round(size * sharp);
    fetchThing(kind, LAND_THINGS[kind].looks[0]).then((image) => {
        const by = (canvas.width - 2 * sharp) / Math.max(image.width, image.height), wide = image.width * by, high = image.height * by;
        pen.drawImage(image, (canvas.width - wide) / 2, (canvas.height - high) / 2, wide, high);
    }, () => {});
    return canvas;
}

/**
 * Where a thing's picture lies when spotOf(x, y) says where a point of the land is: { left, top, wide, high } px. All of the picture is as high as the thing is tall,
 * its middle lies over the middle of its columns, its lower edge a little in the ground: the land is seen from the side, so what the garden shows of a thing's
 * front below its foot (the rim of the fountain) stands on the ground here.
 */
export function pictureBox({ kind, x, y, wide: long }, spotOf) {
    if (LAND_THINGS[kind].plank) { // planks lie on the ground from its first column to its last, the rail stands on them
        const [left, ground] = spotOf(x, y + 1), [right] = spotOf(x + long, y + 1), by = (right - left) / (long * CELL), high = (LAND_THINGS[kind].tall + LAND_THINGS[kind].plank.thick) * METRE * by;
        return { left, top: ground - high, wide: right - left, high };
    }
    const seen = (spotOf(x + 1, y)[0] - spotOf(x, y)[0]) / CELL; // how large spotOf shows the land: 1 for the painter's own pen, another number on the screen
    const [, , wide, high] = GARDEN_ART[kind], by = LAND_THINGS[kind].tall * METRE / high * seen, [first, end] = columnsOf(kind);
    const [middle, ground] = spotOf(x + (first + end) / 2, y + 1);
    return { left: middle - wide * by / 2, top: ground + SUNK * seen - high * by, wide: wide * by, high: high * by };
}

/**
 * light: [r, g, b, faded] of the hour on things; changed(): a picture has come.
 * -> { draw(pen, things, spotOf, window, pale), held(pen, ghost, spotOf, window), shine(pen, things, spotOf), drop() }
 */
export function createStood({ light, changed }) {
    const made = new Map(); // 'kind look' -> its sheet in the light; null while it is on the way
    let gone = false;
    function sheet({ kind, look, wide }) {
        const key = `${kind} ${look} ${wide ?? ''}`;
        if (!made.has(key)) {
            made.set(key, null);
            fetchThing(kind, look, wide).then((image) => { if (gone) return; made.set(key, inLight(image, light)); changed(); }, () => {});
        }
        return made.get(key);
    }
    return {
        /** ghost: { things: held over places where they can stand, not: over places where they cannot }: all of them pale. */
        held(pen, { things, not }, spotOf, window) {
            this.draw(pen, things, spotOf, window, PALE.fits);
            this.draw(pen, not, spotOf, window, PALE.not);
        },
        /** window: { wide, high } px of what is seen; pale: so much of it shows, it is only held over its place. */
        draw(pen, things, spotOf, { wide, high }, pale = 1) {
            for (const thing of things) {
                const box = pictureBox(thing, spotOf);
                if (box.left > wide || box.left + box.wide < 0 || box.top > high || box.top + box.high < 0) continue;
                const picture = sheet(thing);
                if (!picture) continue;
                pen.globalAlpha = pale;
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
