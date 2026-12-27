// Which parts of a painted land make up a building site (landscape.js lays them). Every land has one back that goes round without a seam, and one or two pairs of banks (`bends` in themes.js): in one the river goes off to the right behind
// the bridge ('r'), in the other to the left ('l'). Any left bank stands beside any right one, at any width of the gap, except where both headlands would close the river. Pure.
export const BENDS = ['r', 'l'];
const PAIRS = [['r', 'r'], ['l', 'l'], ['l', 'r']]; // left, right bank; the last one: a lake that opens to both sides

/** -> { left, right, from }: the bends of the two banks, and where in the back the picture begins (0..1). bends: those the land has; last: the parts of the site before, the next one has other banks if there are any. */
export function partsFor(random, bends = BENDS, last = null) {
    const all = PAIRS.filter((pair) => pair.every((bend) => bends.includes(bend))), others = all.filter(([left, right]) => left !== last?.left || right !== last?.right), pairs = others.length ? others : all, [left, right] = pairs[Math.floor(random() * pairs.length)];
    return { left, right, from: random() };
}
