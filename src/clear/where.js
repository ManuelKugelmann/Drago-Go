// Where the bubble with a question hangs in the window (ask.js): over the head of the dragon that asks, else under its feet or, in a low window, at the other side. Pure; all in px.
// spot: { x, y: the middle of its feet, height, keep: [left, right] of a thing that stays in sight beside the bubble }; where the bubble hangs over something else than the dragon, also
//       mouth: [x, y] of the dragon and mate: { left, right, top, foot }, which is then not covered, and low: from there on down lies something that would better stay free
// room: { wide, high, top: so far down hangs something }, size: { wide, high } of the bubble
const EDGE = 8, NARROW = 220, TAIL = 12, MOUTH = 0.72, FEET = 0.3; // EDGE: air round it; NARROW: the least width of a question; TAIL: room for the tail; MOUTH: how high the mouth is, a share of the dragon; FEET: so high points the tail of a bubble under it, so that it does not cross the dragon

const over = ({ y, height }, size) => y - height - TAIL - size.high;
const isUnder = ({ y }, room, size) => room.high - y - EDGE >= size.high + EDGE;
const isTight = (spot, room, size) => over(spot, size) < room.top + EDGE; // no room over its head

/** How wide the bubble may be, so that `keep` stays in sight; null: as wide as it is. */
export function narrowed(spot, room, size) {
    if (!spot.keep || !isTight(spot, room, size) || isUnder(spot, room, size) || room.wide <= room.high) return null;
    const free = (spot.x > room.wide / 2 ? spot.keep[0] : room.wide - spot.keep[1]) - 2 * EDGE;
    return free >= NARROW && free < size.wide ? free : null;
}

/** Over what it is about, over that and the dragon, or under them: the first place where it covers neither. */
function besideMate({ y, height, mate, low }, room, size, left) {
    const covers = (down) => left < mate.right && left + size.wide > mate.left && down < mate.foot && down + size.high > mate.top;
    const rows = [y - height - TAIL - size.high, Math.min(y - height, mate.top) - TAIL - size.high, y + EDGE, Math.max(y, mate.foot) + EDGE];
    for (const end of [low ?? room.high, room.high]) {
        const down = rows.find((row) => row >= room.top + EDGE && row + size.high <= end - EDGE && !covers(row));
        if (down !== undefined) return down;
    }
    return null;
}

/** -> { left, down, beside: it is not over the head, mouth: where the tail goes, [x, y] from its corner; undefined: as the style sheet says } */
export function hangs(spot, room, size) {
    const { x, y, height, mouth, mate } = spot, at = (left, down, beside, to) => ({ left, down, beside, mouth: to && [to[0] - left, to[1] - down] });
    const middle = Math.max(EDGE, Math.min(room.wide - size.wide - EDGE, x - size.wide / 2)), free = mate ? besideMate(spot, room, size, middle) : null;
    if (free !== null) return at(middle, free, free > y - height, mouth);
    if (!isTight(spot, room, size)) return at(middle, over(spot, size), false, mouth);
    if (isUnder(spot, room, size)) return at(middle, y + EDGE, true, mouth ?? [x, y - FEET * height]);
    if (room.wide <= room.high) return at(middle, room.top + EDGE, true, mouth);
    const right = x > room.wide / 2, left = right ? EDGE : room.wide - size.wide - EDGE, apart = right ? left + size.wide < x : left > x;
    return at(left, Math.max(room.top + EDGE, (room.high - size.high) / 2), true, mouth ?? (apart ? [x, y - MOUTH * height] : undefined));
}
