// Where a dragon walks in a room when the child taps its floor, as in a game to point and click in. Pure.
import { gapBetween } from '../../space/gap.js';
import { lying, upright } from '../../space/solids.js';
import { PAINTED, reach } from './spots.js';

const LEVEL = 0.07; // what is painted there is so much nearer than the floor would be at most: else something stands there
const CLEAR = 0.08, BODY = 0.42; // world units between it and what stands there, where it stops; how thick it is, a share of its height
const ROUND = 12, RINGS = [0, 0.35, 0.7, 1.05, 1.4, 1.8, 2.2, 2.7]; // where it stops if something stands in the very place: so many spots on rings so far away
const STEP = 0.4, MOST = 1600, TRIES = 3; // how far one spot of its way lies from the next; so many of them are looked at, at most; for so many places to stop, then there is no way
export const THICK = 0.26; // half of how thick a thing is, as a share of its height, where nobody has measured it
const AROUND = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

/** Whether the painting shows its floor at that point of the ground. picture: of data/worlds.js; depth: depthIn() of spots.js */
export function isFloor({ eye, horizon, ...picture }, depth, [x, , z]) {
    const away = eye[2] - z, seen = reach(picture) * away, px = 0.5 + (x - eye[0]) / (PAINTED * seen), py = horizon + eye[1] / seen;
    return away > 0 && py < 1.02 && depth(px, Math.min(1, py)) > away * (1 - LEVEL);
}
/** The things of a room that stand on its floor. stands: standsIn() of room.js */
export const standing = (stands) => Object.values(stands).filter(({ at, hangs }) => !hangs && at[1] < 0.3);
/** The same as bodies. */
export const bodiesOf = (stands) => standing(stands).map(({ at: [x, , z], tall }) => upright([x, 0, z], tall * THICK, tall));

/**
 * The shortest way over free spots, straightened. free(at): whether it can walk there. reached: spots it came to on its way to other goals, filled here. -> the places it goes to one after the other, without the first one; null: there is none
 */
function routeTo(from, goal, free, reached) {
    const at = (x, z) => [from[0] + x * STEP, 0, from[2] + z * STEP], far = (x, z) => Math.hypot(from[0] + x * STEP - goal[0], from[2] + z * STEP - goal[2]);
    const clear = (a, b) => { const many = Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / (STEP / 2)); for (let i = 1; i < many; i++) if (!free(a.map((value, n) => value + ((b[n] - value) * i) / many))) return false; return true; };
    const known = new Map([['0,0', { x: 0, z: 0, gone: 0, all: 0, back: null, done: false }]]), open = [known.get('0,0')];
    for (let looked = 0; open.length && looked < MOST; looked++) {
        const here = open.reduce((best, one) => (one.all < best.all ? one : best));
        open.splice(open.indexOf(here), 1);
        here.done = true;
        reached.push(at(here.x, here.z));
        if (far(here.x, here.z) < STEP * 1.5 && clear(here.back ? at(here.x, here.z) : from, goal)) {
            const way = [goal];
            for (let one = here; one.back; one = one.back) way.unshift(at(one.x, one.z));
            way.unshift(from);
            const turns = [];
            for (let i = 0; i < way.length - 1;) { let next = way.length - 1; while (next > i + 1 && !clear(way[i], way[next])) next--; turns.push(way[next]); i = next; }
            return turns;
        }
        for (const [dx, dz] of AROUND) {
            const x = here.x + dx, z = here.z + dz, key = `${x},${z}`, gone = here.gone + Math.hypot(dx, dz) * STEP, old = known.get(key);
            if (old && (old.done || old.gone <= gone)) continue;
            if (!old && !free(at(x, z))) { known.set(key, { done: true, gone: 0 }); continue; }
            const one = old ?? { x, z };
            Object.assign(one, { gone, all: gone + far(x, z), back: here, done: false });
            if (!old) { known.set(key, one); open.push(one); }
        }
    }
    return null;
}

/**
 * The way from one place to where the child has tapped, round what stands there; it walks with its snout ahead, so it is slim on its way and long where it stops.
 * long, tall: of the dragon. others: solids. floor(at): whether one can stand there; seen(at): whether it would be in sight there, where it stops.
 * -> the places it goes to one after the other, the last one is where it stays; null: there is no way
 */
export function wayTo([fromX, , fromZ], tapped, { long, tall, others, floor, seen = () => true }) {
    const thick = (tall * BODY) / 2, from = [fromX, 0, fromZ], stands = (at) => floor(at) && seen(at) && gapBetween([lying(at, long, thick)], others) > CLEAR;
    const walks = new Map(), free = (at) => { const key = `${at[0].toFixed(2)} ${at[2].toFixed(2)}`; if (!walks.has(key)) walks.set(key, floor(at) && gapBetween([upright(at, thick, tall)], others) > 0); return walks.get(key); };
    const reached = [], near = (goal) => reached.some((at) => Math.hypot(at[0] - goal[0], at[2] - goal[2]) < STEP * 1.5);
    let lost = 0;
    for (const ring of RINGS) for (let i = 0; i < (ring ? ROUND : 1); i++) {
        const turn = (i / ROUND) * 2 * Math.PI, goal = [tapped[0] + ring * Math.cos(turn), 0, tapped[2] + ring * Math.sin(turn)];
        if (!stands(goal) || (lost && !near(goal))) continue; // all it can come to is known by then
        const way = routeTo(from, goal, free, reached);
        if (way || ++lost === TRIES) return way;
    }
    return null;
}
