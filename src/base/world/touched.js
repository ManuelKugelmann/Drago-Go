// Whether a finger means the dragon itself, or the ground beside it: its own picture says so, not the box around it.
const CELLS = [54, 36], THERE = 90; // of the small copy that is looked at; so much of a cell is dragon (0..255): its soft shadow is not
let small = null;

/** picture: its canvas, shown in `box` ({ left, top, width, height }, px); near: a finger may miss it by so many px. */
export function touched(picture, box, x, y, near = 0) {
    const [wide, high] = CELLS, at = [((x - box.left) / box.width) * wide, ((y - box.top) / box.height) * high], misses = [(near / box.width) * wide, (near / box.height) * high];
    small ??= Object.assign(document.createElement('canvas'), { width: wide, height: high }).getContext('2d', { willReadFrequently: true });
    small.clearRect(0, 0, wide, high);
    small.drawImage(picture, 0, 0, wide, high);
    return isThere(small.getImageData(0, 0, wide, high).data, wide, high, at, misses);
}

/** data: RGBA of wide x high cells; at, misses: in cells. Pure. */
export function isThere(data, wide, high, [x, y], [aside, over]) {
    for (let row = Math.max(0, Math.floor(y - over)); row <= Math.min(high - 1, Math.floor(y + over)); row++)
        for (let column = Math.max(0, Math.floor(x - aside)); column <= Math.min(wide - 1, Math.floor(x + aside)); column++) if (data[(row * wide + column) * 4 + 3] >= THERE) return true;
    return false;
}
