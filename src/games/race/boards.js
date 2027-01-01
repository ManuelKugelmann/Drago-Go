// Which answer board of the gate ahead a finger means, where the boards are seen. Pure.

const FINGER = 48; // px: every board counts as at least so high, however small it still is over a gate far away

/** seen: [{ x, y, wide, tall }] the middle and size of each board as drawn, px, in the order of the arches; null or empty: none hang there. -> the arch, or -1 */
export function boardAt(seen, x, y) {
    let best = -1, least = Infinity;
    for (const [lane, board] of (seen ?? []).entries()) {
        const apart = Math.abs(x - board.x);
        if (apart > board.wide / 2 || Math.abs(y - board.y) > Math.max(FINGER, board.tall) / 2 || apart >= least) continue;
        [best, least] = [lane, apart];
    }
    return best;
}
