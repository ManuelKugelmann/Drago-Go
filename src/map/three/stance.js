// How a dragon on the map stands: which way it is turned and where its head goes. Pure.
import { SIDEWAYS } from '../../dragons/painted/turned.js';

/** Its head turns no farther than this from where its body points, radians. */
const NECK = 1.15;

/** From `now` a step towards `to`, never past it. */
export const closer = (now, to, step) => now + Math.sign(to - now) * Math.min(Math.abs(to - now), step);

/** heading: where it points, radians from the east, to the left; dx, dy: from it to a thing on the ground. -> how far it has to turn to its left to look there, the short way round, at most `most` */
export function glance(heading, dx, dy, most = NECK) {
    const turn = Math.atan2(dy, dx) - heading, short = Math.atan2(Math.sin(turn), Math.cos(turn));
    return Math.max(-most, Math.min(most, short));
}

/** side: 1 or -1, the picture of it looks to the right or to the left; right: [x, y], what is to the right on the screen. -> where it points, as it stands in that picture: a little turned to who looks at it */
export const asPictured = (side, [x, y]) => Math.atan2(y, x) + (side < 0 ? Math.PI + SIDEWAYS : -SIDEWAYS);

/** -> 1 or -1, the side its picture looks to, as it points there */
export const sideOf = (heading, [x, y]) => (Math.cos(heading) * x + Math.sin(heading) * y < 0 ? -1 : 1);
