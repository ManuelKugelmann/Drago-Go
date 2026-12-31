// How a dragon's steps follow the way it is moved over the ground: a paw that stands stays where it is, however fast the place moves it. Pure.
import { fartherAt, runFor } from '../form/gait.js';

const STILL = 0.12; // seconds without a word from its place: it stands
const FEELS = 0.12, CHANGES = 4; // seconds in which it notices how fast it is; how much of a run comes or goes in a second
const JUMPS = 12; // heights a second: nobody runs so fast, it was put there
const AIRBORNE = 0.09; // seconds in which it stretches out for a leap, and comes down on its feet again

/** All lengths in heights of a grown dragon as the place shows it. */
export const createGoing = () => ({ far: 0, since: Infinity, way: null, speed: 0, run: 0, leaps: false, air: 0, aloft: 0 }); // aloft: seconds since it left the ground
/** The place has moved it so much farther. leaps: over something, through the air */
export function goOn(going, far, leaps = false) { going.far += far; going.since = 0; going.leaps = leaps; }
/** The place moves it so far within so many seconds and says no more. wait: seconds until it does so; soft: it sets out and stops gently, as cubic-bezier(0.333, 0, 0.667, 1) does; no seconds: it stays where it is. */
export function setOff(going, far, seconds, { wait = 0, soft = false } = {}) { going.way = seconds > 0 ? { far, seconds, soft, since: -wait } : null; }
const partOf = ({ since, seconds, soft }) => { const t = Math.max(0, Math.min(1, since / seconds)); return soft ? t * t * (3 - 2 * t) : t; };
export const goes = (going) => going.since < STILL || going.way?.since > 0;

/** So many seconds later. stride: how far one round of its steps takes it when it walks. -> rounds of its steps in that time */
export function stepGoing(going, dt, stride) {
    if (going.way) {
        const { way } = going, before = partOf(way);
        way.since += dt;
        if (way.since > 0) goOn(going, way.far * (partOf(way) - before));
        if (way.since >= way.seconds) going.way = null;
    } else going.since += dt;
    if (going.far > JUMPS * dt) Object.assign(going, { far: 0, since: Infinity });
    const { far } = going, there = goes(going) && going.leaps ? 1 : 0;
    going.far = 0;
    going.air += Math.max(-dt / AIRBORNE, Math.min(dt / AIRBORNE, there - going.air));
    going.aloft = going.air ? going.aloft + dt : 0;
    if (!goes(going)) { Object.assign(going, { speed: 0, run: 0 }); return 0; }
    if (dt > 0) going.speed = going.speed ? going.speed + (far / dt - going.speed) * Math.min(1, dt / FEELS) : far / dt;
    const wants = runFor(going.speed / stride);
    going.run += Math.max(-CHANGES * dt, Math.min(CHANGES * dt, wants - going.run));
    return going.leaps ? 0 : far / (stride * fartherAt(going.run)); // in the air its legs hang still
}
