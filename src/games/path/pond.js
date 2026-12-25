// Stepping stones that lie as they please: which of them are neighbours, and every way from the first to the last. Pure.

/** Stones whose middles lie nearer than this (in widths of a stone) are neighbours; all others lie clearly further apart (tests/path-ponds.test.mjs). */
export const NEAR = 1.25;

/** stones: [[x, y]] -> for every stone the numbers of its neighbours */
export const neighboursOf = (stones) => stones.map(([x, y], at) => stones.flatMap(([a, b], other) => (other !== at && Math.hypot(a - x, b - y) < NEAR ? [other] : [])));

/** Every way from the first to the last stone that uses no stone twice; it stops looking after `most`. */
export function waysThrough(stones, most = Infinity) {
    const near = neighboursOf(stones), goal = stones.length - 1, ways = [], way = [0];
    const walk = () => {
        const head = way.at(-1);
        if (head === goal) { ways.push([...way]); return; }
        for (const next of near[head]) {
            if (ways.length >= most || way.includes(next)) continue;
            way.push(next);
            walk();
            way.pop();
        }
    };
    walk();
    return ways;
}
