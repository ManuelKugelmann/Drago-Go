// Stars are what the child earns by learning and caring; the garden is restored with them.
// The count of earned stars only ever grows: what the garden has cost is worked out from the finished steps.

/** Stars for one thing the child did. */
export const STARS_FOR = { task: 1, game: 3, dragon: 5, berries: 1, quest: 2, read: 1, lively: 1, sights: 2 }; // sights: all there is to discover in a place of the adventure

/** Stars for `reason`; an unknown reason gives none. */
export const starsFor = (reason) => (Object.hasOwn(STARS_FOR, reason) ? STARS_FOR[reason] : 0);

/** A stored star count as a whole number that is never negative. */
export const validStars = (value) => (Number.isFinite(value) && value > 0 ? Math.floor(value) : 0);

/**
 * earnStars for one store ({ update } as in storage/store.js):
 * earnStars(reason) adds the stars for 'task' | 'game' | 'dragon' | 'berries' and resolves to how many were added.
 */
export function earningWith(store) {
    return async function earnStars(reason) {
        const added = starsFor(reason);
        if (added > 0) await store.update('stars', 0, (stars) => validStars(stars) + added);
        return added;
    };
}
