// Where everything at the station stands, in metres, seen by one eye: a platform on posts in the lake, clock and board on it, before it the rails with the train, nearest the water. Pure.
// x: to the right; y: up from the platform; z: away from the child, the clock stands at 0. The eye goes back so that the whole train comes into sight: what is near gets smaller then, the hills hardly.
export const EYE = 1.45;
/** What there is: the middle of its foot, its size. */
export const THINGS = {
    platform: { x: 0, y: -0.42, z: 0, wide: 30, high: 0.6 }, // the picture is 0.6 m high, its planks lie flat in the upper part
    clock: { x: -1.02, y: 0, z: 0, wide: 1.16, high: 2.3 },
    board: { x: 0.66, y: 0, z: 0, wide: 1.8, high: 2.2 },
    dragon: { x: -0.86, y: -0.06, z: -0.12, wide: 1.5, high: 1 },
    rails: { x: 0, y: -0.86, z: -0.8, wide: 40, high: 0.26 },
    train: { x: 3.7, y: -0.62, z: -0.8, wide: 9.2, high: 2 },
};
const NEAR = 5, FAR = 9.6, LOWER = 0.42; // metres from the eye to the clock: while the time is asked, and when the train is there; so many metres at the clock everything sinks in the picture then
const SIGNS = 48, WIDEST = 3.5, HIGHEST = 2.42, SPARE = 16; // px that hang at the upper edge; metres that are in sight at the clock; px between, where there is room

/** The first picture of the place. -> { across: whether what is asked stands beside it, middle: px, horizon: px, unit: px a metre at z = 0 when the eye is near } */
export function layoutOf(width, height) {
    const across = width > height * 1.1, room = { wide: across ? width * 0.52 : width, high: (across ? height * 0.8 : height * 0.47) - SIGNS };
    const unit = Math.min(room.wide / WIDEST, room.high / HIGHEST), foot = across ? height * 0.8 : SIGNS + Math.min(SPARE, room.high - unit * HIGHEST) + unit * HIGHEST;
    return { across, middle: room.wide / 2, horizon: foot - EYE * unit, unit };
}

/** Where the horizon is, px: the further back the eye goes, the lower it lies in the picture. */
export const lineAt = ({ horizon, unit }, back) => horizon + LOWER * unit * back;

/** The eye. back: 0 (near) .. 1 (the whole train is in sight); x: metres it has gone aside. at(thing) -> { x, y: px of the middle of its foot, scale: px a metre there } */
export function eyeAt(place, { back = 0, x = 0 } = {}) {
    const { middle, unit } = place;
    const away = NEAR + (FAR - NEAR) * back, line = lineAt(place, back);
    return (thing) => { const scale = (unit * NEAR) / (away + thing.z); return { x: middle + (thing.x - x) * scale, y: line + (EYE - thing.y) * scale, scale }; };
}

/** The painted hills behind: they fill the window above the water, and stay where they are. horizon: px in the painting. -> { x, y, width, height } */
export function hillsAt({ horizon }, width, { wide, high, horizon: line }) {
    const by = Math.max(0.46, (width * 1.06) / wide, horizon / line);
    return { x: (width - wide * by) / 2, y: horizon - line * by, width: wide * by, height: high * by };
}

/** Who gets in hops to the door of the train. t: 0..1 -> the place of the dragon */
export const DOOR = { x: 1.55, y: -0.12, z: -1 };
export function boarding(from, t) {
    const way = (key) => from[key] + (DOOR[key] - from[key]) * t;
    return { ...from, x: way('x'), z: t > 0 ? DOOR.z : from.z, y: way('y') + Math.abs(Math.sin(t * Math.PI * 2)) * 0.45 };
}

/** How the train comes and goes: metres to the right of where it stops, so many seconds after it was sent. */
export const COMES = 2.6, GOES = 2.4;
export const coming = (seconds) => { const left = 1 - Math.min(1, seconds / COMES); return 16 * left ** 2.4; };
export const going = (seconds) => -22 * Math.min(1, seconds / GOES) ** 2.2;
