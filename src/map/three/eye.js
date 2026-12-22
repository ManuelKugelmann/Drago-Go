// Where the eye of the 3D map is and what a finger points at. Pure. World: x east, y north, z up, in metres;
// bearing in degrees, 0 = looking north, 90 = looking east; pitch in degrees, 0 = straight down.
const rad = (degrees) => (degrees * Math.PI) / 180;

/** view: { x, y (what it looks at, on the ground), distance, pitch, bearing } -> { at: [x, y, z], up: [x, y, z], right: [x, y] } */
export function eyeOf({ x, y, distance, pitch, bearing }) {
    const p = rad(pitch), b = rad(bearing), flat = Math.sin(p) * distance;
    return {
        at: [x - Math.sin(b) * flat, y - Math.cos(b) * flat, Math.cos(p) * distance],
        up: [Math.sin(b) * Math.cos(p), Math.cos(b) * Math.cos(p), Math.sin(p)],
        right: [Math.cos(b), -Math.sin(b)]
    };
}

/**
 * The point on the ground under a point of the screen. sx, sy: -1..1 from left to right and from bottom to top.
 * angle: how wide the eye sees upright, in degrees; aspect: width / height. -> [x, y], or null for the sky.
 */
export function groundAt(view, sx, sy, angle, aspect) {
    const { at, up, right } = eyeOf(view), half = Math.tan(rad(angle) / 2);
    const ahead = [view.x - at[0], view.y - at[1], -at[2]].map((n) => n / view.distance);
    const to = [0, 1, 2].map((i) => ahead[i] + (right[i] ?? 0) * sx * half * aspect + up[i] * sy * half);
    if (to[2] >= -0.02) return null;
    const far = -at[2] / to[2];
    return [at[0] + to[0] * far, at[1] + to[1] * far];
}

/** How many CSS pixels a metre is at this distance from the eye. */
export const pixelsPerMetre = (distance, angle, screenHeight) => screenHeight / 2 / Math.tan(rad(angle) / 2) / distance;

/** Between two angles by the short way round; share 0..1. */
export function turnTowards(from, to, share) {
    const way = ((((to - from) % 360) + 540) % 360) - 180;
    return from + way * share;
}

/** Which way a thing lies from the view: degrees, negative = to the left. Pure. */
export function sideways(view, x, y) {
    const bearing = (Math.atan2(x - view.x, y - view.y) * 180) / Math.PI;
    return ((((bearing - view.bearing) % 360) + 540) % 360) - 180;
}

/** The nearest dragon out of sight on either side. dragons: [{ x, y, seen }]. -> { left, right }, each a dragon or null. Pure. */
export function outOfSight(view, dragons) {
    const nearest = { left: null, right: null };
    const away = { left: Infinity, right: Infinity };
    for (const dragon of dragons) {
        if (dragon.seen) continue;
        const side = sideways(view, dragon.x, dragon.y) < 0 ? 'left' : 'right', distance = Math.hypot(dragon.x - view.x, dragon.y - view.y);
        if (distance < away[side]) { away[side] = distance; nearest[side] = dragon; }
    }
    return nearest;
}
