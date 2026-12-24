// A painting as a body: how far away every knot of a net over it is (a file of numbers beside the picture) puts it back into the room it was worked out in. Pure.
// world: { unit: [wide, high] what the painting shows in the plane z = 0, away: how far before that plane its painter's eye is }

/** The numbers of the file: { columns, rows, far (base64, two bytes each), scale: so many steps to a unit } -> the distances along the way the eye looks, a row after the other. */
export function unpackFar({ far, scale = 1 }) {
    const bytes = Uint8Array.from(atob(far), (letter) => letter.charCodeAt(0));
    return Float32Array.from({ length: bytes.length / 2 }, (_, i) => (bytes[2 * i] + 256 * bytes[2 * i + 1]) / scale);
}

/** Where a spot of the painting (u, v: shares from its upper left corner) lies, so far away. */
export const placeOf = ({ unit: [wide, high], away }, u, v, far) => [((u - 0.5) * wide * far) / away, ((0.5 - v) * high * far) / away, away - far];

/** -> { positions, uvs } for stage.mesh: two triangles for every cell of the net. middle: only so much of its width, in the middle, which the picture shows (then cut out of it). */
export function netMesh(world, { columns, rows }, far, middle = 1) {
    const first = Math.max(0, Math.floor(((1 - middle) / 2) * columns)), last = columns - first, wide = last - first, CORNERS = [[0, 0], [0, 1], [1, 0], [1, 0], [0, 1], [1, 1]];
    const positions = new Float32Array(wide * rows * 18), uvs = new Float32Array(wide * rows * 12);
    let p = 0, t = 0;
    for (let row = 0; row < rows; row++) for (let column = first; column < last; column++) for (const [right, down] of CORNERS) {
        const u = Math.min((1 + middle) / 2, Math.max((1 - middle) / 2, (column + right) / columns)), v = (row + down) / rows;
        positions.set(placeOf(world, u, v, far[(row + down) * (columns + 1) + column + right]), p);
        uvs[t] = (u - (1 - middle) / 2) / middle;
        uvs[t + 1] = v;
        p += 3;
        t += 2;
    }
    return { positions, uvs };
}
