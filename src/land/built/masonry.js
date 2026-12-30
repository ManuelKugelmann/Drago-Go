// A wall of hewn stones: two courses to a cell, the stones run on over the edges of the cells, so a wall is one piece of masonry however large it is built.
// Above lie shorter stones, below longer ones, and no joint stands on another; now and then a stone goes through both courses, or two flat ones lie in one.
// Pure; layers as draw.js takes them. A stone belongs to the cell it begins in; where the wall ends it is hewn off at the edge.
import { chance } from '../ground.js';

const FIRST = [0.2, 0.4], LONG = [0.34, 0.42], MIDDLE = [0.38, 0.62]; // joints above: the first, and so far on the second; the one below. None nearer than a fifth to a cell's edge: no splinters where the wall ends
const THROUGH = 0.2, NONE = 0.22, FLAT = 0.4; // so often a stone goes through both courses, the second joint above is left out, a stone of more than WIDE lies as two flat ones
const WIDE = 0.75, LEAN = 0.07; // of a cell; so far a joint leans
const BED = [0.42, 0.58], WAVE = 0.018; // the joint between the courses, one height for a whole row; so far it goes up and down
const GAP = [0.006, 0.02], BOW = 0.014, BROKEN = [0.025, 0.07], MUCH = 0.09, OFTEN = 0.2; // round a stone; its sides bend; broken off at a corner, and at one in how many so much more
const LIGHT = 0.034, SHADE = 0.05; // how wide a stroke of light or shade is where it is widest
const INNER = 0.05; // so far the mortar stays behind the stones where the wall ends
const between = ([least, most], share) => least + (most - least) * share;

/** The joints that stand in a cell, in the upper (0) or lower course (1): { at, lean }; through: whether the stone between the two goes through both. */
function jointsOf(seed, x, y, course) {
    const any = (n) => chance(seed, 441 + n, x, y), through = any(0) < THROUGH, first = between(FIRST, any(1)), second = first + between(LONG, any(2));
    const joint = (at, n) => ({ at, lean: LEAN * (2 * any(n) - 1) }), pair = [joint(first, 5), joint(second, 6)];
    return { through, joints: through ? pair : course ? [joint(between(MIDDLE, any(3)), 7)] : any(4) < NONE ? pair.slice(0, 1) : pair };
}

/** How high the joint under a course lies at a place of the land, in the row's own cells: line 0 the upper edge of the row, 1 between its courses, 2 its lower edge. */
function bedOf(seed, y, line) {
    const row = y * 2 + line, wave = 2 * Math.PI * chance(seed, 451, row);
    return (u) => (line === 1 ? between(BED, chance(seed, 452, row)) : line / 2) + WAVE * (Math.sin(u * 4.1 + wave) + 0.6 * Math.sin(u * 9.7 + 2 * wave));
}

const INWARD = [[0, 1], [-1, 0], [0, -1], [1, 0]]; // from the upper, right, lower, left side
/** A stroke of the brush along points of side k, thin at both ends. wide: at its middle. -> its outline */
function stroke(points, k, wide) {
    const [dx, dy] = INWARD[k], last = points.length - 1;
    return [...points, ...points.map(([x, y], n) => { const thick = wide * [0.25, 1, 0.75, 0.1][Math.round(n / last * 3)]; return [x + dx * thick, y + dy * thick]; }).reverse()];
}

/** One stone between two joints and two beds. any(n): its own chance. */
function hewn(any, left, right, top, low) {
    const on = (joint, v) => joint.at + joint.lean * (v - 0.5), gap = (k) => between(GAP, any(k)), bow = (k) => BOW * (2 * any(4 + k) - 1), cut = (k) => between(BROKEN, any(8 + k)) + (any(12 + k) < OFTEN ? MUCH * any(16 + k) : 0);
    const middle = (left.at + right.at) / 2, high = (top(middle) + low(middle)) / 2, corner = (joint, bed) => on(joint, bed(joint.at)), most = 0.3 * Math.min(right.at - left.at, low(middle) - top(middle));
    const cuts = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => Math.min(most, cut(k)));
    const level = (bed, inside, k, from, to) => [from, middle + 0.2 * (right.at - left.at) * (any(20 + k) - 0.5), to].map((u, n) => [u, bed(u) + inside * (gap(k) + (n === 1 ? bow(k) : 0))]);
    const upright = (joint, inside, k, from, to) => [from, high, to].map((v, n) => [on(joint, v) + inside * (gap(k) + (n === 1 ? bow(k) : 0)), v]);
    const above = level(top, 1, 0, corner(left, top) + cuts[0], corner(right, top) - cuts[1]), side = upright(right, -1, 1, top(right.at) + cuts[2], low(right.at) - cuts[3]);
    const below = level(low, -1, 2, corner(right, low) - cuts[4], corner(left, low) + cuts[5]), other = upright(left, 1, 3, low(left.at) - cuts[6], top(left.at) + cuts[7]);
    return {
        body: [[...above, ...side, ...below, ...other]],
        shade: [stroke(side, 1, SHADE), stroke([side[2], ...below], 2, SHADE)],
        light: [stroke([other[2], ...above], 0, LIGHT), stroke(other, 3, LIGHT)],
        tone: any(30),
    };
}

/** beside: { right, below, sameLeft, sameRight }: whether something is built there, and whether it is this wall; seed: of the land; x, y: the cell. */
export function masonry(any, beside, seed, x, y) {
    const beds = [0, 1, 2].map((line) => { const bed = bedOf(seed, y, line); return (u) => bed(x + u); }), stones = [];
    for (const course of [0, 1]) {
        const here = jointsOf(seed, x, y, course), next = jointsOf(seed, x + 1, y, course).joints[0], edge = (at) => ({ at, lean: 0 });
        const joints = [...(beside.sameLeft ? [] : [edge(0)]), ...here.joints, beside.sameRight ? { ...next, at: next.at + 1 } : edge(1)];
        joints.slice(0, -1).forEach((left, n) => {
            const right = joints[n + 1], own = (k) => chance(seed, 460 + k, x * 8 + n, y * 2 + course), tall = here.through && left === here.joints[0];
            if (tall && course) return; // it was laid with the upper course
            const top = beds[course], low = beds[tall ? 2 : course + 1];
            if (tall || right.at - left.at < WIDE || own(31) > FLAT) return void stones.push(hewn(own, left, right, top, low));
            const share = 0.4 + 0.2 * own(32), split = (u) => top(u) + (low(u) - top(u)) * share;
            stones.push(hewn(own, left, right, top, split), hewn((k) => own(40 + k), left, right, split, low));
        });
    }
    const [from, to, low] = [beside.sameLeft ? 0 : INNER, beside.right ? 1 : 1 - INNER, beside.below ? 1 : 1 - INNER];
    stones[0].joint = [[[from, INNER], [to, INNER], [to, low], [from, low]], ...(beside.corners[0] || beside.corners[1] ? [[[from, -INNER], [to, -INNER], [to, INNER], [from, INNER]]] : [])]; // the mortar behind them
    return stones;
}
