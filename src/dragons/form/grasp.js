// How a dragon as a 3D form holds what it eats: both hands before its chest, its head bent down to them, so that its mouth meets what they hold. Every body finds its own way there. Pure.
import { limbTurns } from './aim.js';

const LEANS = -0.1; // radians its chest comes forward
const BENDS = [[-0.7, 0.4], [-0.9, 0.2], [-0.9, 0.2]], STEP = 0.1, STIFF = [0.5, 0.5, 0.8]; // how far the two bones of its neck and its head turn; how little each of them likes to
const STRETCHED = 0.72, FAR = 30; // so much of its arms it uses at the most; how much worse it is not to reach
const DEEP = 0.62, UNDER = 0.055; // so much of its radius the food is between its jaws, and so much lower than its lips
const HANDS = [-0.95, -0.62, 0.8], PAWS = [1, 0.35, -0.12]; // from the middle of the food to the root of a paw, radii: back, down, aside; the way the paw lies along its side
const POLE = [-0.35, -0.8, 0.5]; // where its elbows point
const NEAR_LIPS = 0.03, MIDDLE = 0.03;

const add = (a, b, k = 1) => a.map((value, i) => value + b[i] * k), long = (a) => Math.hypot(...a), unit = (a) => { const far = long(a) || 1; return a.map((value) => value / far); };
const dot = (a, b) => a.reduce((sum, value, i) => sum + value * b[i], 0);
const turned = ([x, y], angle) => { const c = Math.cos(angle), s = Math.sin(angle); return [x * c - y * s, x * s + y * c]; };

/** The tip of its snout at its lips: [x, y]. positions: as it is now, made: the same points as its kind was made, rough: below 0 what is no body; head, lips, face: of its rig */
export function lipsOf({ positions, made, rough }, { head, lips, face = [1, 1, 1] }) {
    const line = head[1] - lips[4] * face[1];
    let best = null;
    for (let i = 0; i < rough.length; i++) {
        if (rough[i] < 0 || rough[i] > 1.5 || made[3 * i] < head[0] || Math.abs(made[3 * i + 1] - line) > NEAR_LIPS || Math.abs(made[3 * i + 2]) > MIDDLE) continue;
        if (!best || positions[3 * i] > best[0]) best = [positions[3 * i], positions[3 * i + 1]];
    }
    return best ?? [head[0] + 0.2, line];
}

/** at: { bone: [x, y, z] } at rest, mouth: [x, y] of its lips, radius: of its food. -> { turns: { bone: radians up }, ways: of the three parts of its left arm as its chest sees them, food: [x, y, 0] from the bone of its chest, bite: [x, y] the way from the food to its mouth, seen from there too } */
export function graspOf(at, mouth, radius) {
    const [, ...links] = [at.chest, at.neck1, at.neck2, at.head], shoulder = at.fore1L, upper = long(add(at.fore2L, shoulder, -1)), lower = long(add(at.fore3L, at.fore2L, -1)), most = (upper + lower) * STRETCHED;
    /** Where its food is when its neck is bent like that. */
    function heldAt(bends) {
        let spot = links[0].slice(0, 2), way = 0;
        [links[1], links[2], mouth].forEach((next, i) => { way += bends[i]; const to = turned([next[0] - links[i][0], next[1] - links[i][1]], way); spot = [spot[0] + to[0], spot[1] + to[1]]; });
        const [ahead, down] = turned([radius * (1 - DEEP), -UNDER], way);
        return { food: [spot[0] + ahead, spot[1] + down, 0], way };
    }
    const handOf = (food) => add(food, HANDS, radius), steps = ([from, to]) => Array.from({ length: Math.round((to - from) / STEP) + 1 }, (_, i) => from + i * STEP);
    let best = null;
    for (const a of steps(BENDS[0])) for (const b of steps(BENDS[1])) for (const c of steps(BENDS[2])) {
        const { food, way } = heldAt([a, b, c]), cost = FAR * Math.max(0, long(add(handOf(food), shoulder, -1)) - most) + STIFF[0] * a * a + STIFF[1] * b * b + STIFF[2] * c * c;
        if (!best || cost < best.cost) best = { cost, food, way, bends: [a, b, c] };
    }
    const { food, way, bends } = best, goal = add(handOf(food), shoulder, -1), far = Math.min(long(goal), (upper + lower) * 0.995), ahead = unit(goal), along = (upper ** 2 - lower ** 2 + far ** 2) / (2 * far);
    const out = unit(add(POLE, ahead, -dot(POLE, ahead))), elbow = add(ahead.map((value) => value * along), out, Math.sqrt(Math.max(0, upper ** 2 - along ** 2))), hand = ahead.map((value) => value * far);
    return {
        turns: { chest: LEANS, neck1: bends[0], neck2: bends[1], head: bends[2] }, ways: [elbow, add(hand, elbow, -1), PAWS],
        food: add(food, [at.chest[0], at.chest[1], 0], -1), bite: turned([-1, 0], way),
    };
}

const mix = (a, b, t) => a + (b - a) * t;
/** Bends the bones of a pose (poses.js) towards its food. holds, dips, chews, gulp: of eatingAt() */
export function reachFood(turns, at, { turns: goal, ways }, { holds, dips, chews = 0, gulp = 0 }) {
    for (const [key, to] of Object.entries(goal)) {
        const now = turns[key] ??= [0, 0, 0], much = key === 'chest' ? holds : dips;
        now[0] *= 1 - much;
        now[1] *= 1 - much;
        now[2] = mix(now[2], to, much);
    }
    turns.head[2] += 0.03 * chews + 0.09 * gulp;
    for (const [side, sign] of [['L', 1], ['R', -1]]) {
        const names = [1, 2, 3].map((i) => `fore${i}${side}`);
        limbTurns([...names, `fore4${side}`].map((name) => at[name]), ways.map(([x, y, z]) => [x, y, z * sign])).forEach((turn, i) => {
            const now = turns[names[i]] ?? [0, 0, 0];
            turns[names[i]] = turn.map((value, k) => now[k] + Math.atan2(Math.sin(value - now[k]), Math.cos(value - now[k])) * holds);
        });
    }
}
