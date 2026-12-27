// Which parts of a painted land make up a building site (landscape.js lays them). Every land has one back that goes round without a seam, and two pairs of banks: in one the river goes off to the right behind
// the bridge ('r'), in the other to the left ('l'). Any left bank stands beside any right one, at any width of the gap, except where both headlands would close the river. Pure.
export const BENDS = ['r', 'l'];
const PAIRS = [['r', 'r'], ['l', 'l'], ['l', 'r']]; // left, right bank; the last one: a lake that opens to both sides

/** -> { left, right, from }: the bends of the two banks, and where in the back the picture begins (0..1). last: the parts of the site before, the next one has other banks. */
export function partsFor(random, last = null) {
    const pairs = PAIRS.filter(([left, right]) => left !== last?.left || right !== last?.right), [left, right] = pairs[Math.floor(random() * pairs.length)];
    return { left, right, from: random() };
}
