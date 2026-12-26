// What lies behind the land: the garden's sky, its two rows of trees and its lawn with the wall, since the land lies behind the garden. They go along
// more slowly than the land, the far ones most slowly; under the wall the garden's lawn goes on as grass. While much snow lies the trees are the
// garden's winter ones. Where the pictures are missing: a sky of two colours and flat hills.
import { artPath } from '../art.js';
import { BEHIND, SKIES } from '../data/land.js';
import { isWinter } from '../kit/winter.js';
import { carried, drop, inLight, plain } from './tiles.js';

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

/** The light and dark of a tile in one colour ([r, g, b]), `strong` of it left: grass for a flat field. -> { sheet, pattern } */
function grassOf(tile, colour, strong) {
    const read = sheetOf(tile.width, tile.height), pen = read.getContext('2d', { willReadFrequently: true });
    pen.drawImage(tile, 0, 0);
    const all = pen.getImageData(0, 0, read.width, read.height), px = all.data, lights = new Float32Array(px.length / 4);
    let sum = 0;
    for (let i = 0; i < lights.length; i++) sum += lights[i] = 0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2];
    const mean = sum / lights.length || 1;
    for (let i = 0; i < lights.length; i++) {
        const by = 1 + (lights[i] / mean - 1) * strong;
        for (let part = 0; part < 3; part++) px[i * 4 + part] = colour[part] * by;
        px[i * 4 + 3] = 255;
    }
    pen.putImageData(all, 0, 0);
    const sheet = carried(read);
    return { sheet, pattern: pen.createPattern(sheet, 'repeat') };
}

/**
 * time: 'day', 'dusk' or 'night'; light: [r, g, b] of the hour, the painted pictures are of the day; white: 0..1, how much snow lies, and snowLight: the light on it
 * and on pictures that are painted in snow, which stays cool in the evening; changed(): a picture has come. -> draw(pen, { wide, high, view, cell }); draw.drop(): the land is left
 */
export function createBehind({ time, light, white, snowLight, changed }) {
    const pictures = {}, cool = [...light.slice(0, 3).map((part, i) => part + (snowLight[i] - part) * white), light[3] ?? 0];
    const lit = (hex) => `rgb(${[1, 3, 5].map((at, i) => Math.round(parseInt(hex.slice(at, at + 2), 16) * light[i])).join(' ')})`;
    let under = null, grass = null, blades = null, gone = false; // under: the colour at the lawn's lower edge: it goes on below it, as grass
    const winter = isWinter({ white }), of = (name) => (winter && BEHIND[name].winter ? { ...BEHIND[name], ...BEHIND[name].winter } : BEHIND[name]);
    const meadow = () => { if (under && blades && !grass) grass = grassOf(blades, under, BEHIND.lawn.grass[white ? 'snow' : 'strong']); };
    const tile = new Image();
    tile.onload = () => { if (gone) return; blades = tile; meadow(); changed(); };
    tile.src = artPath(BEHIND.lawn.grass.art);
    for (const name of ['sky', 'lawn', ...BEHIND.rows]) {
        const image = new Image(), painted = Boolean(winter && BEHIND[name].winter); // painted in snow: only the light goes over it
        image.onload = () => {
            if (gone) return;
            const snowed = white && name !== 'sky';
            const pale = snowed && !painted ? snowy(image, white) : image;
            const shine = painted ? snowLight : snowed ? cool : light;
            pictures[name] = plain(shine) && pale === image ? image : inLight(pale, shine);
            drop(pale);
            if (name === 'lawn') { // its lowest row is one colour
                const spot = sheetOf(1, 1).getContext('2d');
                spot.drawImage(pictures.lawn, -(image.width >> 1), 2 - image.height);
                under = [...spot.getImageData(0, 0, 1, 1).data].slice(0, 3);
                meadow();
            }
            changed();
        };
        image.src = artPath(of(name).art);
    }
    /** A picture side by side over the whole width, its upper edge at `top`. */
    function along(pen, image, wide, shift, top, across, tall) {
        for (let x = -(((shift % across) + across) % across); x < wide; x += across) pen.drawImage(image, x, top, across + 0.5, tall);
    }
    const draw = (pen, { wide, high, view, cell }) => {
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
            const { slow, tall, edge, over } = of('lawn'), image = pictures.lawn, top = baseOf(BEHIND[BEHIND.lawn.behind]) - (over + edge * tall) * cell;
            along(pen, image, wide, view.x * cell * slow, top, tall * cell * image.width / image.height, tall * cell);
            const below = top + tall * cell - 1, { wide: across, fades } = BEHIND.lawn.grass;
            if (below >= high) return;
            pen.fillStyle = `rgb(${under.join(' ')})`;
            pen.fillRect(0, below, wide, high - below);
            if (!grass || below + fades / 2 >= high) return;
            // its grass goes along with the strip and comes softly out of the strip's last colour
            const by = across / grass.sheet.width, fade = pen.createLinearGradient(0, below, 0, below + fades);
            grass.pattern.setTransform(new DOMMatrix([by, 0, 0, by, -view.x * cell * slow, below]));
            pen.fillStyle = grass.pattern;
            pen.fillRect(0, below, wide, high - below);
            fade.addColorStop(0, `rgb(${under.join(' ')})`);
            fade.addColorStop(1, `rgb(${under.join(' ')} / 0)`);
            pen.fillStyle = fade;
            pen.fillRect(0, below, wide, fades);
        }
    };
    draw.drop = () => { gone = true; if (grass) drop(grass.sheet); for (const name of Object.keys(pictures)) { drop(pictures[name]); delete pictures[name]; } };
    return draw;
}
