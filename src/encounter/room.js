// Where the things of a meeting place stand so that none stands in another: each has a coarse body (src/space/, src/data/extents.js),
// the most important find their room first, and what finds none is left out. Pure.
import { DRAGON_FEET, EXTENT, EXTENTS } from '../data/extents.js';
import { arrange } from '../space/arrange.js';
import { gapBetween } from '../space/gap.js';
import { place } from '../space/place.js';
import { box, posed, upright } from '../space/solids.js';

const ROUND_FROM = 0.8; // as deep as that, of its width, a thing is taken as round
/** The body of a painted thing that stands `wide` and `tall`, round its foot point. */
export function bodyOf(art, wide, tall) {
    const { foot, deep, tall: solid } = EXTENTS[art] ?? EXTENT, across = wide * foot, high = tall * solid;
    return deep >= ROUND_FROM ? [upright([0, 0, 0], (across * (1 + deep)) / 4, high)] : [box([0, 0, 0], [across, high, across * deep])];
}
/** What of a dragon that is `tall` stands on the ground, round its foot point: z grows towards the child. */
export function feetOf(tall) {
    const { side, back, front, tall: high } = DRAGON_FEET;
    return [box([0, 0, ((front - back) * tall) / 2], [2 * side * tall, high * tall, (front + back) * tall])];
}

// What each kind of thing may do to find room (place.js): steps and reach in the place's units; what a step costs.
const aside = (dx, dz) => Math.hypot(dx, dz) + (dz > 0 ? 1 : 0); // a hide moves to a side or back, not towards the child
const nearer = (dx, dz) => Math.abs(dx) * 2 + (dz >= 0 ? dz : -dz * 4); // what stands before the feet comes nearer to the child
const deeper = (dx, dz) => Math.hypot(dx, dz * 0.5); // a step along the way of the eye is seen less
const FREEDOM = {
    hide: { step: 0.1, reach: 0.3, cost: aside },
    feet: { step: 0.05, reach: 0.6, cost: nearer },
    card: { step: 0.1, reach: 0.8 },
    edge: { step: 0.1, reach: 0.8 },
    seam: { step: 0.1, reach: 1.2, cost: deeper },
    flat: { step: 0.2, reach: 1.2, cost: deeper },
};
const ORDER = Object.keys(FREEDOM); // the first find their room first, the last are the first to go
const BEFORE_FEET = 0.5; // nearer to the child than the dragon's toes, and not farther than this: a thing that covers them a little

const PAVING = ['paved', 'path'], JOINT = 0.35; // on such ground nothing large grows; a plant as low as this stands in a joint between the stones
/**
 * May this card stand on such ground (what the place's painted floor is, in the map's words: 'paved', 'path', 'grass', ...)? No tree,
 * bush or tall plant on paving. A hide stays even so: the hiding needs both, until a painted thing of the town takes the bush's place.
 */
export const growsThere = (card, list, ground) => !PAVING.includes(ground) || list === 'hides' || !EXTENTS[card.art]?.grows || card.height <= JOINT;

/** What a card of data/meetings.js is there for; list: 'hides', 'cards' or 'flat', where it is written. */
export function roleOf(card, list) {
    if (list === 'hides') return 'hide';
    if (card.seam) return 'seam';
    if (list === 'flat') return 'flat';
    if (card.side) return 'edge';
    return card.z > 0 && card.z <= BEFORE_FEET ? 'feet' : 'card';
}

/** Where a card would like to stand: wide: its own width; window: what the screen shows of the plane z = 0; painted: how wide the painting is; back: the eye's z. -> x */
export function wishedOf(card, wide, window, painted, back) {
    const reach = (back - card.z) / back;
    if (card.seam) return card.seam * (painted / 2) * reach;
    return card.side ? (card.side < 0 ? window.left : window.right) * reach - card.side * wide * 0.3 : card.x;
}
const BEHIND = 0.3, ASIDE = 0.35; // where a dragon would like to hide, seen from the thing
// It goes back or towards the middle of the place, where it still peeps out at the thing's side; not farther behind the thing, where it
// could not be seen at all, and not towards the child. side: on which side of the place the thing stands, -1 or 1.
const hides = (side) => (dx, dz) => Math.hypot(dx * side < 0 ? dx : dx * 4, dz <= 0 ? dz : dz * 6);

/**
 * things: [{ art, role, x, z, wide, tall }] as they are wished; role: one of ORDER. fixed: the solids that stand before all others
 * (stones, the dragon's feet where it stands, the things it wishes for). dragon: how tall the dragon is.
 * -> { spots: for each thing { x, z } or null (left out), bodies: the solids of the things that stand, hiding: for each hide [x, 0, z] where the dragon stands behind it }
 * Never left out: the hides, and the first thing before the feet.
 */
export function roomFor(things, fixed, dragon) {
    const order = things.map((_, index) => index).sort((a, b) => ORDER.indexOf(things[a].role) - ORDER.indexOf(things[b].role));
    const first = order.find((index) => things[index].role === 'feet');
    const stood = arrange(fixed, order.map((index) => {
        const { art, role, x, z, wide, tall } = things[index];
        return { body: bodyOf(art, wide, tall), at: [x, 0, z], freedom: FREEDOM[role], must: role === 'hide' || index === first, soft: Boolean(EXTENTS[art]?.soft) };
    }));
    const spots = things.map(() => null);
    order.forEach((index, n) => { spots[index] = stood[n] && { x: stood[n].at[0], z: stood[n].at[2] }; });
    const bodies = stood.flatMap((one) => one?.solids ?? []), solids = [...fixed, ...bodies];
    const hiding = things.flatMap((thing, index) => {
        if (thing.role !== 'hide') return [];
        const { x, z } = spots[index], side = Math.sign(thing.x) || 1, wished = [x - side * ASIDE, 0, z - BEHIND];
        return [place(feetOf(dragon), { at: wished }, solids, { step: 0.05, reach: 1.6, cost: hides(side) })?.at ?? wished];
    });
    return { spots, bodies, hiding };
}

const LOOKED = 0.2; // a way is looked at every so far
const ROUND = { far: [0.2, 0.4, 0.6, 0.9, 1.2, 1.8], along: [0.5, 0.3, 0.7] }; // where it goes by instead: so far beside the straight way, at such a share of it

/**
 * The way of a dragon's feet from one spot to another: straight where nothing stands between; else by one spot beside the
 * straight way or round a corner, the shortest of those that are free. Where none is found it goes straight as before.
 * solids: what it must not go through (not what it stands on); dragon: how tall it is.
 * -> the spots it goes by, the first and the last as given.
 */
export function wayRound(from, to, solids, dragon) {
    const feet = feetOf(dragon), free = (at) => gapBetween(posed(feet, [at[0], 0, at[2]]), solids) >= 0;
    const between = (a, b) => {
        const pieces = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / LOOKED));
        for (let n = 1; n < pieces; n++) if (!free(a.map((value, i) => value + ((b[i] - value) * n) / pieces))) return false;
        return true;
    };
    if (between(from, to)) return [from, to];
    const [dx, dz] = [to[0] - from[0], to[2] - from[2]], long = Math.hypot(dx, dz), far = (a, b) => Math.hypot(b[0] - a[0], b[2] - a[2]);
    const aside = (off) => ROUND.along.flatMap((share) => [1, -1].map((side) => [from[0] + dx * share - (dz / long) * off * side, 0, from[2] + dz * share + (dx / long) * off * side]));
    const by = [[from[0], 0, to[2]], [to[0], 0, from[2]], ...ROUND.far.flatMap(aside)]
        .map((spot) => [far(from, spot) + far(spot, to), spot]).sort((a, b) => a[0] - b[0]) // the shortest first; of two as long the one tried first
        .find(([, spot]) => free(spot) && between(from, spot) && between(spot, to));
    return by ? [from, by[1], to] : [from, to];
}