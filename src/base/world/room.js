// The room everything takes in a cavern, as coarse bodies (src/space): so that no dragon stands in another one, in a bush or in a tree. Pure.
import { extentsOf } from '../../dragons/extents.js';
import { gapBetween } from '../../space/gap.js';
import { lying, posed, upright } from '../../space/solids.js';
import { CLOSE, INSIDE, dragonOn, facingAt } from './flight.js';
import { TALL, spotIn } from './spots.js';

const ASPECT = 768 / 1344; // of every painted world
const TREE = 2.5, TRUNK = 0.12, WIDE = 0.42; // from this height on a thing is a tree, and what stands on the ground is its trunk; how thick a trunk and a bush are, as shares of their height

// A dragon is longer than it is wide: seen from the front or from behind it passes where it would not fit sideways.
const TURNS = { right: 0, front: Math.PI / 2, left: Math.PI, backLeft: -(3 * Math.PI) / 4, back: -Math.PI / 2, backRight: -Math.PI / 4 };

/** Where the dragons live, [x, y, z] of their feet. At its home each looks towards the middle. */
export const homesIn = (world) => world.homes.map(([x, y, tall]) => spotIn(world.picture, ASPECT, { x, y, tall }));
export const looksFrom = ([x]) => (x > 0 ? 'left' : 'right');

/** A grown dragon round its feet, longer than it is wide: its snout towards +x. */
export function dragonBody(pose = 'stand') {
    const { ahead, long, rump } = extentsOf(1, pose), middle = (ahead - long / 2) * TALL;
    return [lying([middle, 0, 0], long * TALL, (rump * TALL) / 2)];
}
/** The body of one that is at home there. pose: the longest one is that of a sleeper. */
export const restingAt = (spot, pose = 'lie') => posed(dragonBody(pose), spot, TURNS[looksFrom(spot)]);

/** What stands in the cavern on the ground and is not only seen close up. */
export const thingsIn = (world) => world.things.filter((thing) => !thing.close).map(({ x, z, height }) => upright([x, 0, z], height * (height >= TREE ? TRUNK : WIDE), height));

// so often on its way it is asked for its room; how far aside it may go, in world units, the least first
const LOOKS = 24, BOWS = [0, ...Array.from({ length: 40 }, (_, i) => (i % 2 ? -0.1 : 0.1) * (1 + (i >> 1)))];

/** How much room a dragon has at the narrowest point of its way from its home to the front, turned as it is seen there (flight.js). others: the solids of those who stay. */
export function roomOnWay(home, front, others, bow) {
    let least = Infinity;
    for (let i = 0; i <= LOOKS; i++) {
        const at = INSIDE + ((CLOSE - INSIDE) * i) / LOOKS;
        least = Math.min(least, gapBetween(posed(dragonBody(), dragonOn(home, front, at, bow).at, TURNS[facingAt(home, front, at, true)]), others));
    }
    return least;
}
/** How far aside it has to go so that it touches nobody: as little as possible. */
export function bowOf(home, front, others) {
    const ways = BOWS.map((bow) => ({ bow, room: roomOnWay(home, front, others, bow) }));
    return (ways.find(({ room }) => room > 0) ?? ways.reduce((best, way) => (way.room > best.room ? way : best))).bow;
}
