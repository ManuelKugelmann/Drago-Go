// Where the lily pads or pieces of ice lie on the open water before the bridge. Pure.
const COUNT = 8, LARGEST = 34, LEAST = 20; // px: half as wide as the nearest one; so much water they need

/** Always the same number, 0 .. 1, for the same i. */
export const hash = (i) => { const t = Math.sin(i * 127.1 + 311.7) * 43758.5453; return t - Math.floor(t); };

/**
 * top, bottom: where the open water begins and where the picture ends, px. flat(y): how high what lies on the water there is, as a share of its width
 * (eye.js). shore: where the near shore begins, px: they all keep in front of it.
 * -> [{ i, x, y, r, high, clear }], far ones first; r: half its width; clear: 0 .. 1, they go softly when hardly any water is in sight
 */
export function padsAt(width, top, bottom, time, flat, shore = Infinity) {
    const room = Math.min(bottom, Number.isFinite(shore) ? shore - LARGEST * flat(shore) - 4 : bottom) - top;
    if (room < LEAST) return [];
    return Array.from({ length: COUNT }, (_, i) => {
        const near = (i + 0.35) / COUNT, y = top + room * near + 1.6 * Math.sin(time * 1.1 + i * 2);
        const x = width * ((hash(i + 71) * 0.5 + i * 0.37) % 1.04) + 3 * Math.sin(time * 0.5 + i);
        return { i, x, y, r: 9 + 19 * near, high: flat(y), clear: Math.min(1, (room - LEAST) / 16) }; // nearer ones are seen more from above
    });
}
