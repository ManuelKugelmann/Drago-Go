// Pictures that lie on a screen as they are (<img>), with snow on them while it lies outside. Each is worked out once, a few rows at a time, so that the page never waits for it, and kept as an address. How snow lies: winter.js, snow.js.
import { artPath } from '../art.js';
import { letGo, sizeOf, unpacked } from '../unpacked.js';
import { copyOf, snowOn } from './snow.js';
import { floorPoint, groundPoint, roofSnow, snowPoint, vistaPoint, whitenPoint } from './winter.js';

const AT_ONCE_MS = 8, BAND = 24, EAVES = 0.24; // ms; rows; a roof ends there at the latest, as a share of the picture's height
const kept = new Map(); // key -> promise of the address

async function rowByRow(high, paint) {
    let since = performance.now();
    for (let y = 0; y < high; y++) {
        paint(y);
        if (performance.now() - since < AT_ONCE_MS) continue;
        await new Promise((go) => { setTimeout(go); });
        since = performance.now();
    }
}

/** The points of a picture, a band of rows at a time: reading a whole painting would hold the page. paint(points, i, faces, down): one point; form: a second picture, stretched over the first; down: how far down it is, 0 .. 1; part: only so much of it from its top is needed, below there is nothing then. -> a canvas of the same size */
export async function inBands(picture, paint, form = null, part = 1) {
    const [width, height] = sizeOf(picture), sheet = () => Object.assign(document.createElement('canvas'), { width, height });
    const canvas = sheet(), whole = canvas.getContext('2d'), [own, other] = [picture, form].map((one) => one && Object.assign(sheet(), { height: BAND }).getContext('2d', { willReadFrequently: true }));
    let since = performance.now(), clear = false;
    for (let top = 0; top < height * part; top += BAND) {
        const read = (ctx, one) => { ctx.clearRect(0, 0, width, BAND); ctx.drawImage(one, 0, -top, width, height); return ctx.getImageData(0, 0, width, BAND); };
        const band = read(own, picture), faces = form && read(other, form).data;
        for (let i = 0, end = Math.min(BAND, height - top) * width * 4; i < end; i += 4) { clear ||= band.data[i + 3] < 255; if (band.data[i + 3]) paint(band.data, i, faces, (top + Math.floor(i / width / 4)) / height); }
        whole.putImageData(band, 0, top);
        if (performance.now() - since < AT_ONCE_MS) continue;
        await new Promise((go) => { setTimeout(go); });
        since = performance.now();
    }
    return Object.assign(canvas, { solid: !clear });
}

/** Far hills: what is green there is white. */
const far = (picture) => inBands(picture, whitenPoint);

const LEFT = 0.35; // of its own colour, or the land looks as if it were drawn with a pencil
function palePoint(points, i) {
    const [red, green, blue] = [points[i], points[i + 1], points[i + 2]];
    whitenPoint(points, i);
    points[i] += (red - points[i]) * LEFT;
    points[i + 1] += (green - points[i + 1]) * LEFT;
    points[i + 2] += (blue - points[i + 2]) * LEFT;
}

/** A painted place whose form is known (deep/…-shape): snow lies on what faces up, roofs and paving. land: hills, trees and fields are paled first, as hardly anything green stays there. */
async function place(picture, art, land = false) {
    return madeOf(`${art}-shape`, (form) => inBands(picture, (points, i, faces) => { if (land) palePoint(points, i); snowPoint(points, i, faces[i + 1] / 127.5 - 1); }, form));
}
/** What has a roof: snow lies on that only, and what is under it stays as it is. */
async function roof(picture) {
    const { canvas, ctx, width, height, all } = copyOf(picture), tops = new Int32Array(width).fill(-1);
    await rowByRow(Math.ceil(height * EAVES), (y) => {
        for (let x = 0, i = y * width * 4; x < width; x++, i += 4) {
            if (all.data[i + 3] < 128) continue;
            if (tops[x] < 0) tops[x] = y;
            snowPoint(all.data, i, -1, roofSnow(x / width, (y - tops[x]) / height));
        }
    });
    ctx.putImageData(all, 0, 0);
    return canvas;
}
const HOW = { far, vista: (picture) => inBands(picture, (points, i, faces, down) => vistaPoint(points, i, down)), above: (picture) => inBands(picture, groundPoint), floor: (picture) => inBands(picture, floorPoint), place, land: (picture, art) => place(picture, art, true), roof, thing: (picture) => snowOn(picture) };

/** The picture `art` with snow on it; how: as in addressIn. -> a promise of a canvas */
export const snowedOn = (picture, art, how) => HOW[how](picture, art);

/** make(picture): what is made out of this one, which is unpacked beside the page: a large <img> would hold it when it is painted first. -> a promise of what make gives */
export async function madeOf(art, make) {
    const picture = await unpacked(artPath(art));
    try { return await make(picture); } finally { letGo(picture); }
}

/** make() -> a canvas, or a promise of one; key: under which it is the same one every time; own: the address where that does not work. -> a promise of its address */
export function snowyAddress(key, make, own = key) {
    if (!kept.has(key)) {
        kept.set(key, (async () => {
            const canvas = await make(), packed = await new Promise((done) => { canvas.toBlob(done, ...(canvas.solid ? ['image/jpeg', 0.92] : ['image/webp', 0.9])); }); // solid: nothing shines through it; as jpeg it is packed six times as fast
            return URL.createObjectURL(packed);
        })().catch((error) => { console.warn(error); return own; }));
    }
    return kept.get(key);
}

/** how: 'far', 'vista' (the same under a warm sky that keeps its light), 'above' (grass and stones seen from above), 'floor' (all of it under snow, seen from above), 'place', 'land', 'roof' or 'thing' while snow lies there, else false. -> the address of the picture as it is now, or a promise of it */
export const addressIn = (art, how) => (how ? snowyAddress(`${how} ${art}`, () => madeOf(art, (picture) => HOW[how](picture, art)), artPath(art)) : artPath(art));
