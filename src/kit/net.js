// A painting as a body: how far away every knot of a net over it is (a file of numbers beside the picture) puts it back into the room it was worked out in. Pure.
// world: { unit: [wide, high] what the painting shows in the plane z = 0, away: how far before that plane its painter's eye is }

/** The numbers of the file: { columns, rows, far (base64, two bytes each), scale: so many steps to a unit } -> the distances along the way the eye looks, a row after the other. */
export function unpackFar({ far, scale = 1 }) {
    const bytes = Uint8Array.from(atob(far), (letter) => letter.charCodeAt(0));
    return Float32Array.from({ length: bytes.length / 2 }, (_, i) => (bytes[2 * i] + 256 * bytes[2 * i + 1]) / scale);
}

/** Where a spot of the painting (u, v: shares from its upper left corner) lies, so far away. */
export const placeOf = ({ unit: [wide, high], away }, u, v, far) => [((u - 0.5) * wide * far) / away, ((0.5 - v) * high * far) / away, away - far];

// A net is { columns, rows, far, from, to }: so many cells over the painting. A painting that goes on in others beside it has columns before its first and after its last one:
// from, to: the first and the last knot of a row; left out it ends where the painting ends.

/** How far away a knot of the net is. */
export const knotAt = ({ columns, far, from = 0, to = columns }, column, row) => far[row * (to - from + 1) + column - from];
/** The knots round about a part of the painting (shares of it), as far as there are any: [first column, last column, first row, last row] */
export function knotsRound({ columns, rows, from = 0, to = columns }, [left, right], [top, bottom]) {
    const cells = (a, b, count, least, most) => [Math.min(most, Math.max(least, Math.floor(a * count))), Math.max(least, Math.min(most, Math.ceil(b * count)))];
    return [...cells(left, right, columns, from, to), ...cells(top, bottom, rows, 0, rows)];
}
/** How far away the painting is at a spot (shares of it), between the knots. */
export function farAt(net, u, v) {
    const { columns, rows, from = 0, to = columns } = net, x = Math.min(to - 1e-4, Math.max(from, u * columns)), y = Math.min(rows - 1e-4, Math.max(0, v * rows)), c = Math.floor(x), r = Math.floor(y);
    const [s, t] = [x - c, y - r], at = (i, j) => knotAt(net, c + i, r + j);
    return (at(0, 0) * (1 - s) + at(1, 0) * s) * (1 - t) + (at(0, 1) * (1 - s) + at(1, 1) * s) * t;
}

const ACROSS = [[0, 0], [0, 1], [1, 0], [1, 0], [0, 1], [1, 1]], ALONG = [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]];
/** The two triangles of a cell, as corners [right, down]: cut so that near rock stays with near rock, else the edge of what stands before the rest gets teeth. far(right, down): how far away a corner is */
export const trianglesOf = (far) => (Math.abs(far(0, 0) - far(1, 1)) < Math.abs(far(1, 0) - far(0, 1)) ? ALONG : ACROSS);

/** -> { positions, uvs } for stage.mesh: two triangles for every cell of the net. part: [first, last knot of a row], the columns over which the picture lies; without it: the painting itself. nearer: so many units before it */
export function netMesh(world, net, [first, last] = [0, net.columns], nearer = 0) {
    const { columns, rows } = net, across = last - first;
    const positions = new Float32Array(across * rows * 18), uvs = new Float32Array(across * rows * 12);
    let p = 0, t = 0;
    for (let row = 0; row < rows; row++) for (let column = first; column < last; column++) for (const [right, down] of trianglesOf((i, j) => knotAt(net, column + i, row + j))) {
        positions.set(placeOf(world, (column + right) / columns, (row + down) / rows, knotAt(net, column + right, row + down) - nearer), p);
        uvs[t] = (column + right - first) / across;
        uvs[t + 1] = (row + down) / rows;
        p += 3;
        t += 2;
    }
    return { positions, uvs };
}
