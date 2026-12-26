// The garden while snow lies: its winter paintings (scripts/snow-garden.py), other plants in front, and snow on everything that stands there
// (kit/snow.js), be it wild or built by the child.
import { snowOn } from '../kit/snow.js';

/** The name of a painted layer of the garden while snow lies. */
export const winterArt = (art) => art.replace('garden/', 'garden/snow/');
/** What has withered then. */
export const WITHERED = ['flowers', 'flowers-blue', 'flowers-poppy', 'clover'];
/** Steps whose things grow. Flowers and roses keep their colours: the child chose them. */
export const GROWN = ['tree', 'reeds', 'bush', 'berrybush'];

const snowy = new Map(); // address -> promise of the address of the same picture with snow on it
/** image: loaded; grows: it is a plant. -> a promise of the address of that picture with snow on it; without a canvas its own */
export function snowed(image, grows = false) {
    const { src } = image;
    if (!snowy.has(src)) snowy.set(src, addressOf(image, grows).catch((error) => { console.warn(error); return src; }));
    return snowy.get(src);
}
async function addressOf(image, grows) {
    const canvas = snowOn(image, grows), packed = await new Promise((done) => { canvas.toBlob(done, 'image/webp', 0.9); });
    return URL.createObjectURL(packed);
}
