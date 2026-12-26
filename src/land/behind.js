// What lies behind the land: the garden's sky, its two rows of trees and its lawn with the wall, since the land lies behind the garden. They go along
// more slowly than the land, the far ones most slowly. Where the pictures are missing: a sky of two colours and flat hills.
import { artPath } from '../art.js';
import { BEHIND, SKIES } from '../data/land.js';
import { inLight } from './tiles.js';

const WAVES = [[[190, 26], [67, 9]], [[130, 20], [41, 7]]]; // of the hills without a picture: [px long, px high]
const sheetOf = (wide, high) => Object.assign(document.createElement('canvas'), { width: wide, height: high });

/** A picture as it stands in snow: its colours taken down, a cool white laid over it. white: 0..1, how much snow lies. */
function snowy(image, white) {
    const sheet = sheetOf(image.width, image.height), pen = sheet.getContext('2d'), { colour, veil, share } = BEHIND.snow;
    pen.filter = `saturate(${1 - (1 - colour) * white})`;
    pen.drawImage(image, 0, 0);
    pen.filter = 'none';
    pen.globalCompositeOperation = 'source-atop';
    pen.globalAlpha = share * white;
    pen.fillStyle = veil;
    pen.fillRect(0, 0, sheet.width, sheet.height);
    return sheet;
}

/** A picture whose right end runs softly into its left end, a `lap` of its width long: laid side by side it goes on without an edge. */
function endless(image, lap) {
    const over = Math.round(image.width * lap), sheet = sheetOf(image.width - over, image.height), pen = sheet.getContext('2d');
    const end = sheetOf(over, image.height), brush = end.getContext('2d'), fade = brush.createLinearGradient(0, 0, over, 0);
    brush.drawImage(image, over - image.width, 0);
    fade.addColorStop(0, '#000');
    fade.addColorStop(1, 'transparent');
    brush.globalCompositeOperation = 'destination-in';
    brush.fillStyle = fade;
    brush.fillRect(0, 0, over, image.height);
    pen.drawImage(image, 0, 0);
    pen.drawImage(end, 0, 0);
    return sheet;
}

/**
 * time: 'day', 'dusk' or 'night'; light: [r, g, b] of the hour, the painted pictures are of the day; white: 0..1, how much snow lies, and snowLight: the light on it,
 * which stays cool in the evening; changed(): a picture has come. -> draw(pen, { wide, high, view, cell })
 */
export function createBehind({ time, light, white, snowLight, changed }) {
    const pictures = {}, cool = light.slice(0, 3).map((part, i) => part + (snowLight[i] - part) * white);
    const lit = (hex) => `rgb(${[1, 3, 5].map((at, i) => Math.round(parseInt(hex.slice(at, at + 2), 16) * light[i])).join(' ')})`;
    let under = null; // the colour at the lawn's lower edge: it goes on below it
    for (const name of ['sky', 'lawn', ...BEHIND.rows]) {
        const image = new Image(), { lap } = BEHIND[name];
        image.onload = () => {
            const laid = lap ? endless(image, lap) : image, snowed = white && name !== 'sky';
            pictures[name] = time === 'day' && !snowed ? laid : inLight(snowed ? snowy(laid, white) : laid, snowed ? cool : light);
            if (name === 'lawn') under = `rgb(${[...pictures.lawn.getContext('2d').getImageData(pictures.lawn.width >> 1, pictures.lawn.height - 2, 1, 1).data].slice(0, 3).join(' ')})`;
            changed();
        };
        image.src = artPath(BEHIND[name].art);
    }
    /** A picture side by side over the whole width, its upper edge at `top`. */
    function along(pen, image, wide, shift, top, across, tall) {
        for (let x = -(((shift % across) + across) % across); x < wide; x += across) pen.drawImage(image, x, top, across + 0.5, tall);
    }
    return (pen, { wide, high, view, cell }) => {
        const painted = Boolean(pictures.sky), { sky, hills } = SKIES[time];
        if (painted) {
            const by = Math.max(wide / pictures.sky.width, high / pictures.sky.height);
            pen.drawImage(pictures.sky, (wide - pictures.sky.width * by) / 2, 0, pictures.sky.width * by, pictures.sky.height * by);
        } else {
            const air = pen.createLinearGradient(0, 0, 0, high);
            air.addColorStop(0, sky[0]);
            air.addColorStop(0.75, sky[1]);
            pen.fillStyle = air;
            pen.fillRect(0, 0, wide, high);
        }
        const baseOf = ({ slow, foot }) => high / 2 + (foot - view.y * slow) * cell;
        BEHIND.rows.forEach((name, n) => {
            const { slow, tall, squeeze = 1 } = BEHIND[name], image = pictures[name], base = baseOf(BEHIND[name]), shift = view.x * cell * slow;
            pen.fillStyle = painted ? lit(SKIES.day.hills[n]) : hills[n]; // beside painted trees the ground of the day, in the hour's light
            if (!image) {
                pen.beginPath();
                pen.moveTo(0, high);
                for (let x = 0; x <= wide + 12; x += 12) pen.lineTo(x, base - tall * cell * 0.6 + WAVES[n].reduce((sum, [long, up], w) => sum + up * Math.sin((x + shift) / long + n * 2.1 + w), 0));
                pen.lineTo(wide, high);
                pen.fill();
                return;
            }
            pen.fillRect(0, base - 1, wide, high - base + 1);
            along(pen, image, wide, shift, base - tall * cell, tall * cell * squeeze * image.width / image.height, tall * cell);
        });
        if (pictures.lawn && pictures[BEHIND.lawn.behind]) { // the lawn and its wall cover the feet of the trees, down to where the land begins
            const { slow, tall, edge, over } = BEHIND.lawn, image = pictures.lawn, top = baseOf(BEHIND[BEHIND.lawn.behind]) - (over + edge * tall) * cell;
            along(pen, image, wide, view.x * cell * slow, top, tall * cell * image.width / image.height, tall * cell);
            pen.fillStyle = under;
            pen.fillRect(0, top + tall * cell - 1, wide, Math.max(0, high - top - tall * cell + 1));
        }
    };
}
