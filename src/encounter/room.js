// Where the things of a meeting place stand so that none stands in another: each has a coarse body (src/space/, src/data/extents.js),
// the most important find their room first, and what finds none is left out. Pure.
import { DRAGON_FEET, EXTENT, EXTENTS } from '../data/extents.js';
import { IN_SNOW, LEAFLESS, PAST_BLOOM } from '../data/meetings.js';
import { TURNED, facingOn } from '../scene3d/facing.js';
import { arrange } from '../space/arrange.js';
import { gap } from '../space/gap.js';
import { place } from '../space/place.js';
import { box, posed, turned, upright } from '../space/solids.js';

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
/**
 * A whole dragon without its wings, long and narrow, its snout towards +x (src/space/): what must fit where it hides and goes.
 * extents: of dragons/extents.js, in heights of a grown dragon; tall: how high a grown one is in the place.
 */
export function dragonBody({ ahead, behind, rump, tall: high }, tall) {
    return [box([((ahead - behind) / 2) * tall, 0, 0], [(ahead + behind) * tall, high * tall, rump * tall])];
}
// Which way its snout points for each way it can be shown (scene3d/facing.js): round the upright axis, towards the child is a quarter turn.
const HEADINGS = Object.fromEntries(Object.entries(TURNED).map(([facing, degrees]) => [facing, (degrees * Math.PI) / 180]));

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

/** What stands in this card's place while snow lies, null: nothing. */
export function inSnow(card) {
    const other = IN_SNOW[card.art], plain = { ...card, tone: undefined }; // the tone of summer does not lie on snow
    return other === undefined ? plain : other && { ...plain, art: other.art, height: card.height * (other.taller ?? 1) };
}

/** The same in autumn, and in a winter without snow. winter: it is that. */
export function pastBloom(card, winter = false) {
    const art = PAST_BLOOM[card.art] ?? (winter ? LEAFLESS[card.art] : null);
    return art ? { ...card, art } : card;
}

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
/** How high a thing stands on a slope: on the lowest ground under its foot, so that no side of it hangs in the air. ground: of groundUnder (scene3d/under.js), or none: then, and where it has none, all is level; wide: its picture's width. */
export function lowestUnder(ground, art, { x, z }, wide) {
    const half = ((EXTENTS[art]?.foot ?? 0) * wide) / 2;
    return Math.min(...[-1, -0.5, 0, 0.5, 1].map((side) => ground?.heightAt(x + side * half, z) ?? 0));
}
const CLEAR = 0.28; // so far to both sides of its middle a dragon's feet are seen free, in the plane it stands in
/** Does a thing at the edge of the screen, nearer to the child than the dragon, stand before its feet? spot: { x, z }, wide: its width; back: the eye's z. (It gave way to a painted rock and came too far in.) A cloud may: there the dragon stands in the clouds. */
export const coversFeet = (art, { x, z }, wide, back) => !EXTENTS[art]?.touches && z > 0 && ((Math.abs(x) - wide / 2) * back) / (back - z) < CLEAR;
/** Where a dragon at the depth z looks out between the two hides: in the middle between their inner edges, as the eye sees them. hides: [{ x, z, wide }]; back: the eye's z. -> x */
export function gapMiddle(hides, z, back) {
    const [left, right] = [...hides].sort((a, b) => a.x - b.x), seen = (x, at) => (x * back) / (back - at);
    return ((seen(left.x + left.wide / 2, left.z) + seen(right.x - right.wide / 2, right.z)) / 2) * ((back - z) / back);
}
const BEHIND = 0.3, ASIDE = 0.35; // where a dragon would like to hide, seen from the thing
const OVER = 0.1, LOOKS = 0.35; // one that is not this much taller than its hide cannot peep over it: its snout looks out this far at the hide's side
// It goes back or towards the middle of the place, where it still peeps out at the thing's side; not farther behind the thing, where it
// could not be seen at all, and not towards the child. side: on which side of the place the thing stands, -1 or 1.
const hides = (side, keeps) => (dx, dz) => Math.hypot(dx * side < 0 && !keeps ? dx : dx * 4, dz <= 0 ? dz : dz * 6); // keeps: it stays where its snout looks out, and rather goes back

/**
 * things: [{ art, role, x, z, wide, tall }] as they are wished; role: one of ORDER. fixed: the solids that stand before all others
 * (stones, the dragon's feet where it stands). dragon: its body (dragonBody).
 * -> { spots: for each thing { x, z } or null (left out), bodies: the solids of the things that stand, around: those of them the dragon
 *      goes round (not the small ones by its feet, which it stands over), hiding: for each hide [x, 0, z] where the dragon stands
 *      behind it, sideways and looking to the middle of the place }
 * Never left out: the hides, and the first thing before the feet.
 */
export function roomFor(things, fixed, dragon) {
    const order = things.map((_, index) => index).sort((a, b) => ORDER.indexOf(things[a].role) - ORDER.indexOf(things[b].role));
    const first = order.find((index) => things[index].role === 'feet');
    const stood = arrange(fixed, order.map((index) => {
        const { art, role, x, z, wide, tall } = things[index];
        return { body: bodyOf(art, wide, tall), at: [x, 0, z], freedom: FREEDOM[role], must: role === 'hide' || index === first, soft: Boolean(EXTENTS[art]?.touches) };
    }));
    const spots = things.map(() => null);
    order.forEach((index, n) => { spots[index] = stood[n] && { x: stood[n].at[0], z: stood[n].at[2] }; });
    const bodies = stood.flatMap((one) => one?.solids ?? []), solids = [...fixed, ...bodies];
    const around = stood.flatMap((one, n) => (one && things[order[n]].role !== 'feet' ? one.solids : []));
    const hiding = things.flatMap((thing, index) => {
        if (thing.role !== 'hide') return [];
        const { x, z } = spots[index], side = Math.sign(thing.x) || 1, [whole] = dragon, snout = whole.at[0] + whole.half[0];
        const over = whole.half[1] * 2 >= thing.tall + OVER, out = over ? ASIDE : Math.max(ASIDE, thing.wide / 2 - snout + LOOKS), wished = [x - side * out, 0, z - BEHIND];
        return [place(dragon, { at: wished, heading: side < 0 ? HEADINGS.right : HEADINGS.left }, solids, { step: 0.05, reach: 2, cost: hides(side, !over) })?.at ?? wished];
    });
    return { spots, bodies, around, hiding };
}

/** roomFor() for one dragon in one place, which remembers its last answers: with a task the place goes to and fro between the same few frames, and to look for room takes long. -> (things, fixed) => as roomFor */
export function rememberedRoom(dragon, most = 6) {
    const known = new Map();
    return (things, fixed) => {
        const asked = JSON.stringify([things, fixed]), room = known.get(asked) ?? roomFor(things, fixed, dragon);
        known.delete(asked); // to the end: the one that was not asked for longest is forgotten first
        known.set(asked, room);
        if (known.size > most) known.delete(known.keys().next().value);
        return room;
    };
}

// How far a part of the dragon (a box) is from a solid, for the many spots of a way, seen from above: that is quickly told and never
// says more room than there is. A thing that stands round is a disc, a box a rectangle (how far two of them are apart along the
// best of their four directions; in each other: how far one must move to be out). All else is asked in full (space/gap.js).
const sidesOf = ({ turn }) => { const c = Math.cos(turn), s = Math.sin(turn); return [[c, s], [-s, c]]; };
const reachAlong = (box, sides, [x, z]) => box.half[0] * Math.abs(sides[0][0] * x + sides[0][1] * z) + box.half[2] * Math.abs(sides[1][0] * x + sides[1][1] * z);
function airTo(part, solid) {
    if (solid.kind === 'box') {
        const ours = sidesOf(part), theirs = sidesOf(solid), x = solid.at[0] - part.at[0], z = solid.at[2] - part.at[2];
        return Math.max(...[...ours, ...theirs].map((along) => Math.abs(x * along[0] + z * along[1]) - reachAlong(part, ours, along) - reachAlong(solid, theirs, along)));
    }
    if (solid.kind !== 'rod' || solid.from[0] !== solid.to[0] || solid.from[2] !== solid.to[2]) return gap(part, solid);
    const [x, , z] = turned([solid.from[0] - part.at[0], 0, solid.from[2] - part.at[2]], -part.turn);
    return Math.hypot(Math.max(Math.abs(x) - part.half[0], 0), Math.max(Math.abs(z) - part.half[2], 0)) - solid.radius;
}
const LOOKED = 0.1, BRUSH = 0.1; // a way is looked at every so far; going by, it may brush a thing by so much: the bodies are no finer than that
const ROUND = { step: 0.2, aside: 0.8, back: 1.6, tried: 300 }; // where it turns instead: one of the spots every so far, up to so far beside and behind the two it goes between; so many of them are tried, then it gives up

/**
 * The way of a dragon from one spot to another: straight where nothing stands between; else by one spot where it turns, the
 * shortest of those ways that are free. Where none is found it goes straight as before. It is longer
 * than wide and looks where it goes (scene3d/facing.js): between two things it fits with its snout ahead where it would not
 * sideways. solids: what it must not go through (not what it stands on); dragon: its body (dragonBody).
 * -> the spots it goes by, the first and the last as given.
 */
export function wayRound(from, to, solids, dragon) {
    const far = (a, b) => Math.hypot(b[0] - a[0], b[2] - a[2]);
    const turns = Math.max(...dragon.map((part) => Math.hypot(part.at[0], part.at[2]) + Math.hypot(part.half[0], part.half[2]))); // how far it reaches from its feet, seen from above
    // not where it sets out and arrives: there it turns on the spot, from how it stood and to how it will stand
    const free = (at, heading) => far(at, from) < turns || far(at, to) < turns || posed(dragon, [at[0], 0, at[2]], heading).every((part) => solids.every((solid) => airTo(part, solid) >= -BRUSH));
    const between = (a, b) => {
        const pieces = Math.max(1, Math.ceil(far(a, b) / LOOKED)), heading = HEADINGS[facingOn(a, b)];
        // every eighth spot first: a way that is blocked is mostly found out by those
        for (const stride of [8, 1]) for (let n = stride; n < pieces; n += stride) if (!free(a.map((value, i) => value + ((b[i] - value) * n) / pieces), heading)) return false;
        return true;
    };
    if (between(from, to)) return [from, to];
    // the spots it could turn at: every so far, a little beside and behind the two it goes between
    const count = (low, high) => Math.round((high - low) / ROUND.step), row = (low, high) => Array.from({ length: count(low, high) + 1 }, (_, n) => low + n * ROUND.step);
    const xs = row(Math.min(from[0], to[0]) - ROUND.aside, Math.max(from[0], to[0]) + ROUND.aside), zs = row(Math.min(from[2], to[2]) - ROUND.back, Math.max(from[2], to[2]));
    const by = xs.flatMap((x) => zs.map((z) => [x, 0, z])).filter((spot) => far(from, spot) > ROUND.step && far(spot, to) > ROUND.step) // a piece of the way has a direction
        .filter((spot) => free(spot, HEADINGS[facingOn(from, spot)]) && free(spot, HEADINGS[facingOn(spot, to)])) // it can turn there
        .map((spot) => [far(from, spot) + far(spot, to), spot]).sort((a, b) => a[0] - b[0]).slice(0, ROUND.tried) // the shortest first
        .find(([, spot]) => between(from, spot) && between(spot, to));
    return by ? [from, by[1], to] : [from, to];
}