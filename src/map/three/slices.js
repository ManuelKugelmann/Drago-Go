// The land around the child in slices, like a cake: what lies behind the eye need not be drawn, not even be reckoned. Pure.

/** In which of so many slices something lies, seen from their middle; the first one begins in the north, the others follow clockwise. */
export const sliceOf = (east, north, many) => Math.floor((Math.atan2(east, north) / (2 * Math.PI) + 1) * many) % many;

/**
 * The corners of a box around a slice, as x, y, z from its middle. from, to: how far it reaches, low, high: how deep and how high things are there, spare: so far they stand out over its sides, metres.
 */
export function cornersOf(slice, many, { from, to, low, high, spare = 0 }) {
    const half = Math.PI / many, turn = (slice * 2 + 1) * half, ahead = [Math.sin(turn), Math.cos(turn)], aside = [ahead[1], -ahead[0]], corners = [];
    // the outer edge is round: it stands out over the line between its two corners
    for (const [away, wide] of [[Math.max(0, from * Math.cos(half) - spare), from * Math.sin(half) + spare], [to + spare, (to + spare) * Math.tan(half) + spare]]) {
        for (const side of [-1, 1]) for (const z of [low, high]) corners.push([ahead[0] * away + aside[0] * wide * side, ahead[1] * away + aside[1] * wide * side, z]);
    }
    return corners;
}

/** Whether any of what lies between the corners may be seen. planes: the edges of the picture, { normal, constant }, looking inwards; x, y, z: where the middle of the slices is. */
export function mayBeSeen(corners, planes, x, y, z) {
    return planes.every(({ normal, constant }) => corners.some((one) => normal.x * (one[0] + x) + normal.y * (one[1] + y) + normal.z * (one[2] + z) + constant >= 0));
}

/** Whether all of what lies between the corners is nearer than this to a place, on the map; x, y: from the middle of the slices. */
export const isUnder = (corners, x, y, near) => corners.every((one) => Math.hypot(one[0] - x, one[1] - y) < near);

/** Seen from far above, a box as long as a whole slice reaches from under the eye to the far side of the world. So each has one for what is near and others for what is farther, up to these distances, metres. */
export const BANDS_M = [250, 340, 420, 640, 1000, 1700, 4000, Infinity];

/**
 * The boxes around things in so many slices. add(east, north, low, high): one of them, from the middle; spare: so far they stand out over their place, share: and so much of the distance.
 * -> { add, done() -> a list of boxes (cornersOf) for every slice }
 */
export function createBoxes(many, { spare = 0, share = 0 } = {}) {
    const found = Array.from({ length: many }, () => BANDS_M.map(() => null));
    return {
        add(east, north, low, high) {
            const away = Math.hypot(east, north), band = BANDS_M.findIndex((to) => away < to), bands = found[sliceOf(east, north, many)], one = bands[band] ??= { from: away, to: away, low, high };
            one.from = Math.min(one.from, away); one.to = Math.max(one.to, away); one.low = Math.min(one.low, low); one.high = Math.max(one.high, high);
        },
        done: () => found.map((bands, slice) => bands.filter(Boolean).map(({ from, to, low, high }) => cornersOf(slice, many, { from: from * (1 - share), to: to * (1 + share), low, high, spare })))
    };
}

/** The shortest run of slices with all that are seen. seen: true or false for each. -> [the first, how many] */
export function runOf(seen) {
    const many = seen.length;
    if (!seen.includes(true)) return [0, 0];
    let gap = 0, after = 0;
    for (let i = 0; i < many; i++) {
        let long = 0;
        while (long < many && !seen[(i + long) % many]) long++;
        if (long > gap) { gap = long; after = i + long; }
    }
    return [after % many, many - gap];
}

/** Whether a run of slices holds another one. */
export const holds = ([first, long], [other, needs], many) => needs === 0 || ((other - first + many) % many) + needs <= long || long >= many;
