// Which way a dragon looks (options.facing in dragons/canvas.js) while it goes from one spot to another. Pure.
const STEP = 0.2; // world units; on a shorter way it keeps looking as before
const STRAIGHT = 0.35; // so little to the side for its way ahead: it goes straight to the back or to the front
const AWAY = 0.5; // so far to the back for its way to the side: it goes away and aside

/** from, to: [x, y, z], the viewer is at large z. -> 'right', 'left', 'front', 'back', 'backRight' or 'backLeft' */
export function facingOn(from, to, before = 'right') {
    const x = to[0] - from[0], z = to[2] - from[2], side = x > 0 ? 'right' : 'left';
    if (Math.hypot(x, z) < STEP) return before;
    if (Math.abs(x) < STRAIGHT * Math.abs(z)) return z > 0 ? 'front' : 'back';
    return -z > AWAY * Math.abs(x) ? (x > 0 ? 'backRight' : 'backLeft') : side; // the picture for the sides looks a little to the front anyway
}

/** Which way its snout points for each way it can be shown, in degrees round the upright axis: towards the child is a quarter turn. */
export const TURNED = { right: 0, front: 90, left: 180, back: -90, backLeft: -135, backRight: -45 }; // the whole pictures first: of two that are as near, the first is taken
const DIRECT = 90; // a turn of up to so many degrees is shown as it is; a wider one goes through the picture in between
const round = (degrees) => ((((degrees + 180) % 360) + 360) % 360) - 180; // -180 .. 180
/** The two are one picture, seen from the left and from the right: shown one after the other, the dragon would turn flat like a card. */
export const mirrored = (from, to) => from !== to && round(180 - TURNED[from] - TURNED[to]) === 0;
/** How far it turns from one to the other, in degrees, the shorter way round. */
export const turnBetween = (from, to) => Math.abs(round(TURNED[to] - TURNED[from]));

/**
 * The ways it looks on its turn from one to another, the two themselves left out: who turns round, or would only become its own
 * mirror image, shows its face or its back in between. A half turn goes past the child (its face), `away`: past its back,
 * because it is walking off; from front to back it goes by the side it looked to `before`.
 */
export function turnThrough(from, to, { away = false, before = 'right' } = {}) {
    if (!(from in TURNED) || !(to in TURNED)) return [];
    let turn = round(TURNED[to] - TURNED[from]);
    if (Math.abs(turn) <= DIRECT && !mirrored(from, to)) return [];
    if (Math.abs(turn) === 180) { // both ways round are as long
        const sideways = from === 'right' || from === 'left', past = sideways ? (away ? 'back' : 'front') : before === 'left' ? 'left' : 'right';
        turn = Math.sign(round(TURNED[past] - TURNED[from])) * 180;
    }
    const middle = round(TURNED[from] + turn / 2), off = (facing) => round(TURNED[facing] - TURNED[from]);
    const between = Object.keys(TURNED).filter((facing) => facing !== from && facing !== to && Math.abs(off(facing)) < Math.abs(turn) && Math.sign(off(facing)) === Math.sign(turn));
    return between.sort((a, b) => Math.abs(round(TURNED[a] - middle)) - Math.abs(round(TURNED[b] - middle))).slice(0, 1);
}

const HEADS = 18; // so many ways to go in half a turn are told apart
/** Which of these ways it goes, for a scene that tells its dragon the way (options.way in dragons/canvas.js) only when it has changed. way: { x, z } or null. */
export const headingOf = (way) => (way ? Math.round((Math.atan2(way.z, way.x) / Math.PI) * HEADS) : null);
