// Small things on the free ground of a level: a tuft of grass, a few flowers, a pebble. Nothing to tap; they stand at a depth
// of their own, so the dragon walks before some of them and behind others. Pure.
import { HEIGHT } from './land.js';

const SIDE = { from: 0.3, wide: 0.4 }; // where on its tile the middle of a group is, to the side
const SPREAD = { side: 0.4, back: 0.2, front: 0.12 }; // how far its things lie apart, tiles: back and front from the seam between the two tiles
const EDGE = [0.2, 0.8]; // nothing stands nearer to the side of its tile: a bank may swing in there
const FREE = ['high', 'low'];
const SIZES = [[0.8, 0.2], [0, 0.2], [0.4, 0.2]]; // of the things of a group, from and how much more by chance: clearly unequal, a tall one beside a low one

/**
 * Where they stand: in uneven groups of two or three, then open ground. A group lies on the seam between two tiles, one behind the
 * other, of the same level ground: who stands on the tile behind has it before the feet, who stands on the one in front has it
 * behind them. None where a thing, a tree or a rock stands, none beside a spot for a dragon's ability (a gap in the ground, ice, a heap:
 * the child has to see it plainly), none beside another group.
 * ground: of groundOf; standing: [{ x, y }] trees and rocks; some(x, y, n): 0..1, steady; share: of the seams that get a group.
 * -> [{ x, z: where in the level, tiles; lie: 'high' | 'low'; size, pick: 0..1; turned; alone: no thing that is tapped stands on a tile
 * beside it }], the farthest first
 */
export function smallOf(island, { lie, heightOf }, standing, some, share) {
    const level = (x, y, how) => lie(x, y) === how && heightOf(x, y) === HEIGHT[how];
    const near = (x, y, far, things = island.things) => things.some((thing) => Math.abs(thing.x - x) <= far && Math.abs(thing.y - y) <= far);
    const spots = island.things.filter(({ kind }) => kind === 'power');
    const clear = (x, y) => !standing.some((one) => one.x === x && one.y === y) && !near(x, y, 0) && !near(x, y, 1, spots);
    const groups = new Set(), things = [];
    for (let y = 0; y < island.height - 1; y++) {
        for (let x = 0; x < island.width; x++) {
            const how = lie(x, y);
            if (!FREE.includes(how) || !level(x, y, how) || !level(x, y + 1, how) || !clear(x, y) || !clear(x, y + 1)) continue;
            if (some(x, y, 21) >= share || [[-1, 0], [-1, -1], [0, -1], [1, -1]].some(([dx, dy]) => groups.has(`${x + dx},${y + dy}`))) continue;
            groups.add(`${x},${y}`);
            const middle = x + SIDE.from + SIDE.wide * some(x, y, 22), count = some(x, y, 23) < 0.45 ? 3 : 2, alone = !near(x, y, 1) && !near(x, y + 1, 1);
            for (let n = 0; n < count; n++) {
                const aside = (some(x, y, 30 + n) - 0.5) * SPREAD.side, deep = -SPREAD.back + (SPREAD.back + SPREAD.front) * some(x, y, 40 + n);
                things.push({ x: Math.max(x + EDGE[0], Math.min(x + EDGE[1], middle + aside)), z: y + 1 + deep, lie: how, size: SIZES[n][0] + SIZES[n][1] * some(x, y, 50 + n), pick: some(x, y, 60 + n), turned: n % 2 === 1, alone });
            }
        }
    }
    return things.sort((a, b) => a.z - b.z);
}

/**
 * Which of the kinds of its ground a thing is. kinds: [{ often, anywhere: it may stand beside a thing that is tapped (the others
 * look too much like one: a pebble beside a rock pile, flowers beside a berry bush) }] -> one of them, or none; pick: 0..1
 */
export function kindFor(kinds, { pick, alone }) {
    const may = kinds.filter((kind) => alone || kind.anywhere);
    let left = pick * may.reduce((sum, { often = 1 }) => sum + often, 0);
    return may.find(({ often = 1 }) => (left -= often) < 0) ?? may.at(-1) ?? null;
}

/**
 * All of them as one net of upright pieces, in the order given. looks(thing) -> { cell: [u0, v0, u1, v1] in the picture, shape: wide / tall,
 * tall: [least, most] tiles }; made(thing, tall): how tall it has to be made to show that tall, because the eye looks down on it
 * (uprightTall in eye.js). -> { positions, uvs, colors } (triangles)
 */
export function smallMesh(things, looks, made) {
    const positions = [], uvs = [], colors = [];
    for (const thing of things) {
        const { cell: [u0, v0, u1, v1], shape, tall: [least, most] } = looks(thing), tall = least + (most - least) * thing.size;
        const half = tall * shape / 2, low = HEIGHT[thing.lie], high = low + made(thing, tall), [left, right] = thing.turned ? [u1, u0] : [u0, u1];
        const corners = [[-half, low, left, v1], [half, low, right, v1], [-half, high, left, v0], [half, low, right, v1], [half, high, right, v0], [-half, high, left, v0]];
        for (const [aside, up, u, v] of corners) {
            positions.push(thing.x + aside, up, thing.z);
            uvs.push(u, v);
            colors.push(1, 1, 1, 1);
        }
    }
    return { positions, uvs, colors };
}
