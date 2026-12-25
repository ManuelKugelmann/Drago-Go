// The wings: a beat lifts, a finger that is held is flown to (without a place for it, as with a key: gliding), and all of it costs strength. There is one measure of it (0..1) for the whole ride;
// it comes back while the dragon slides on its belly, faster downhill, and a right number gives some. Without strength the
// dragon neither beats nor glides, it sinks gently. Jumping off the ground is done with the legs and is always free. Pure.
export const WINGS = {
    beat: 0.2, lift: 250, most: 380, high: 180, // a beat: what it costs, px/s it lifts, the fastest rise, px over the ground above which it lifts no more: the ground stays in the picture
    glide: 0.18, sink: 36, ease: 3.5, speed: 210, nose: 0.15, after: 0.1, rising: -60, // a glide: what a second costs, how it sinks and flies
    rest: 0.18, downhill: 0.7, right: 0.12, // on the belly: strength a second, more by the slope; and what a right number gives
    tired: 230, // px/s: the fastest a dragon without strength sinks
    fall: 0.6, // of the pull of the ground reaches a dragon on its way down: its wings are half open, a flight is long
    stroke: 0.3, // s: how long one beat is seen
};

// Flying toward the finger: the dragon turns its way there and never back; a dive gains speed, a climb spends speed and strength.
export const FLY = {
    turn: 2.8, up: -0.8, down: 0.75, // radians a second its way can turn, and how steeply it may climb and dive
    ahead: 70, chest: 20, // the finger counts as at least so far ahead; and the dragon's middle lies so high over the point under its belly
    clear: 30, rested: 0.35, // on the ground a finger so far over its middle makes it take off, by itself only with so much strength
    level: 0.1, climb: 0.55, // strength a second in level flight, and so much more straight up
    dive: 520, spend: 300, fast: 1.3, // units/s² a dive gains and a climb loses; and how many times the fastest slide a dive may reach
    flap: 0.36, // s between two beats of the wings while it climbs
    over: 70, // units under the highest it may fly within which the climb is taken from it, and over it within which it turns down the hill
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

/** May it fly toward the finger in this moment? */
export function canSteer(p, hold) {
    return hold && !p.tumble && p.strength > 0 && p.airTime > WINGS.after;
}

/**
 * One moment of flying toward the finger. aim: { x, y } in the world. above: units over the ground, which falls at the angle `fall`.
 * slowest: it flies at least so fast; fastest: of the slide.
 * It is not a fall: nothing pulls it down while its wings carry it.
 */
export function steer(p, aim, dt, above, fall, slowest, fastest) {
    // The ground stays in the picture: near the highest it may fly the climb is taken from it, above that it follows the hill down.
    const over = (above - WINGS.high) / FLY.over;
    const most = over > 0 ? Math.max(0, fall) * Math.min(1, over) : FLY.up * Math.min(1, -over);
    const want = Math.max(most, Math.min(FLY.down, Math.atan2(aim.y - (p.y - FLY.chest), Math.max(FLY.ahead, aim.x - p.x))));
    const now = Math.atan2(p.vy, Math.max(p.vx, 1)), way = now + Math.max(-FLY.turn * dt, Math.min(FLY.turn * dt, want - now));
    const climb = Math.max(0, -Math.sin(way)), dive = Math.max(0, Math.sin(way));
    const speed = Math.max(slowest, Math.min(fastest * FLY.fast, Math.hypot(p.vx, p.vy) + (FLY.dive * dive - FLY.spend * climb) * dt));
    p.strength = Math.max(0, p.strength - (FLY.level + FLY.climb * climb) * dt);
    p.vx = speed * Math.cos(way);
    p.vy = speed * Math.sin(way);
    p.rot += nearest(way * 0.85 - p.rot) * Math.min(1, 7 * dt);
    if (climb > 0.12 && p.beat > FLY.flap) p.beat = 0; // it beats its wings to climb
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
