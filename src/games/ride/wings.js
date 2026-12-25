// The wings: a beat lifts, holding glides, and both cost strength. There is one measure of it (0..1) for the whole ride;
// it comes back while the dragon slides on its belly, faster downhill, and a right number gives some. Without strength the
// dragon neither beats nor glides, it sinks gently. Jumping off the ground is done with the legs and is always free. Pure.
export const WINGS = {
    beat: 0.2, lift: 250, most: 380, high: 150, // a beat: what it costs, px/s it lifts, the fastest rise, px over the ground above which it lifts no more: the ground stays in the picture
    glide: 0.18, sink: 36, ease: 3.5, speed: 210, nose: 0.15, after: 0.1, rising: -60, // a glide: what a second costs, how it sinks and flies
    rest: 0.18, downhill: 0.7, right: 0.12, // on the belly: strength a second, more by the slope; and what a right number gives
    tired: 230, // px/s: the fastest a dragon without strength sinks
    fall: 0.6, // of the pull of the ground reaches a dragon on its way down: its wings are half open, a flight is long
    stroke: 0.3, // s: how long one beat is seen
};

const TAU = Math.PI * 2;
const nearest = (a) => a - TAU * Math.round(a / TAU); // the short way round to an angle

/** May the dragon glide in this moment? */
export function canGlide(p, hold) {
    return hold && !p.tumble && p.strength > 0 && p.airTime > WINGS.after && p.vy > WINGS.rising;
}

/** One moment of gliding: the fall eases to a slow sink, the ride keeps moving, the nose lifts a little. */
export function glide(p, dt, pace) {
    p.strength = Math.max(0, p.strength - WINGS.glide * dt);
    p.vy += (WINGS.sink - p.vy) * Math.min(1, WINGS.ease * dt);
    p.vx = Math.max(WINGS.speed * pace, p.vx);
    p.rot += nearest(WINGS.nose - p.rot) * Math.min(1, 6 * dt);
}

/** One beat of the wings, as strong as the strength that is left. above: px over the ground. -> whether the dragon beat */
export function beat(p, above) {
    if (p.tumble || p.strength <= 0 || above > WINGS.high) return false;
    const share = Math.min(1, p.strength / WINGS.beat);
    p.strength = Math.max(0, p.strength - WINGS.beat);
    p.vy = Math.max(-WINGS.most, Math.min(p.vy, 60) - WINGS.lift * share);
    p.beat = 0;
    return true;
}

/** Sliding on the belly rests the wings; downhill (slope as an angle, down is positive) faster. */
export function rest(p, dt, angle) {
    p.strength = Math.min(1, p.strength + (WINGS.rest + WINGS.downhill * Math.max(0, Math.sin(angle))) * dt);
}

/** A right number gives some strength back. */
export function cheer(p) {
    p.strength = Math.min(1, p.strength + WINGS.right);
}
