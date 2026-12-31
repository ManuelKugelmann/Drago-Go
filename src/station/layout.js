// Where everything at the station stands, in metres, seen by one eye: a platform in a cavern, clock and board on it, before it the one beam the train runs on, nearest the child the floor with its path. Pure.
// x: to the right; y: up from the platform; z: away from the child, the clock stands at 0. The eye goes back so that the whole train comes into sight: what is near gets smaller then, the hills hardly.
export const EYE = 1.45;
/** What there is: the middle of its foot, its size. */
export const THINGS = {
    platform: { x: 0, y: -0.42, z: 0, wide: 30, high: 0.6 }, // the picture is 0.6 m high, its planks lie flat in the upper part
    under: { x: 0, y: -0.82, z: 0, wide: 30, high: 0.6 }, // the dark under it as it runs out into the floor, and what grows there
    clock: { x: -1.02, y: 0, z: 0, wide: 1.16, high: 2.3 },
    board: { x: 0.66, y: 0, z: 0, wide: 1.8, high: 2.2 },
    dragon: { x: -0.8, y: -0.1, z: -0.2, wide: 2.02, high: 1.35 },
    beam: { x: 0, y: -1.82, z: -0.8, wide: 40, high: 1.2 }, // with the posts under it
    train: { y: -0.63, z: -0.8 }, // on the beam; how large it is says data/station.js
};
/** What waits on the platform, at both sides of clock and board: whoever looks along it finds it. art: things/supply-*, shape: wide / high */
export const FREIGHT = [
    { art: 'hay', x: -4.15, z: 0.12, wide: 0.95, shape: 236 / 156 }, { art: 'flour', x: -3.42, z: 0.06, wide: 0.5, shape: 180 / 204 }, { art: 'apples', x: -2.85, z: -0.06, wide: 0.6, shape: 220 / 176 },
    { art: 'water', x: 2.95, z: 0.06, wide: 0.56, shape: 196 / 216 }, { art: 'planks', x: 3.75, z: 0.1, wide: 1, shape: 256 / 112 }, { art: 'pumpkin', x: 4.55, z: -0.04, wide: 0.5, shape: 230 / 196 },
];
export const SIDES = 3.4; // metres the eye is drawn to either side by hand
/** The eye after a finger has moved the place by so many px. */
export const handed = (x, px, { unit }) => Math.max(-SIDES, Math.min(SIDES, x - px / unit));

const NOSE = -2.25; // where the engine stops, metres
const NEAR = 5, FAR = 7.7, LOWER = 0.42; // metres from the eye to the clock: while the time is asked, and when the train is there: the whole engine is in sight then; so many metres at the clock everything sinks in the picture then
const SIGNS = 48, WIDEST = 3.5, HIGHEST = 2.42, SPARE = 16; // px that hang at the upper edge; metres that are in sight at the clock; px between, where there is room

/** The first picture of the place. -> { across: whether what is asked stands beside it, middle: px, horizon: px, unit: px a metre at z = 0 when the eye is near } */
export function layoutOf(width, height) {
    const across = width > height * 1.1, room = { wide: across ? width * 0.52 : width, high: (across ? height * 0.8 : height * 0.47) - SIGNS };
    const unit = Math.min(room.wide / WIDEST, room.high / HIGHEST), foot = across ? height * 0.8 : SIGNS + Math.min(SPARE, room.high - unit * HIGHEST) + unit * HIGHEST;
    return { across, middle: room.wide / 2, horizon: foot - EYE * unit, unit };
}

/** Where the horizon is, px: the further back the eye goes, the lower it lies in the picture. */
export const lineAt = ({ horizon, unit }, back) => horizon + LOWER * unit * back;

/** The engine where it stands. comes: of data/station.js TRAINS */
export const engineOf = ({ wide, high }) => ({ ...THINGS.train, x: NOSE + wide / 2, wide, high });
/** The wagons behind it, metres to the right of the engine's left end. -> [{ x, wide, high }] */
export function wagonsOf({ wide, wagon }, many) {
    return Array.from({ length: many }, (_, i) => ({ x: wide - wagon.under + i * (wagon.wide - wagon.close), wide: wagon.wide, high: wagon.high }));
}
/** How far the eye goes along the train and back again, metres, so many seconds after it stopped; there is nothing to see where all is in sight already. end: of the train, metres; sight: how far the eye sees to the right of its middle */
export const ALONG = 1.3, STAYS = 0.7;
export const farOf = (end, sight) => Math.max(0, end - sight);
export function along(seconds, far) {
    const soft = (t) => { const at = Math.min(1, Math.max(0, t)); return at * at * (3 - 2 * at); }, goes = 1 + far / 4;
    return far * (soft(seconds / (ALONG * goes)) - soft((seconds - (ALONG + STAYS) * goes) / (ALONG * goes)));
}
export const alongTakes = (far) => (far ? (2 * ALONG + STAYS) * (1 + far / 4) : STAYS * 2);

/** The eye. back: 0 (near) .. 1 (the whole train is in sight); x: metres it has gone aside. at(thing) -> { x, y: px of the middle of its foot, scale: px a metre there, above: from how high its foot is seen, radians } */
export function eyeAt(place, { back = 0, x = 0 } = {}) {
    const { middle, unit } = place;
    const away = NEAR + (FAR - NEAR) * back, line = lineAt(place, back);
    return (thing) => { const scale = (unit * NEAR) / (away + thing.z); return { x: middle + (thing.x - x) * scale, y: line + (EYE - thing.y) * scale, scale, above: Math.atan2(EYE - thing.y, away + thing.z) }; };
}

const FLOOR = 2240 / 1344; // so far down the painted floor goes, in heights of the painting (station.css, .station-near)
/** The painted hills behind: they and their floor fill the window, and stay where they are, also when everything sinks (LOWER). horizon: px in the painting. -> { x, y, width, height } */
export function hillsAt({ horizon, unit }, width, tall, { wide, high, horizon: line }) {
    const by = Math.max(0.46, (width * 1.06) / wide, (horizon + LOWER * unit) / line, (tall - horizon) / (high * FLOOR - line));
    return { x: (width - wide * by) / 2, y: horizon - line * by, width: wide * by, height: high * by };
}

/** Who gets in hops onto its seat in the open. seat: of the train, train: where that stands; t: 0..1 -> the place of the dragon */
export function boarding(from, { seat, train }, t) {
    const to = { x: train.x + seat.x, y: train.y + seat.y, z: train.z - 0.01 }, way = (key) => from[key] + (to[key] - from[key]) * t;
    return { ...from, x: way('x'), z: t > 0 ? to.z : from.z, y: way('y') + Math.abs(Math.sin(t * Math.PI * 2)) * 0.45 };
}

/** How the train comes and goes: metres to the right of where it stops, so many seconds after it was sent. */
export const COMES = 2.6, GOES = 2.4;
export const coming = (seconds) => { const left = 1 - Math.min(1, seconds / COMES); return 16 * left ** 2.4; };
export const going = (seconds) => -22 * Math.min(1, seconds / GOES) ** 2.2;
