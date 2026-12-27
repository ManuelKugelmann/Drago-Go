// The child's berries: picked at berry bushes on the map, one for every task that is solved there, eaten by the dragons. Pure.

/** A new player starts with a few berries, so the first dragon can be fed at once. */
export const START_FOOD = 3;
/** The basket is full at this many; more berries stay on the bush. */
export const MAX_FOOD = 20;

export function addFood(have, gain) {
    return Math.min(MAX_FOOD, Math.max(0, Math.round(Number(have) || 0)) + Math.max(0, gain));
}

/** Berries that grew because the child walked, on top of what a bush has: so many at most wait for the next bush. */
export const MOST_EXTRA = 3;

/** One berry for one feeding. Never below zero. */
export function useFood(have) {
    return Math.max(0, Math.round(Number(have) || 0) - 1);
}
