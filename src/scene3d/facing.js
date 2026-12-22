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
