// Pictures that lie on a screen as they are (<img>), with snow on them while it lies outside. Each is worked out once, a few rows at a time, so that the page never waits for it, and kept as an address. How snow lies: winter.js, snow.js.
import { artPath } from '../art.js';
import { copyOf, snowOn } from './snow.js';
import { roofSnow, snowPoint, whitenPoint } from './winter.js';

const AT_ONCE_MS = 8, EAVES = 0.24; // a roof ends there at the latest, as a share of the picture's height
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

/** Far hills: what is green there is white. */
async function far(picture) {
    const { canvas, ctx, width, height, all } = copyOf(picture);
    let clear = false;
    await rowByRow(height, (y) => { for (let i = y * width * 4, end = i + width * 4; i < end; i += 4) { clear ||= all.data[i + 3] < 255; whitenPoint(all.data, i); } });
    ctx.putImageData(all, 0, 0);
    return Object.assign(canvas, { solid: !clear });
}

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
    const shape = await loaded(artPath(`${art}-shape`)), { canvas, ctx, width, height, all } = copyOf(picture);
    ctx.drawImage(shape, 0, 0, width, height);
    const faces = ctx.getImageData(0, 0, width, height).data;
    let clear = false;
    await rowByRow(height, (y) => {
        for (let i = y * width * 4, end = i + width * 4; i < end; i += 4) {
            clear ||= all.data[i + 3] < 255;
            if (!all.data[i + 3]) continue;
            if (land) palePoint(all.data, i);
            snowPoint(all.data, i, faces[i + 1] / 127.5 - 1);
        }
    });
    ctx.putImageData(all, 0, 0);
    return Object.assign(canvas, { solid: !clear });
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
const HOW = { far, place, land: (picture, art) => place(picture, art, true), roof, thing: (picture) => snowOn(picture) };

const loaded = async (src) => { const image = Object.assign(new Image(), { src }); await image.decode(); return image; };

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

/** how: 'far', 'place', 'land', 'roof' or 'thing' while snow lies there, else false. -> the address of the picture as it is now, or a promise of it */
export const addressIn = (art, how) => (how ? snowyAddress(`${how} ${art}`, async () => HOW[how](await loaded(artPath(art)), art), artPath(art)) : artPath(art));

/** Gives a picture on a screen what it shows. -> a promise, done when it can be seen */
export async function hangUp(image, art, how) {
    image.src = await addressIn(art, how);
    await image.decode().catch(() => {}); // a missing picture leaves its place empty
}
