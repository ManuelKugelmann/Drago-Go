// The painted ground: one large tile for a material, lying fixed in the land. Nothing repeats from cell to cell then, and the pushed corners
// shear only the outline, never the painting. A tile is toned to the material's colour in the light of the hour.
// Until a tile is there, and where its file is missing, the material has its plain colour.
import { artPath } from '../art.js';
import { LOOKS } from '../data/land.js';

/** The picture in the light of the hour: every colour multiplied with [r, g, b] (0..1). -> a canvas */
export function inLight(image, light) {
    const sheet = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height }), pen = sheet.getContext('2d');
    pen.drawImage(image, 0, 0);
    pen.globalCompositeOperation = 'multiply';
    pen.fillStyle = `rgb(${light.slice(0, 3).map((part) => Math.round(part * 255)).join(' ')})`;
    pen.fillRect(0, 0, sheet.width, sheet.height);
    pen.globalCompositeOperation = 'destination-in'; // what was clear stays clear
    pen.drawImage(image, 0, 0);
    return sheet;
}

/** The picture with all of its colours scaled so that its middle colour is [r, g, b]. -> a canvas */
export function toned(image, tone) {
    const sheet = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height }), pen = sheet.getContext('2d', { willReadFrequently: true });
    pen.drawImage(image, 0, 0);
    const all = pen.getImageData(0, 0, sheet.width, sheet.height), px = all.data, sum = [0, 0, 0];
    for (let n = 0; n < px.length; n += 4) for (let i = 0; i < 3; i++) sum[i] += px[n + i];
    const by = tone.map((wanted, i) => wanted / (sum[i] / (px.length / 4) || 1));
    for (let n = 0; n < px.length; n += 4) for (let i = 0; i < 3; i++) px[n + i] *= by[i];
    pen.putImageData(all, 0, 0);
    return sheet;
}

/**
 * pen: of the land's canvas. toneOf(kind): its colour in the light, [r, g, b]; light: of the hour on things, for a tile that keeps its colours. changed(): a tile has come.
 * -> fillOf(kind, left, top): what the material is filled with when the land's nought lies there (px), or null: its plain colour
 */
export function createTiles(pen, toneOf, light, changed) {
    const made = new Map();
    for (const [kind, { tile }] of Object.entries(LOOKS)) {
        if (!tile) continue;
        const image = new Image();
        image.onload = () => { made.set(kind, { pattern: pen.createPattern(tile.plain ? inLight(image, light) : toned(image, toneOf(kind)), 'repeat'), by: tile.wide / image.width }); changed(); };
        image.src = artPath(tile.art);
    }
    return (kind, left, top) => {
        const one = made.get(kind);
        one?.pattern.setTransform(new DOMMatrix([one.by, 0, 0, one.by, left, top]));
        return one?.pattern ?? null;
    };
}
