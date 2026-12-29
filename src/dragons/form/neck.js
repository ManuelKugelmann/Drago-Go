// How far the head of a 3D form turns, by which way it stands and what it looks at. Pure. Radians, above 0: to its left.
import { SIDEWAYS } from '../painted/turned.js';

const HALF = Math.PI / 2;
const TO_CHILD = 1.05, ROUND = 1.05; // how far its head turns to the child, to a thing beside it
const BESIDE = 0.25; // it looks so little to its far side: its face would be lost
const FRONT = 0.5, BACK = 0.6, GLANCE = 0.6; // so much of the way to a thing when it is seen from the front, from behind, or only glanced at from the child
export const HOME = -0.5; // `aside` of its head while it looks at the child, standing sideways (motion.js)
const OVER_SHOULDER = 1.4; // so far round it looks from behind; its eyes go the rest of the way
const CORNER = 0.7; // so far beside the way of its head its eyes are in their corners

/** The short way from one angle to another. */
export const wayRound = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
/** Over which shoulder it sees who looks at it: 1 its left one, -1 its right one. side: which way it last looked, for one that is seen straight from behind */
export const shoulderOf = (heading, side = 1) => { const way = wayRound(heading, -HALF); return Math.PI - Math.abs(way) < 0.3 ? side : way < 0 ? 1 : -1; };

/** frame: { view, flip: 1 right .. -1 left, spins: while it goes round and round after its tail that same way round, ahead: 0..1 how far it looks at the child and not about, gaze, over: 0..1 how far it looks round over its shoulder, to: over which (shoulderOf) }, heading: where it stands (turned.js) */
export function lookOf({ view = 'side', flip = 1, spins = 0, ahead = 0, gaze: { head: [aside] }, over = 0, to = 1 }, heading) {
    const hand = flip < 0 ? -1 : 1;
    if (view === 'front') return -aside * FRONT * hand;
    if (view !== 'side') return aside * BACK * hand * (1 - over) + to * Math.min(OVER_SHOULDER, Math.abs(wayRound(heading, -HALF))) * over;
    const from = spins ? HALF : Math.abs(wayRound(-HALF, heading)), side = spins || (Math.cos(heading) < 0 ? -1 : 1);
    const most = TO_CHILD * Math.min(1, from / (HALF - SIDEWAYS)), least = BESIDE + Math.max(0, HALF - SIDEWAYS - from); // the less the farther its body is turned to the child, and away from it
    const child = Math.max(-least, most - GLANCE * Math.max(0, aside - HOME)), about = Math.max(-least, Math.min(TO_CHILD, -aside * ROUND)); // past the child, too, for what lies behind it
    return side * (about + (child - about) * Number(ahead));
}

/** Where its eyes go while it looks over its shoulder: to its right, -1..1. */
export const cornerOf = (to, heading) => -to * Math.min(1, Math.max(0, Math.abs(wayRound(heading, -HALF)) - OVER_SHOULDER) / CORNER);
