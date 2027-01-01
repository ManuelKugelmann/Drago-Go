// Where a dragon walks in a room when the child taps its floor, as in a game to point and click in. Pure.
import { gapBetween } from '../../space/gap.js';
import { lying, upright } from '../../space/solids.js';
import { PAINTED, reach } from './spots.js';

const LEVEL = 0.07; // what is painted there is so much nearer than the floor would be at most: else something stands there
const CLEAR = 0.12, BODY = 0.5; // world units between it and what stands there; how thick it is, a share of its height
const ROUND = 12, RINGS = [0, 0.5, 1, 1.5, 2, 2.6]; // where it stops if something stands in the very place: so many spots on rings so far away
const ASIDE = [0.8, 1.4, 2, 2.8, 3.6], STEPS = 12; // how far beside the straight way it goes round a thing; so often on a way it is asked for its room
const THICK = 0.26; // half of how thick a thing is, as a share of its height, where nobody has measured it

/** Whether the painting shows its floor at that point of the ground. picture: of data/worlds.js; depth: depthIn() of spots.js */
export function isFloor({ eye, horizon, ...picture }, depth, [x, , z]) {
    const away = eye[2] - z, seen = reach(picture) * away, px = 0.5 + (x - eye[0]) / (PAINTED * seen), py = horizon + eye[1] / seen;
    return away > 0 && py < 1.02 && depth(px, Math.min(1, py)) > away * (1 - LEVEL);
}
/** The things of a room that stand on its floor, as bodies. stands: standsIn() of room.js */
export const bodiesOf = (stands) => Object.values(stands).filter(({ at, hangs }) => !hangs && at[1] < 0.3).map(({ at: [x, , z], tall }) => upright([x, 0, z], tall * THICK, tall));

/**
 * The way from one place to where the child has tapped, round what stands there.
 * long, tall: of the dragon. others: solids. floor(at): whether one can stand there. -> the places it goes to one after the other, the last one is where it stays; null: there is no way
 */
export function wayTo(from, tapped, { long, tall, others, floor }) {
    const body = (at) => [lying(at, long, (tall * BODY) / 2)], free = (at) => floor(at) && gapBetween(body(at), others) > CLEAR;
    const spots = RINGS.flatMap((far) => (far ? Array.from({ length: ROUND }, (_, i) => [tapped[0] + far * Math.cos((i / ROUND) * 2 * Math.PI), 0, tapped[2] + far * Math.sin((i / ROUND) * 2 * Math.PI)]) : [[tapped[0], 0, tapped[2]]]));
    const room = (a, b) => { // the least there is on the way; where it sets out it may stand close to something
        let least = Infinity;
        for (let i = 2; i <= STEPS && least > 0; i++) least = Math.min(least, gapBetween(body(a.map((value, n) => value + ((b[n] - value) * i) / STEPS)), others));
        return least;
    };
    for (const goal of spots.filter(free)) {
        if (room(from, goal) > 0) return [goal];
        const way = [goal[0] - from[0], goal[2] - from[2]], far = Math.hypot(...way) || 1, across = [-way[1] / far, way[0] / far];
        const round = ASIDE.flatMap((by) => [by, -by]).map((by) => [from[0] + way[0] / 2 + across[0] * by, 0, from[2] + way[1] / 2 + across[1] * by]).find((over) => free(over) && room(from, over) > 0 && room(over, goal) > 0);
        if (round) return [round, goal];
    }
    return null;
}
