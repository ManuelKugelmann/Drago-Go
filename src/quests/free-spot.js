// Where a small picture covers nothing that is read or tapped. Pure.
const EDGE = 6, STEP = 8; // px: from the window's edge; between two places that are tried

const covered = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));

/** size, room: { width, height } of the picture and the window; taken: what must stay in sight, { left, top, right, bottom } each; top: px it keeps from the upper edge.
 * In the middle at the top where that is free, else the first free place down the left and the right edge; where none is free, the one that covers least. -> { left, top } */
export function freeSpot(size, room, taken, top = 12) {
    const spots = [{ left: (room.width - size.width) / 2, top }];
    for (let y = top; y + size.height + EDGE <= room.height; y += STEP) spots.push({ left: EDGE, top: y }, { left: room.width - size.width - EDGE, top: y });
    let best = null, least = Infinity;
    for (const spot of spots) {
        const box = { ...spot, right: spot.left + size.width, bottom: spot.top + size.height }, much = taken.reduce((sum, one) => sum + covered(box, one), 0);
        if (much < least) [best, least] = [spot, much];
        if (!much) break;
    }
    return best;
}
