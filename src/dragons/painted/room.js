// How far a picture reaches round a point. Pure.
const SEEN = 8; // of 255: fainter than that nobody sees

/** data: the pixels of a picture (ImageData.data), wide × high, [x, y] a point in it. -> { left, right, up, down } in its pixels, 0 where nothing is */
export function roomAround(data, wide, high, [x, y]) {
    const room = { left: 0, right: 0, up: 0, down: 0 };
    for (let row = 0; row < high; row++) for (let column = 0; column < wide; column++) {
        if (data[(row * wide + column) * 4 + 3] <= SEEN) continue;
        room.left = Math.max(room.left, x - column);
        room.right = Math.max(room.right, column + 1 - x);
        room.up = Math.max(room.up, y - row);
        room.down = Math.max(room.down, row + 1 - y);
    }
    return room;
}
