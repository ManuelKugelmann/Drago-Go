// The garden while snow lies: its winter paintings (scripts/snow-garden.py), other plants in front, and snow on everything that stands there
// (kit/snow.js), be it wild or built by the child.
import { snowOn } from '../kit/snow.js';
import { snowyAddress } from '../kit/snowy.js';

/** The name of a painted layer of the garden while snow lies. */
export const winterArt = (art) => art.replace('garden/', 'garden/snow/');
/** What has withered then. */
export const WITHERED = ['flowers', 'flowers-blue', 'flowers-poppy', 'clover'];
/** Steps whose things grow. Flowers and roses keep their colours: the child chose them. */
export const GROWN = ['tree', 'reeds', 'bush', 'berrybush'];

/** image: loaded; grows: it is a plant. -> a promise of the address of that picture with snow on it; without a canvas its own */
export const snowed = (image, grows = false) => snowyAddress(image.src, () => snowOn(image, grows));
