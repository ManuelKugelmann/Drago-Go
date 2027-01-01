// How far a dragon seen from the side is turned to who looks at it, and which way it looks when it walks into the depth of its scene.
// Only a 3D form can stand at every angle; a painted one is seen from the side then. Angles in radians, `turned`: beyond what every side view has. Pure.

/** Even from the side it is turned so much to who looks at it; going away aside it is seen from half behind. */
export const SIDEWAYS = 0.32, AWAY = 0.85;
/** Facing frontRight and frontLeft, view 'halfFront'; and for a hello or for joy: its whole face, but not quite straight. */
export const HALF_FRONT = 0.55, TO_FACE = 0.98;
/** How it stands by itself when it is there for the child: one of these, after a while another one. */
export const STANDS = [0.3, 0.42, 0.55, 0.7, 0.86];
export const STANDS_FOR = [9, 14]; // seconds at least, and up to so many more

const HALF = Math.PI / 2;
const LEVEL = 0.3, STEEP = 1.25; // going away it is seen from the side up to the first angle, and straight from behind from the second one on; towards the child from the front, then

/** way: { x: to the right, z: towards the child }, of any length: where it goes on the ground -> [view, side it looks to: 1 right, -1 left, turned] as FACINGS in motion.js; null for no way */
export function wayTo({ x, z }) {
    if (!x && !z) return null;
    const side = x < 0 ? -1 : 1, steep = Math.atan2(Math.abs(z), Math.abs(x));
    if (z > 0) return steep > STEEP ? ['front', side, 0] : ['side', side, Math.max(0, steep - SIDEWAYS)];
    if (steep <= LEVEL) return ['side', side, -steep - SIDEWAYS];
    return steep > STEEP ? ['back', side, 0] : ['halfBack', side, steep - AWAY];
}

/** Where its place moves it, as its heading is counted, whatever it is turned to. way: as of wayTo(), or none; side: 1 right, -1 left */
export const goesTo = (way, view, side) => (way?.x || way?.z ? -Math.atan2(way.z, way.x) : view === 'back' || view === 'halfBack' ? HALF : view === 'front' ? -HALF : side < 0 ? Math.PI : 0);

/**
 * Where it stands for the child: how far turned it wants to be.
 * greets: it waves or is glad; speaks: it talks; thing: { x } what it looks at, -1 behind it .. 1 before it; free: nobody said which way it is to look, or it looks at the child; own: one of STANDS
 */
export function turnedFor({ greets, speaks, thing, free, own }) {
    if (thing && free && thing.x < 0) return HALF_FRONT + (TO_FACE - HALF_FRONT) * Math.min(1, -2 * thing.x); // for what lies behind it turns its front that way, its head goes on
    if (thing) return free ? HALF_FRONT * Math.max(0, 1 - 2 * thing.x) : 0; // what lies far before it is looked at from the side
    if (!free) return 0;
    return greets ? TO_FACE : speaks ? Math.max(own, HALF_FRONT) : own;
}

/** Where it stands: 0 to the right, -HALF at who looks at it, HALF away from them. side: 1 right .. -1 left */
export function headingFor(view, side, turned = 0) {
    if (view === 'halfBack') return HALF - side * (HALF - AWAY - turned);
    if (view === 'back') return HALF;
    if (view === 'front') return -HALF + 0.12 * side;
    return -HALF + side * (HALF - SIDEWAYS - turned);
}
