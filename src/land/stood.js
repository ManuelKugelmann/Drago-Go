// The garden's things as they stand in the land: the garden's painted pictures in the light of the hour, each fetched when it is first seen;
// where a file is missing, the thing as the garden draws it (garden/shapes/).
import { artPath } from '../art.js';
import { MATERIALS } from '../care/materials.js';
import { materialPicture } from '../clear/material.js';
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
const PALE = { fits: 0.62, not: 0.3, missing: 0.38 }; // of a thing that is not set yet: where it can stand, where it cannot; of a material the purse has too little of
const PRICE = { line: 26, icon: 21, gap: 7, pad: 7, writing: 18 }; // px of the plate with its price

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

/**
 * Where a thing's picture lies when spotOf(x, y) says where a point of the land is: { left, top, wide, high } px. All of the picture is as high as the thing is tall,
 * its middle lies over the middle of its columns, its lower edge a little in the ground: the land is seen from the side, so what the garden shows of a thing's
 * front below its foot (the rim of the fountain) stands on the ground here.
 */
export function pictureBox({ kind, x, y }, spotOf) {
    const [, , wide, high] = GARDEN_ART[kind], by = LAND_THINGS[kind].tall * METRE / high, [first, end] = columnsOf(kind);
    const [middle, ground] = spotOf(x + (first + end) / 2, y + 1);
    return { left: middle - wide * by / 2, top: ground + SUNK - high * by, wide: wide * by, high: high * by };
}

/**
 * light: [r, g, b, faded] of the hour on things; changed(): a picture has come.
 * -> { draw(pen, things, spotOf, window, pale), held(pen, ghost, spotOf, window, font), shine(pen, things, spotOf), drop() }
 */
export function createStood({ light, changed }) {
    const made = new Map(); // 'kind look' -> its sheet in the light; null while it is on the way
    const icons = Object.fromEntries(MATERIALS.map((material) => { const icon = materialPicture(material, ''); icon.addEventListener('load', () => { if (!gone) changed(); }); return [material, icon]; }));
    let gone = false;
    /** What it costs, on a plate beside it: the number and the material; what the purse has too little of is pale. */
    function price(pen, box, costs, have, { wide }, font) {
        const lines = MATERIALS.filter((material) => costs[material]);
        pen.font = `700 ${PRICE.writing}px ${font}`;
        const digits = Math.max(...lines.map((material) => pen.measureText(String(costs[material])).width));
        const across = PRICE.pad * 2 + digits + 4 + PRICE.icon, down = lines.length * PRICE.line + 6, beside = box.left + box.wide + PRICE.gap;
        const left = Math.max(4, Math.min(wide - across - 4, beside + across > wide - 4 ? box.left - PRICE.gap - across : beside)), top = box.top + box.high / 2 - down / 2;
        pen.beginPath();
        pen.roundRect(left, top, across, down, 9);
        pen.fillStyle = '#f3e3c2';
        pen.fill();
        pen.strokeStyle = '#7d5a34';
        pen.lineWidth = 1.5;
        pen.stroke();
        pen.textAlign = 'right';
        pen.textBaseline = 'middle';
        pen.fillStyle = '#2f1c10';
        lines.forEach((material, n) => {
            const y = top + 3 + (n + 0.5) * PRICE.line, icon = icons[material];
            pen.globalAlpha = have[material] >= costs[material] ? 1 : PALE.missing;
            pen.fillText(String(costs[material]), left + PRICE.pad + digits, y + 1);
            if (icon.complete && icon.naturalWidth) pen.drawImage(icon, left + PRICE.pad + digits + 4, y - PRICE.icon / 2, PRICE.icon, PRICE.icon);
        });
        pen.globalAlpha = 1;
    }
    function sheet({ kind, look }) {
        const key = `${kind} ${look}`;
        if (!made.has(key)) {
            made.set(key, null);
            fetchThing(kind, look).then((image) => { if (gone) return; made.set(key, inLight(image, light)); changed(); }, () => {});
        }
        return made.get(key);
    }
    return {
        /** ghost: { things: held over their places, fits: they can stand there, price: of all of them, have: the purse }; font: of the numbers. */
        held(pen, { things, fits, price: costs, have }, spotOf, window, font) {
            this.draw(pen, things, spotOf, window, fits ? PALE.fits : PALE.not);
            const boxes = things.map((thing) => pictureBox(thing, spotOf)), left = Math.min(...boxes.map((box) => box.left)), top = Math.min(...boxes.map((box) => box.top));
            price(pen, { left, top, wide: Math.max(...boxes.map((box) => box.left + box.wide)) - left, high: Math.max(...boxes.map((box) => box.top + box.high)) - top }, costs, have, window, font);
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
