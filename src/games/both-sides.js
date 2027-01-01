// Wrong answers on both sides of the right one. Where the typical mistakes all lie on one side of it, "the largest" or "the one farthest on" is right without a sum;
// so how many of them lie before it is drawn by whoever asks, and the place of the right one among them gives nothing away. Pure.

/**
 * before, after: the wrong ones on either side of the right one, each in the order in which they are to be taken; many: how many are wanted;
 * wanted: how many of them are to lie before it, a number drawn from 0 to `many`.
 * -> `many` of them, fewer where there are not so many; a side that has too few is filled up from the other one
 */
export function fromBothSides(before, after, many, wanted) {
    const first = before.slice(0, Math.max(wanted, many - after.length));
    return [...first, ...after.slice(0, many - first.length)];
}
