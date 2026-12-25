// How a dragon on the map stands: which way it is turned and where its head goes. Pure.

/** Its head turns no farther than this from where its body points, radians. */
const NECK = 1.15;

/** From `now` a step towards `to`, never past it. */
export const closer = (now, to, step) => now + Math.sign(to - now) * Math.min(Math.abs(to - now), step);

/** heading: where it points, radians from the east, to the left; dx, dy: from it to a thing on the ground. -> how far it has to turn to its left to look there, the short way round, at most `most` */
export function glance(heading, dx, dy, most = NECK) {
    const turn = Math.atan2(dy, dx) - heading, short = Math.atan2(Math.sin(turn), Math.cos(turn));
    return Math.max(-most, Math.min(most, short));
}
