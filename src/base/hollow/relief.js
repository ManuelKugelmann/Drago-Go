// The painted rock of the overview as a body: how far away every knot of a net over the picture is (public/art/deep/home.json) puts the picture back into the
// room it was worked out in. Pure.

/** The numbers of the file: { columns, rows, far (base64, two bytes each) } -> the distances along the way the eye looks, a row after the other. */
export function unpackFar({ far }) {
    const bytes = Uint8Array.from(atob(far), (letter) => letter.charCodeAt(0));
    return Uint16Array.from({ length: bytes.length / 2 }, (_, i) => bytes[2 * i] + 256 * bytes[2 * i + 1]);
}

/** Where a spot of the picture (u, v: shares from its upper left corner) lies, so far away. unit, away: of data/hollow.js */
export const placeOf = ({ unit: [wide, high], away }, u, v, far) => [((u - 0.5) * wide * far) / away, ((0.5 - v) * high * far) / away, away - far];

/** -> { positions, uvs } for stage.mesh: two triangles for every cell of the net */
export function rockMesh(world, { columns, rows }, far) {
    const positions = new Float32Array(columns * rows * 18), uvs = new Float32Array(columns * rows * 12), CORNERS = [[0, 0], [0, 1], [1, 0], [1, 0], [0, 1], [1, 1]];
    let p = 0, t = 0;
    for (let row = 0; row < rows; row++) for (let column = 0; column < columns; column++) for (const [right, down] of CORNERS) {
        const u = (column + right) / columns, v = (row + down) / rows;
        positions.set(placeOf(world, u, v, far[(row + down) * (columns + 1) + column + right]), p);
        uvs[t] = u;
        uvs[t + 1] = v;
        p += 3;
        t += 2;
    }
    return { positions, uvs };
}

const BEYOND = 2600, ROOM = 0.2; // units from the eye: farther than any rock, so that a cavern is seen through openings only; and so much larger to every side than its opening
/** The piece of a cavern's world that is seen through its opening, a place far away from here. aspect: of its picture. -> { corners, uv } for stage.panel: the lower edge of the picture lies a little below that of the opening */
export function vistaBehind(world, { box: [left, top, right, bottom] }, aspect) {
    const [wide, high] = world.unit, across = (right - left) * (1 + 2 * ROOM), down = (bottom - top) * (1 + 1.4 * ROOM);
    const x = (left + right) / 2, foot = bottom + (bottom - top) * 0.2 * ROOM, corner = (u, v) => placeOf(world, u, v, BEYOND);
    const shape = (across * wide) / (down * high), part = Math.min(1, shape / aspect), tall = Math.min(1, aspect / shape); // of the picture, so that it is not drawn out
    return { corners: [corner(x - across / 2, foot), corner(x + across / 2, foot), corner(x - across / 2, foot - down), corner(x + across / 2, foot - down)], uv: [0.5 - part / 2, 1 - tall, 0.5 + part / 2, 1] };
}

const WIDER = 1.24, HIGHER = 1.16, SUNK = 0.04, CLEARED = 0.75; // the heap that shuts an opening: larger than it, its foot a little below its lower edge; and how far it sinks when nearly all is cleared away
/**
 * The stones that shut an opening: they lie just behind all the rock round about, so they are seen through the opening only, and what has been cleared away sinks below its edge.
 * relief: { columns, rows, far: of unpackFar() }; left: 0 .. 1, how much still lies there; aspect: of their picture. -> corners for stage.panel
 */
export function heapInside(world, { columns, rows, far }, { box: [left0, top, right, bottom] }, left, aspect) {
    const [wide, high] = world.unit, across = (right - left0) * WIDER, down = Math.max((bottom - top) * HIGHER, (across * wide) / aspect / high), x = (left0 + right) / 2;
    const foot = bottom + down * (SUNK + CLEARED * (1 - left)), cells = (from, to, count) => [Math.max(0, Math.floor(from * count)), Math.min(count, Math.ceil(to * count))];
    const [c0, c1] = cells(x - across / 2, x + across / 2, columns), [r0, r1] = cells(foot - down, foot, rows);
    let deep = 0;
    for (let row = r0; row <= r1; row++) for (let column = c0; column <= c1; column++) deep = Math.max(deep, far[row * (columns + 1) + column]);
    const corner = (u, v) => placeOf(world, u, v, deep + 8);
    return [corner(x - across / 2, foot), corner(x + across / 2, foot), corner(x - across / 2, foot - down), corner(x + across / 2, foot - down)];
}
