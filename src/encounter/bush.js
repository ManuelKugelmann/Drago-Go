// Whether a touch in a meeting means a berry bush of the place: it lies on the bush's picture, and not on the dragon where that stands in front of it. Pure.

/**
 * bushes: [{ z, hit }] how far back each stands (larger: nearer) and whether the touch lies on its picture; dragon: the same for the dragon,
 * which without a z (while it walks) counts as in front of everything.
 */
export const meansBush = (bushes, dragon) => bushes.some((bush) => bush.hit && !(dragon.hit && (dragon.z ?? Infinity) >= bush.z));
