// Where the camera is on its way into a cavern's world, and where the dragon is that comes to meet it. Pure.
// The way has two pieces, `at`: 0 at the opening, the middle of the cavern in sight .. 1 in the cavern, all of it in sight .. 2 close up with one dragon.
import { facingOn } from '../../scene3d/facing.js';
import { TALL } from './spots.js';

const clamp = (t) => Math.min(1, Math.max(0, t));
const smooth = (t) => { const x = clamp(t); return x * x * (3 - 2 * x); };
const between = (a, b, t) => a.map((value, i) => value * (1 - t) + b[i] * t);

export const INSIDE = 1, CLOSE = 2;
export const WAY_SECONDS = 1.3; // for each piece
const SETS_OFF = 0.1; // the dragon gets up when the camera has come this share of its way to it
const SWAYS = { aside: 0.42, up: 0.3, down: 0.12, near: 3.6, close: 0.4 }; // world units: a small step of the camera; for every unit down it comes nearer, or the painted ground would end inside the window; before a dragon only this share of it all

/** flight: { outside (at the opening), inside, close }, each { eye, target, fov (degrees) }. sway: [aside, up], about -1..1 -> { eye, target, fov } */
export function cameraOn({ outside, inside, close }, at, sway = [0, 0]) {
    const [from, to, t] = at <= INSIDE ? [outside, inside, smooth(at)] : [inside, close, smooth(at - INSIDE)];
    const eye = between(from.eye, to.eye, t), target = between(from.target, to.target, t);
    const goes = clamp(at) * (1 - (1 - SWAYS.close) * clamp(at - INSIDE)), [aside, up] = sway.map((share) => share * goes), down = Math.max(0, -up) * SWAYS.down;
    eye[0] += aside * SWAYS.aside;
    eye[1] += Math.max(0, up) * SWAYS.up - down;
    eye[2] -= down * SWAYS.near;
    return { eye, target, fov: from.fov + (to.fov - from.fov) * t };
}

/** From how high the dragon is seen where it stands, radians: as in its picture in the cavern (level) while all of that is in sight, and from as high as the eye is once it has come. eye, feet: [x, y, z] */
export function lookedDown(eye, feet, at, level) {
    const real = Math.atan2(eye[1] - feet[1], Math.hypot(eye[0] - feet[0], eye[2] - feet[2]));
    return level + (real - level) * smooth(at - INSIDE);
}

const BEDSIDE = 1.5; // so much farther away than from a dragon that has come: one sees its bed as well
const ENLARGED = 2.3; // a bed far off is painted small: it is never seen more than so many times as large as the painter saw it
/**
 * The flight to a dragon that stays in its bed: the camera comes to it on the line on which the painter saw it, or the painting would be stretched around it, and
 * only so near that nothing beyond the painting's edge comes into sight. It lies as low in the window as one that has come to the front. home: { at, tall }
 */
export function toBed(flight, home) {
    const { eye, target, fov } = flight.close, line = flight.inside.eye.map((value, i) => value - home.at[i]), far = Math.hypot(...line), back = line.map((value) => value / far);
    const half = Math.tan((fov * Math.PI) / 360), away = Math.max(far / ENLARGED, Math.hypot(...eye.map((value, i) => value - flight.front[i])) * (home.tall / TALL) * BEDSIDE);
    const aside = Math.atan2(-back[0], back[2]), edge = Math.atan(flight.seen); // which way the painter turned to it, and where the painting ends
    const opens = Math.max((half * away) / far, Math.min(half, Math.tan(Math.max(0, edge - Math.abs(aside))) / flight.aspect)), near = Math.min(far, (half * away) / opens);
    const free = Math.max(0, edge - Math.atan(opens * flight.aspect)), turn = Math.min(free, Math.max(-free, aside));
    const down = (to) => Math.atan2(eye[1] - to[1], eye[2] - to[2]), low = Math.atan((Math.tan(down(flight.front) - down(target)) * opens) / half), look = Math.asin(back[1]) - low;
    const at = home.at.map((value, i) => value + back[i] * near), ahead = [Math.sin(turn) * Math.cos(look), -Math.sin(look), -Math.cos(turn) * Math.cos(look)];
    return { ...flight, close: { fov: (Math.atan(opens) * 360) / Math.PI, eye: at, target: at.map((value, i) => value + ahead[i] * near) } };
}

const LEAPS = 0.45, LEAP = 0.9; // over the rim of a nest: until so far on its way, and so high, world units

/**
 * home: where the dragon lives in the cavern ({ at, tall, nest }, room.js), front: where it stops before the child; bow: so far aside it goes round the others (bowOf in room.js).
 * -> { at: [x, y, z] of its feet, tall: its height there, walking, leaps: it is in the air, within: it is still behind the rim of its nest }: from one to the other on its feet, out of a nest in a leap
 */
export function dragonOn(home, front, at, bow = 0) {
    const way = clamp((at - INSIDE - SETS_OFF) / (1 - SETS_OFF)), walking = way > 0 && way < 1, along = smooth(way), leap = clamp(way / LEAPS);
    const spot = between(home.at, front, along);
    spot[0] += bow * Math.sin(along * Math.PI);
    spot[1] = home.at[1] * (1 - smooth(leap)) + (home.nest ? Math.sin(leap * Math.PI) * LEAP : 0);
    return { at: spot, tall: home.tall + (TALL - home.tall) * along, walking, leaps: Boolean(home.nest) && leap > 0 && leap < 1, within: Boolean(home.nest) && leap < 0.5 };
}

const AHEAD = 0.03, TOWARDS = 0.35; // of the way: between two spots so far apart it is seen where it goes; coming it is turned to the child at least so much
/** Where it goes on the ground just now: { x: to the right, z: towards the child }, or null while it stands. inward: it comes to the child. */
export function wayOn(home, front, at, inward, bow = 0) {
    if (!dragonOn(home, front, at).walking) return null;
    const [from, to] = [at - AHEAD, at + AHEAD].map((where) => dragonOn(home, front, where, bow).at), turn = inward ? 1 : -1, x = (to[0] - from[0]) * turn, z = (to[2] - from[2]) * turn;
    return { x, z: inward ? Math.max(z, Math.abs(x) * TOWARDS) : z };
}

/** Which way it looks. inward: the camera comes, and it comes to meet it; else it goes back to its place. At its home it looks as it lives there, before the child to the right. */
export function facingAt(home, front, at, inward) {
    if (!dragonOn(home, front, at).walking) return at < (INSIDE + CLOSE) / 2 && home.at[0] > 0 ? 'left' : 'right';
    if (!inward) return facingOn(front, home.at);
    const ahead = facingOn(home.at, front); // also from a nest that is nearer to the child than the front it does not turn its back on the child
    return ahead.startsWith('back') ? (front[0] > home.at[0] ? 'right' : 'left') : ahead;
}
