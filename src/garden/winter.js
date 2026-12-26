// The garden while snow lies: its winter paintings (scripts/snow-garden.py), other plants in front, and snow on the upper side of everything that
// stands there. What grows wild and what the child built gets it once, by the same rule as a thing in a scene in depth (scene3d/shine.js).
import { DUSK_THINGS, LIGHTS, NIGHTS } from '../data/light.js';
import { formOfPicture } from '../scene3d/form.js';

const DUSK = [0.94, 0.88, 0.92, 0.1];

export const isWinter = ({ white }) => white > 0.5;
/** The name of a painted layer of the garden while snow lies. */
export const winterArt = (art) => art.replace('garden/', 'garden/snow/');
/** Its light: white takes on every colour, so an evening has less of it than on the lawn, and a night is darker. -> as in data/light.js */
export const winterLight = (time) => (time === 'day' ? LIGHTS.day : { ...LIGHTS[time], ...(time === 'dusk' ? { ...DUSK_THINGS.snow, place: DUSK } : { place: NIGHTS.white }) });
/** What has withered then. */
export const WITHERED = ['flowers', 'flowers-blue', 'flowers-poppy', 'clover'];
/** Steps whose things grow. Flowers and roses keep their colours: the child chose them. */
export const GROWN = ['tree', 'reeds', 'bush', 'berrybush'];

const SNOW = [0.9, 0.94, 1], COVERS = 0.88, FACES = [0.3, 0.75]; // its colour; how thick it lies; from which slant on, and where wholly
const CAP = 0.045, FROST = 0.45; // so deep it lies on every upper edge, as a share of the height; how much of its colour what grows loses
/** colour: [r, g, b] 0..1 of a spot; up: how much it faces up, -1..1; edge: 0..1, how near it is under an upper edge; frost: how much of its own colour is gone, 0..1. -> its colour with snow. Pure. */
export function withSnow(colour, up, edge = 0, frost = 0) {
    const t = Math.max(0, Math.min(1, (up - FACES[0]) / (FACES[1] - FACES[0]))), lies = Math.max(t * t * (3 - 2 * t), edge) * COVERS, bright = 0.3 * colour[0] + 0.59 * colour[1] + 0.11 * colour[2];
    return colour.map((part, i) => { const own = part + (bright * SNOW[i] * 1.04 - part) * frost; return own + (Math.min(1, SNOW[i] * (0.78 + 0.34 * bright)) - own) * lies; });
}

const snowy = new Map(); // address -> promise of the address of the same picture with snow on it
/** image: loaded; grows: it is a plant, and pale with frost. -> a promise of the address of that picture with snow on it; without a canvas its own */
export function snowOn(image, grows = false) {
    if (!snowy.has(image.src)) snowy.set(image.src, paint(image, grows ? FROST : 0).catch((error) => { console.warn(error); return image.src; }));
    return snowy.get(image.src);
}

async function paint(image, frost) {
    const [width, height] = [image.naturalWidth, image.naturalHeight], sheet = () => Object.assign(document.createElement('canvas'), { width, height }).getContext('2d', { willReadFrequently: true });
    const ctx = sheet(), form = sheet();
    ctx.drawImage(image, 0, 0);
    form.imageSmoothingQuality = 'high';
    form.drawImage(formOfPicture(image), 0, 0, width, height);
    const all = ctx.getImageData(0, 0, width, height), px = all.data, faces = form.getImageData(0, 0, width, height).data;
    const row = width * 4, deep = Math.max(2, Math.round(height * CAP)), above = [deep, Math.ceil(deep * 0.7), Math.ceil(deep * 0.4)].map((far) => far * row), solid = Uint8Array.from({ length: width * height }, (_, n) => px[n * 4 + 3]);
    const open = (i) => above.reduce((sum, far) => sum + (i < far ? 1 : 1 - solid[(i - far) / 4] / 255), 0) / above.length; // how much is free above it
    for (let i = 0; i < px.length; i += 4) {
        if (!px[i + 3]) continue;
        const [r, g, b] = withSnow([px[i] / 255, px[i + 1] / 255, px[i + 2] / 255], faces[i + 1] / 127.5 - 1, open(i), frost);
        px[i] = r * 255;
        px[i + 1] = g * 255;
        px[i + 2] = b * 255;
    }
    ctx.putImageData(all, 0, 0);
    const blob = await new Promise((done) => ctx.canvas.toBlob(done, 'image/webp', 0.9));
    return URL.createObjectURL(blob);
}
