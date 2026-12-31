// The painted ground: one large tile for a material, lying fixed in the land. Nothing repeats from cell to cell then, and the pushed corners
// shear only the outline, never the painting. A tile is toned to the material's colour in the light of the hour.
// Until a tile is there, and where its file is missing, the material has its plain colour.
import { artPath } from '../art.js';
import { LOOKS } from '../data/land.js';

/** Whether a light leaves a picture as it is painted: the friendly day. */
export const plain = (light) => !light[3] && light.slice(0, 3).every((part) => part > 0.995);

/** A sheet that is needed no longer gives its memory back. */
export const drop = (sheet) => { if (sheet instanceof HTMLCanvasElement) sheet.width = sheet.height = 0; };

/** The picture in the light of the hour: every colour multiplied with [r, g, b] (0..1). -> a canvas */
export function inLight(image, light) {
    const sheet = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height }), pen = sheet.getContext('2d');
    if (light[3]) pen.filter = `saturate(${1 - light[3]})`; // the fourth number: so much of its own colour it loses (data/light.js)
    pen.drawImage(image, 0, 0);
    pen.filter = 'none';
    pen.globalCompositeOperation = 'multiply';
    pen.fillStyle = `rgb(${light.slice(0, 3).map((part) => Math.round(part * 255)).join(' ')})`;
    pen.fillRect(0, 0, sheet.width, sheet.height);
    pen.globalCompositeOperation = 'destination-in'; // what was clear stays clear
    pen.drawImage(image, 0, 0);
    pen.globalCompositeOperation = 'source-over'; // whoever paints on it later paints, and does not cut out
    return sheet;
}

/**
 * A sheet that was read lies in the computer's memory; painted from there, every picture would carry it over to the graphics card anew (a pattern
 * of such a sheet took half a second a picture on a slowed phone). -> the same picture on a sheet of its own, the read one given back
 */
export function carried(read) {
    const sheet = Object.assign(document.createElement('canvas'), { width: read.width, height: read.height });
    sheet.getContext('2d').drawImage(read, 0, 0);
    drop(read);
    return sheet;
}

const TONED_MOST = 512; // px a side: a larger picture is toned at this size, every pixel of it is touched

/** The picture with all of its colours scaled so that its middle colour is [r, g, b]. -> a canvas, `TONED_MOST` px a side at the most */
export function toned(image, tone) {
    const small = Math.min(1, TONED_MOST / Math.max(image.width, image.height));
    const size = { width: Math.round(image.width * small), height: Math.round(image.height * small) };
    const read = Object.assign(document.createElement('canvas'), size), pen = read.getContext('2d', { willReadFrequently: true });
    pen.drawImage(image, 0, 0, read.width, read.height);
    const all = pen.getImageData(0, 0, read.width, read.height), px = all.data, sum = [0, 0, 0];
    for (let n = 0; n < px.length; n += 4) for (let i = 0; i < 3; i++) sum[i] += px[n + i];
    const by = tone.map((wanted, i) => wanted / (sum[i] / (px.length / 4) || 1));
    for (let n = 0; n < px.length; n += 4) for (let i = 0; i < 3; i++) px[n + i] *= by[i];
    pen.putImageData(all, 0, 0);
    return read;
}

/**
 * pen: of the land's canvas. toneOf(kind): its colour in the light, [r, g, b]; light: of the hour on things, for a tile that keeps its colours. changed(): a tile has come.
 * -> fillOf(kind, left, top): what the material is filled with when the land's nought lies there (px), or null: its plain colour;
 *    fillOf.drop(): the land is left, the sheets give their memory back at once (a browser keeps a canvas until it tidies up, and that can be long)
 */
export function createTiles(pen, toneOf, light, changed) {
    const made = new Map();
    let gone = false;
    for (const [kind, { tile }] of Object.entries(LOOKS)) {
        if (!tile) continue;
        const image = new Image();
        image.onload = () => { const sheet = tile.plain ? inLight(image, light) : toned(image, toneOf(kind)); if (gone) return drop(sheet); made.set(kind, { sheet, pattern: pen.createPattern(sheet, 'repeat'), by: tile.wide / sheet.width }); changed(); };
        image.src = artPath(tile.art);
    }
    const fillOf = (kind, left, top) => {
        const one = made.get(kind);
        one?.pattern.setTransform(new DOMMatrix([one.by, 0, 0, one.by, left, top]));
        return one?.pattern ?? null;
    };
    fillOf.drop = () => { gone = true; for (const { sheet } of made.values()) drop(sheet); made.clear(); };
    return fillOf;
}
