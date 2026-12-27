// What there is to discover in a painted place (data/sights.js): which of it is meant by a tap that hits no thing and no ground. Pure.

/**
 * sights: of one place; u, v: shares of the painting from its upper left corner; tall: its height as a share of its width.
 * -> { id, stirs, say, at: [across, down, reach] } the nearest one whose reach the spot lies in, else null
 */
export function sightAt(sights, u, v, tall) {
    let best = null, least = Infinity;
    for (const { at: spots, ...sight } of sights ?? []) for (const at of spots) {
        const apart = Math.hypot(u - at[0], (v - at[1]) * tall) / at[2];
        if (apart <= 1 && apart < least) [best, least] = [{ ...sight, at }, apart];
    }
    return best;
}
