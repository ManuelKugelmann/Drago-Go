// Where the dragons live in a cavern, and the room everything takes there as coarse bodies (src/space): nobody stands in another one, in a bush or in a tree. Pure.
import { SIZES } from '../../data/sizes.js';
import { extentsOf } from '../../dragons/extents.js';
import { gapBetween } from '../../space/gap.js';
import { lying, posed, upright } from '../../space/solids.js';
import { CLOSE, INSIDE, dragonOn, facingAt } from './flight.js';
import { PAINTED, TALL, groundAway, nestAway, pointIn, reach } from './spots.js';

const TREE = 2.5, TRUNK = 0.12, WIDE = 0.42; // from this height on a thing is a tree, and what stands on the ground is its trunk; how thick a trunk and a bush are, as shares of their height
const SNUG = 1.28, SINKS = 0.12, INWARD = 0.1; // a grown dragon in a nest: its height, how deep it sits behind the front rim, and how far towards the middle of the cavern, in halves of the nest's opening
const BACK = 0.14; // and so much farther back, away from where it looks: its snout lies inside the rim
const RAISED = 0.1; // who lies in a nest lies so much higher than one that sits there, as a share of its height: its face looks over the rim
const BEFORE = 0.985; // it stands so much nearer than what is painted there: the painting is behind it

/** The places as they are seen in the painting: x, y of the feet and how tall a grown dragon is there, as shares of its width and height. */
export const placesIn = ({ picture, homes }) => homes.map(({ x, tall, lip, half }) => (half
    ? { x: x + (x > 0.5 ? -INWARD : INWARD) * half, y: lip + SINKS * half, tall: SNUG * half, nest: { x, lip, half } }
    : { x, y: picture.horizon + (picture.eye[1] / TALL) * tall, tall, nest: null })); // on the flat floor: a grown one is TALL high, the horizon is at the height of the eye

/**
 * Where the dragons live, as points of the world: [{ at: [x, y, z] of the feet, tall: how high a grown one is there, nest: { x, lip, half } or null }].
 * depth: of the painting (depthIn in spots.js); without it everybody is as far away as a grown dragon is seen that tall.
 */
export function homesIn(world, depth = null) {
    const { picture } = world;
    return placesIn(world).map(({ x, y, tall, nest }) => {
        const flat = TALL / (tall * reach(picture)), body = { x, y, half: (extentsOf(1, 'stand').long * tall) / 2 / PAINTED, up: tall };
        const away = depth ? (nest ? nestAway(depth, nest) : groundAway(depth, body, flat / BEFORE)) * BEFORE : flat;
        return { at: pointIn(picture, x, y, away), tall: tall * reach(picture) * away, nest };
    });
}

/** The cavern of the nests while the egg lies in one of them: `brood` is that nest, and who would live there has a place on the ground. place: EGG_PLACE of data/egg.js */
export const brooding = (world, { nest, instead }) => ({ ...world, homes: [...world.homes.filter((_, i) => i !== nest), instead], brood: world.homes[nest] });

/** A metre (data/sizes.js: as high as a young dragon) in a cavern, in world units. */
export const METRE = TALL * (extentsOf(0, 'stand').tall / extentsOf(1, 'stand').tall);
/**
 * Where the things of a cavern have their places (stands of data/worlds.js): { id: { at: the point its foot stands on or it hangs at, tall: its height, units, hangs, aside, keeps } }.
 * Every thing is as large as it is (data/sizes.js) and as far away as what is painted there.
 */
export function standsIn({ picture, stands = {} }, depth = null) {
    return Object.fromEntries(Object.entries(stands).map(([id, { x, y, size = id, hangs = false, aside = false, keeps = 1 }]) => {
        const flat = picture.eye[1] / ((y - picture.horizon) * reach(picture)), away = depth && !hangs ? Math.min(flat, depth(x, y)) : depth ? depth(x, y) : flat;
        return [id, { at: pointIn(picture, x, y, away * BEFORE), tall: SIZES[size] * METRE, hangs, aside, keeps }];
    }));
}

/**
 * Where a piece of rubble lies in a cavern (data/rubble.js). shape: width by height of its picture. -> { at: the middle of its foot, high, width: units }
 * It lies before all that is painted there.
 */
export function pieceIn({ picture }, { x, tall, small = 1 }, high, shape, depth = null) {
    const flat = TALL / (tall * reach(picture)), y = picture.horizon + (picture.eye[1] / TALL) * tall, up = (high * small * tall) / TALL;
    const away = depth ? groundAway(depth, { x, y, half: (up * shape) / 2 / PAINTED, up }, flat / BEFORE) * BEFORE : flat;
    const units = (tall * reach(picture) * away * high * small) / TALL;
    return { at: pointIn(picture, x, y, away), high: units, width: units * shape };
}
/** Its room, coarsely: a stone stands there, a trunk lies. */
export const solidOf = ({ at, high, width }) => (width > 1.8 * high ? lying(at, width, high / 2) : upright(at, Math.min(width, high * 1.2) / 2, high));

const FAR = 0.02; // so much worse is a place one unit nearer to the child: who helps stays with its piece
const APART = 0.06, ASIDES = [[0.16, 1], [0.5, 1], [0.5, 0.8], [0.9, 1], [0.9, 0.8], [1.3, 1], [1.3, 0.8], [1.6, 1], [1.6, 0.8], [2, 1], [2, 0.8], [2.4, 0.9], [2.8, 0.9], [3.2, 0.9]]; // so far from the piece; so much nearer to the child than it, and there a little before it: farther where rocks leave no room
/**
 * Where a dragon so long stands that works at a piece: beside it, where it touches nothing else and is seen best, rather towards the middle.
 * others: solids. unseen(at): how much of it nobody would see there, 0 .. 1. -> { at, side: 1 at its right }
 */
export function besideOf({ at: [x, y, z], width }, long, tall, others, unseen = () => 0) {
    const places = [x > 0 ? -1 : 1, x > 0 ? 1 : -1].flatMap((side) => ASIDES.map(([nearer, share]) => ({ side, at: [x + side * share * (width / 2 + long / 2 + APART), y, z + nearer] })));
    const room = places.map(({ at }) => gapBetween([lying(at, long, tall * 0.3)], others));
    const free = places.filter((_, i) => room[i] > 0).map((place) => ({ place, hidden: unseen(place.at) + FAR * (place.at[2] - z) }));
    return free.length ? free.reduce((best, one) => (one.hidden < best.hidden - 0.02 ? one : best)).place : places[room.indexOf(Math.max(...room))];
}

// A dragon is longer than it is wide: seen from the front or from behind it passes where it would not fit sideways.
const TURNS = { right: 0, front: Math.PI / 2, left: Math.PI, backLeft: -(3 * Math.PI) / 4, back: -Math.PI / 2, backRight: -Math.PI / 4 };

/** At its home each looks towards the middle. */
export const looksFrom = ({ at }) => (at[0] > 0 ? 'left' : 'right');

/** Who has which place: [[index of the place, who]]. Everybody has the place of its number; who lies (look.pose) and would lie on the ground takes a nest that is free instead. */
export function bedsFirst(list, homes) {
    const free = homes.map((home, i) => (home.nest && i >= list.length ? i : -1)).filter((i) => i >= 0);
    return list.map((one, i) => [one.look.pose === 'lie' && !homes[i].nest && free.length ? free.shift() : i, one]);
}

/** Where one that lies has its feet. */
export const bedOf = ({ at: [x, y, z], tall, nest }) => (nest ? [x + (x > 0 ? BACK : -BACK) * tall, y + RAISED * tall, z] : [x, y, z]);

/** A dragon round its feet, its snout towards +x. */
export function dragonBody(pose = 'stand', tall = TALL) {
    const { ahead, long, rump } = extentsOf(1, pose), middle = (ahead - long / 2) * tall;
    return [lying([middle, 0, 0], long * tall, (rump * tall) / 2)];
}
/** The body of one that is at home there. pose: the longest one is that of a sleeper; in a nest it is rolled up as short as one that sits. */
export const restingAt = (home, pose = 'lie') => posed(dragonBody(home.nest ? 'sit' : pose, home.tall), home.at, TURNS[looksFrom(home)]);

/** What stands in the cavern on the ground and is not only seen close up. */
export const thingsIn = (world) => world.things.filter((thing) => !thing.close).map(({ x, y = 0, z, height }) => upright([x, y, z], height * (height >= TREE ? TRUNK : WIDE), height));

// so often on its way it is asked for its room; how far aside it may go, in world units, the least first
const LOOKS = 24, BOWS = [0, ...Array.from({ length: 40 }, (_, i) => (i % 2 ? -0.1 : 0.1) * (1 + (i >> 1)))];

/** How much room a dragon has on its way from its home to the front, turned as it is seen there (flight.js); less than none: the first time it touches somebody. others: the solids of those who stay. */
export function roomOnWay(home, front, others, bow) {
    let least = Infinity;
    for (let i = 0; i <= LOOKS && least > 0; i++) {
        const on = INSIDE + ((CLOSE - INSIDE) * i) / LOOKS, { at, tall } = dragonOn(home, front, on, bow);
        least = Math.min(least, gapBetween(posed(dragonBody('stand', tall), at, TURNS[facingAt(home, front, on, true)]), others));
    }
    return least;
}
/** How far aside it has to go so that it touches nobody: as little as possible. */
export function bowOf(home, front, others) {
    const ways = [];
    for (const bow of BOWS) {
        const room = roomOnWay(home, front, others, bow);
        if (room > 0) return bow;
        ways.push({ bow, room });
    }
    return ways.reduce((best, way) => (way.room > best.room ? way : best)).bow;
}
