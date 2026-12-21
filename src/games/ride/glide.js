// Gliding: while the finger stays down in the air the dragon spreads its wings and sinks slowly.
// Every jump has a fixed stretch of gliding; it is full again on the ground. Pure.
export const GLIDE = { seconds: 2.2, sink: 45, ease: 3.5, speed: 210, nose: 0.15, after: 0.1, rising: -60 };

const TAU = Math.PI * 2;
// the short way round to an angle: after a flip the dragon is a whole turn away from where it looks
const nearest = (a) => a - TAU * Math.round(a / TAU);

/** May the dragon glide in this moment? */
export function canGlide(p, hold) {
    return hold && !p.tumble && p.flipLeft <= 0 && p.glide > 0 && p.airTime > GLIDE.after && p.vy > GLIDE.rising;
}

/** One moment of gliding: the fall eases to a slow sink, the ride keeps moving, the nose lifts a little. */
export function glide(p, dt, pace) {
    p.glide -= dt;
    p.vy += (GLIDE.sink - p.vy) * Math.min(1, GLIDE.ease * dt);
    p.vx = Math.max(GLIDE.speed * pace, p.vx);
    p.rot += nearest(GLIDE.nose - p.rot) * Math.min(1, 6 * dt);
}
