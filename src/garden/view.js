// What the garden shows for a star count and a garden, and where: pure, so it can be tested and previewed.
import { SCENE, STEPS } from '../data/garden.js';
import { GARDEN_ART } from '../data/gardenArt.js';
import { balance, finishedCount, isComplete, openSteps } from './rules.js';

/** -> { balance, done, total, complete, steps: [{ step, affordable, missing }] } */
export function gardenView(stars, garden) {
    const left = balance(stars, garden);
    return {
        balance: left,
        done: finishedCount(garden),
        total: STEPS.length,
        complete: isComplete(garden),
        steps: openSteps(garden).map((step) => ({ step, affordable: left >= step.cost, missing: Math.max(0, step.cost - left) })),
    };
}

/** What to tell a child who cannot pay for a step yet. */
export const missingText = (missing) => `Dir ${missing === 1 ? 'fehlt noch 1 Stern' : `fehlen noch ${missing} Sterne`}. Löse Aufgaben oder spiele mit deinen Drachen!`;

/**
 * How high the garden is, px. At least so many scene units of its width are in sight; above a lower garden is sky. In a window even wider than
 * the garden it fills the width, and its top lies beyond the upper edge.
 */
const SEEN = 400;
export const landHeight = (width, height) => Math.max(Math.min(height, (width * SCENE.height) / SEEN), (width * SCENE.height) / SCENE.width);

const LOW_SIGN = 590;
/** Where the sign of a step stands, in scene units: at the foot of the thing, a few of them a bit aside. */
export const signSpot = ({ at: [x, y], sign: [dx, dy] = [0, 34] }) => [x + dx, Math.min(LOW_SIGN, y + dy)];

/** Where the finished things can be touched, to give them another look, and those that are on offer (`offers` as in gardenView), not only their signs: [{ step, offer: null for a finished one, box: [left, top, width, height] in scene units }]. Small things lie over large ones; none is too small for a finger. */
const FINGER = 56;
export function touchBoxes(garden, offers = []) {
    const offerOf = (step) => offers.find((one) => one.step === step) ?? null;
    return STEPS.filter((step) => garden.done[step.id] || offerOf(step)).map((step) => {
        const [x, y, width, height] = GARDEN_ART[step.id].map((n) => n * step.size), wide = Math.max(width, FINGER), high = Math.max(height, FINGER);
        return { step, offer: garden.done[step.id] ? null : offerOf(step), box: [step.at[0] + x + (width - wide) / 2, step.at[1] + y + (height - high) / 2, wide, high] };
    }).sort((a, b) => b.box[2] * b.box[3] - a.box[2] * a.box[3]);
}

/** The dragon that leads the child stands beside the place of a step: close to it, but not in front of what stands there. dragons, signs: [x, y] of the others and of the other steps' signs; unit: px of a scene unit. */
const BESIDE = [125, 165, 205], ROOM = 130, BODY = 55, HIGHEST = 480, LOWEST = 612; // BODY: so far its middle is above its feet
const HALF = 50, TALL = 125; // the dragon that a sign must not hide
const SIGN = { half: 33, up: 15, down: 58 }, HIDDEN = 160; // px: a sign with its post around its spot, it is as large in a small garden; what a dragon all behind signs loses
export function guideSpot({ at: [x, y] }, dragons = [], signs = [], unit = 1) {
    const foot = Math.min(LOWEST, Math.max(HIGHEST, y + 26));
    const spots = BESIDE.flatMap((far) => [x - far, x + far]).filter((at) => at > 60 && at < SCENE.width - 60);
    const room = (at) => Math.min(ROOM, ...[...dragons, ...signs].map(([a, b]) => Math.hypot(a - at, (b - foot + BODY) * 1.5)));
    const covers = (at, [a, b]) => {
        const across = Math.min(at + HALF, a + SIGN.half / unit) - Math.max(at - HALF, a - SIGN.half / unit), down = Math.min(foot, b + SIGN.down / unit) - Math.max(foot - TALL, b - SIGN.up / unit);
        return (Math.max(0, across) * Math.max(0, down)) / (2 * HALF * TALL);
    };
    const worth = (at) => room(at) - Math.abs(at - x) * 0.4 - HIDDEN * signs.reduce((sum, sign) => sum + covers(at, sign), 0);
    return [spots.reduce((best, at) => (worth(at) > worth(best) ? at : best)), foot];
}

/**
 * Where a bubble so wide begins whose tip points at x: over x, or as little aside as it takes to leave the faces of the other dragons free. All in px.
 * from, to: where it may lie; tip: so far from its ends the tip keeps; faces: [from, to] of those as high up as the bubble.
 */
export function bubbleLeft(x, width, { from, to, tip = 22, faces = [] }) {
    const inside = (left) => Math.max(from, Math.min(to - width, left)), usual = inside(x - width / 2);
    const spots = [usual, ...faces.flatMap(([a, b]) => [a - width - 4, b + 4])].filter((left) => left === usual || (inside(left) === left && left <= x - tip && left >= x - width + tip));
    const hides = (left) => faces.reduce((sum, [a, b]) => sum + Math.max(0, Math.min(left + width, b) - Math.max(left, a)), 0);
    return spots.reduce((best, left) => (hides(left) < hides(best) - 1 || (hides(left) < hides(best) + 1 && Math.abs(left - usual) < Math.abs(best - usual)) ? left : best));
}

/**
 * Which places lie beyond the edges of what is in sight, from … to in scene units. signs: [[x, y]]; corner: the room of the signpost that points there, { wide, top, posts }: where one of the signs
 * stands in it, that one is seen already, and before one of the posts ([[x, y]], signposts that always stand there) it would hide the word. -> { left, right }: the nearest x there, or null
 */
export function beyond(signs, from, to, { wide, top, posts = [] }) {
    const at = signs.map(([x]) => x), left = at.filter((x) => x < from), right = at.filter((x) => x > to), rim = wide / 4;
    const taken = (a, b) => signs.some(([x, y]) => x >= a && x <= b && y > top) || posts.some(([x, y]) => x >= a - rim && x <= b + rim && y > top);
    return { left: left.length && !taken(from, from + wide) ? Math.max(...left) : null, right: right.length && !taken(to - wide, to) ? Math.min(...right) : null };
}
