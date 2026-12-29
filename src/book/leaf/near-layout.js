// Where everything lies on the page of one dragon: its picture, its name, the writing, its crystals, its things. Pure.
const HOLDER = 1.5 / 0.85, LARGEST = 300; // a live dragon's box: so many times as wide as a grown dragon is high; px, its painting has no more to show
const FLOOR = 0.13; // of the picture's height: how far over its lower edge the dragon stands
const TALLEST = 1.28, BROADEST = 520; // the picture: height by width; px, more would only be empty round the dragon
export const NEAR_SMALL = { side: 17, top: 60, name: 26, words: 82, crystals: 30, things: 58, low: 8 }, NEAR_FULL = { side: 27, top: 64, name: 36, words: 98, crystals: 54, things: 92, low: 16 };

/** -> { box, arch, words, name, crystals, things: each { left, top, width, height }, dragon: { x, floor, size, holder }, small, plan: for borderOf (vines.js) } */
export function nearLayout(width, height) {
    const wide = width >= height, small = Math.min(width, height) < 330, { side, top, name, words, crystals, things, low } = small ? NEAR_SMALL : NEAR_FULL, room = (left, y, broad, high) => ({ left, top: y, width: broad, height: high });
    let box, column, y;
    if (wide) {
        const most = height - 16 - low - 12, broad = Math.min((width - 88) * 0.5, most * 1.25, BROADEST), high = Math.min(most, broad * TALLEST), top = 16 + (most - high) / 2;
        const first = small ? 72 : 88, written = Math.min(460, width - first - broad - 24 - side - 8), left = Math.max(first, (width - broad - 24 - written) / 2);
        box = { left, top, right: left + broad, bottom: top + high };
        column = room(box.right + 24, 0, written, 0);
        y = Math.max(small ? 14 : 66, (height - name - words - crystals - things - 14) / 2);
    } else {
        const broad = Math.min(width - 2 * (side + 6), BROADEST), left = (width - broad) / 2, free = height - top - low - name - words - crystals - things - 22, high = Math.min(free, broad * TALLEST);
        box = { left, top, right: left + broad, bottom: top + high };
        column = room(box.left + 2, 0, broad - 4, 0);
        y = box.bottom + 14 + (free - high) * 0.4;
    }
    const broad = box.right - box.left, high = box.bottom - box.top, size = Math.min(LARGEST, broad * 0.74, high * 0.74), at = (off, tall) => room(column.left, y + off, column.width, tall);
    const edge = { swing: 4, beat: 27, long: side * 0.62 }, upright = (x, from) => ({ from: [x, from], to: [x, height - 24], ...edge });
    const rows = { name: at(0, name), words: at(name, words), crystals: at(name + words, crystals), things: at(name + words + crystals + 8, things) };
    return {
        box, arch: Math.min(broad * 0.27, high * 0.3), ...rows, small, dragon: { x: (box.left + box.right) / 2, floor: box.bottom - high * FLOOR, size, holder: size * HOLDER },
        plan: {
            chains: wide ? (small ? [] : [{ from: [box.right + 18, 31], to: [width - 10, 31], half: 26 }]) : [{ from: [66, 31], to: [width - 10, 31], half: small ? 25 : 28 }],
            waves: [upright(width - side / 2 - 5, 64), ...(wide ? [] : [upright(side / 2 + 1, 76)])],
            keep: [{ left: 0, top: 0, right: 62, bottom: 66 }, { left: box.left - 7, top: box.top - 7, right: box.right + 7, bottom: box.bottom + 7 }, { left: column.left - 4, top: rows.name.top - 2, right: column.left + column.width + 4, bottom: rows.things.top + rows.things.height }],
        },
    };
}
