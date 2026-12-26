// Which picture stands on a blocked tile, which way round and how large: two neighbours never show the same picture the same way round,
// and only what covers nothing behind it grows larger. Pure: the same tiles always get the same.

// times its usual size, by the rows behind it that it may cover: none, for something is tapped or walked on there; one or two; three.
// A tree with all that room is grown up, more than twice as high as a young dragon; the ones by the way stay young trees.
const SMALL = [0.88, 1.02], LARGE = [1.08, 1.36], TALL = [1.9, 2.5];
export const ROOM = 3;
// the tiles laid before this one that the eye sees together with it, and how much the same picture there counts
const NEAR = [[-1, 0, 8], [0, -1, 4], [-1, -1, 2], [1, -1, 2], [-2, 0, 1], [0, -2, 1]];
const MIRRORED = 0.4; // the same picture the other way round counts this much of the same picture

/**
 * tiles: [{ x, y, kind }], row by row. names(kind): how many pictures that kind has. room(tile): how many rows behind it it may cover, 0 to ROOM.
 * some(x, y, n): 0..1, always the same for the same numbers.
 * -> the tiles, each with { pick: which of its kind's pictures, flip: mirrored, grown: times its usual size, aside: 0, as many tiles beside its middle }
 */
export function variedStands(tiles, { names, room, some }) {
    const laid = new Map(), at = (x, y, kind) => { const one = laid.get(`${x},${y}`); return one?.kind === kind ? one : null; };
    return tiles.map((tile) => {
        const { x, y, kind } = tile, count = Math.max(1, names(kind)), same = (a, b) => a && a.pick === b.pick && a.flip === b.flip;
        let ways = Array.from({ length: count * 2 }, (_, n) => ({ pick: n >> 1, flip: n % 2 === 1, luck: some(x, y, 30 + n) }));
        for (const beside of [at(x - 1, y, kind), at(x, y - 1, kind)]) { // never as the one to its left; nor as the one behind it, where there is a choice
            const other = ways.filter((way) => !same(beside, way));
            if (other.length) ways = other;
        }
        const seen = (way) => NEAR.reduce((sum, [dx, dy, much]) => { const one = at(x + dx, y + dy, kind); return sum + (one?.pick === way.pick ? much * (one.flip === way.flip ? 1 : MIRRORED) : 0); }, 0);
        const { pick, flip } = ways.map((way) => ({ ...way, seen: seen(way) })).sort((a, b) => a.seen - b.seen || a.luck - b.luck)[0];
        const free = room(tile), [least, most] = !free ? SMALL : free >= ROOM && kind === 'tree' ? TALL : LARGE, stands = { aside: 0, ...tile, pick, flip, grown: least + (most - least) * some(x, y, 6) };
        laid.set(`${x},${y}`, stands);
        return stands;
    });
}