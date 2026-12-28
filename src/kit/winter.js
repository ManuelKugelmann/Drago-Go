// Winter: while snow lies outside, gardens and fields are white. Its light, and how snow lies on a picture, point by point. Pure; painting it: snow.js.
import { DUSK_THINGS, LIGHTS, NIGHTS } from '../data/light.js';

const DUSK = [0.88, 0.87, 0.94, 0.1]; // white takes on every colour: in more red, trees in snow look as if they were in blossom
const SNOW = [0.9, 0.94, 1], COVERS = 0.88, FACES = [0.3, 0.75]; // its colour; how thick it lies; from which slant on, and where wholly

export const isWinter = ({ white }) => white > 0.5;
/** time: 'day', 'dusk' or 'night'. -> as in data/light.js */
export const winterLight = (time) => (time === 'day' ? LIGHTS.day : { ...LIGHTS[time], ...(time === 'dusk' ? { ...DUSK_THINGS.snow, place: DUSK } : { place: NIGHTS.white }) });

const share = (from, to, value) => { const t = Math.max(0, Math.min(1, (value - from) / (to - from))); return t * t * (3 - 2 * t); };
const brightness = (points, i) => (0.3 * points[i] + 0.59 * points[i + 1] + 0.11 * points[i + 2]) / 255;

/** Lays snow on one point of a thing, in place. points: 0..255, four a point; i: its first; up: how much it faces up, -1..1; edge: how near it is under an upper edge, 0..1; frost: how much of its own colour is gone, 0..1. */
export function snowPoint(points, i, up, edge = 0, frost = 0) {
    const bright = brightness(points, i), lies = Math.max(share(FACES[0], FACES[1], up), edge) * COVERS;
    for (let c = 0; c < 3; c++) {
        const own = points[i + c] + (bright * SNOW[c] * 265 - points[i + c]) * frost;
        points[i + c] = own + (Math.min(255, SNOW[c] * (0.78 + 0.34 * bright) * 255) - own) * lies;
    }
}

const STRAW = [1.14, 0.98, 0.66]; // the colour of dry blades, times how bright they are
/** Dries one point of grass or reeds, in place: what is green is straw; brown cobs stay. */
export function strawPoint(points, i) {
    const green = share(-6, 14, points[i + 1] - points[i]), bright = 30 + brightness(points, i) * 235;
    for (let c = 0; c < 3; c++) points[i + c] += (Math.min(255, STRAW[c] * bright) - points[i + c]) * green;
}
const FOOT = [0.86, 0.95]; // from there on, and wholly from there on, blades stand in snow, as shares of the height
/** How much snow lies there at the foot of blades, 0..1. x, y: shares of the picture; its edge goes up and down. */
export const footSnow = (x, y) => share(FOOT[0], FOOT[1], y + 0.03 * Math.sin(x * 19) + 0.018 * Math.sin(x * 47 + 1));

/** The same for a point of far hills and meadows: what is green there is white, in its own light and shade; sky, clouds and trunks stay. */
export function whitenPoint(points, i) {
    const green = share(0, 22, points[i + 1] - points[i + 2]) * share(34, 8, points[i] - points[i + 1]), white = 0.5 + 0.62 * brightness(points, i);
    for (let c = 0; c < 3; c++) points[i + c] += (Math.min(255, SNOW[c] * white * 255) - points[i + c]) * green * 0.92;
}
