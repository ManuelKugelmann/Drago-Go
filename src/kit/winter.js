// Winter: while snow lies outside, gardens and fields are white. Its light, and how snow lies on a picture, point by point. Pure; painting it: snow.js.
import { DUSK_THINGS, LIGHTS, NIGHTS } from '../data/light.js';

const DUSK = [0.88, 0.87, 0.94, 0.1]; // white takes on every colour: in more red, trees in snow look as if they were in blossom
const SNOW = [0.9, 0.94, 1], COVERS = 0.88, FACES = [0.3, 0.75]; // its colour; how thick it lies; from which slant on, and where wholly

export const isWinter = ({ white }) => white > 0.5;
export const SUMMERLY = ['leaf', 'petal', 'dust']; // kinds of data/ambient.js that do not fly over snow
/** time: 'day', 'dusk' or 'night'. -> as in data/light.js */
export const winterLight = (time) => (time === 'day' ? LIGHTS.day : { ...LIGHTS[time], ...(time === 'dusk' ? { ...DUSK_THINGS.snow, place: DUSK } : { place: NIGHTS.white }) });

const share = (from, to, value) => { const t = Math.max(0, Math.min(1, (value - from) / (to - from))); return t * t * (3 - 2 * t); };
const brightness = (points, i) => (0.3 * points[i] + 0.59 * points[i + 1] + 0.11 * points[i + 2]) / 255;

/** Lays snow on one point of a thing, in place. points: 0..255, four a point; i: its first; up: how much it faces up, -1..1; edge: how near it is under an upper edge, 0..1; frost: how much of its own colour is gone, 0..1. */
export function snowPoint(points, i, up, edge = 0, frost = 0) {
    if (up <= FACES[0] && !edge && !frost) return; // most of a wall: nothing changes
    const bright = brightness(points, i), lies = Math.max(share(FACES[0], FACES[1], up), edge) * COVERS;
    for (let c = 0; c < 3; c++) {
        const own = points[i + c] + (bright * SNOW[c] * 265 - points[i + c]) * frost;
        points[i + c] = own + (Math.min(255, SNOW[c] * (0.78 + 0.34 * bright) * 255) - own) * lies;
    }
}

const STRAW = [1.14, 0.98, 0.66]; // the colour of dry blades, times how bright they are
/** Dries one point of grass or reeds, in place: what is green is straw; brown cobs stay. much: how dry it is, 0..1 */
export function strawPoint(points, i, much = 1) {
    const green = share(-6, 14, points[i + 1] - points[i]) * much, bright = 30 + brightness(points, i) * 235;
    for (let c = 0; c < 3; c++) points[i + c] += (Math.min(255, STRAW[c] * bright) - points[i + c]) * green;
}
const FOOT = [0.86, 0.95]; // from there on, and wholly from there on, blades stand in snow, as shares of the height
/** How much snow lies there at the foot of blades, 0..1. x, y: shares of the picture; its edge goes up and down. */
export const footSnow = (x, y) => share(FOOT[0], FOOT[1], y + 0.03 * Math.sin(x * 19) + 0.018 * Math.sin(x * 47 + 1));

const BLOSSOM = 26; // so much redder than green, of 255, a point is before it can be a blossom
/** The same for a point of far hills and meadows: what is green there is white, in its own light and shade, and blossoms are pale; sky, clouds, wood and trunks stay. */
export function whitenPoint(points, i) {
    const [red, green, blue] = [points[i], points[i + 1], points[i + 2]];
    const leaf = green > blue ? share(0, 22, green - blue) * share(34, 8, red - green) : 0; // no green in sky and water
    const blossom = red - green > BLOSSOM ? share(BLOSSOM, 46, red - green) * share(20, 6, green - blue) : 0; // pink and red; wood is more yellow
    const much = Math.max(leaf * 0.92, blossom * 0.85);
    if (!much) return;
    const white = 0.5 + 0.62 * brightness(points, i);
    for (let c = 0; c < 3; c++) points[i + c] += (Math.min(255, SNOW[c] * white * 255) - points[i + c]) * much;
}

const SKY = { bright: [0.72, 0.8], yellow: [66, 50], ends: [0.6, 0.56] }; // a warm sky: so bright, by so much at most redder than blue, and no lower than there, as a share of the picture's height
/** The same under a warm, pale sky, which keeps its light and its sun. down: how far down in the picture the point is, 0..1. */
export function vistaPoint(points, i, down) {
    const own = [points[i], points[i + 1], points[i + 2]], sky = share(...SKY.bright, brightness(points, i)) * share(...SKY.yellow, own[0] - own[2]) * share(...SKY.ends, down);
    if (sky === 1) return;
    whitenPoint(points, i);
    for (let c = 0; c < 3; c++) points[i + c] += (own[c] - points[i + c]) * sky;
}

const LIT = [0.44, 0.58]; // how bright a stone is where snow begins to lie on it, and where it lies wholly: its top is bright, its sides are dark
/** The same for ground seen straight from above: grass is white, and snow lies on the tops of the stones; water stays. */
export function groundPoint(points, i) {
    const [red, green, blue] = [points[i], points[i + 1], points[i + 2]], stone = share(-24, -14, red - blue) * share(-9, -3, red - green) * share(26, 16, red - green);
    if (stone) snowPoint(points, i, -1, stone * share(LIT[0], LIT[1], brightness(points, i)));
    else whitenPoint(points, i);
}
const HOLLOW = [0.17, 0.37]; // so dark a point of a floor is where no snow lies, and how bright where it lies wholly
/** The same for a floor seen from above that is all under snow, moss, earth and slabs: only what is dark there looks out, their gaps and the sides of stones. */
export function floorPoint(points, i) { snowPoint(points, i, -1, share(HOLLOW[0], HOLLOW[1], brightness(points, i)), 0.2); }

const ROOF = 0.062; // so deep it lies on a roof, as a share of the picture's height
/** How much snow lies on a roof, 0..1, thinner and thicker along it. x: share of the picture's width; under: how far below the roof's upper edge, as a share of its height. */
export const roofSnow = (x, under) => { const deep = ROOF * (1 + 0.28 * Math.sin(x * 23) + 0.2 * Math.sin(x * 57 + 2)); return share(deep, deep * 0.72, under); };
