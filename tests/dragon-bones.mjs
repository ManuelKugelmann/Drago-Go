// Where the bones of a dragon as a 3D form are in a pose, worked out as three.js does it.
const TURNS = { x: (c, s) => [[1, 0, 0], [0, c, -s], [0, s, c]], y: (c, s) => [[c, 0, s], [0, 1, 0], [-s, 0, c]], z: (c, s) => [[c, -s, 0], [s, c, 0], [0, 0, 1]] };
const times = (a, b) => a.map((row) => [0, 1, 2].map((k) => row[0] * b[0][k] + row[1] * b[1][k] + row[2] * b[2][k])), on = (m, p) => m.map((row) => row[0] * p[0] + row[1] * p[1] + row[2] * p[2]);
const turnOf = ([x, y, z, order = 'XYZ']) => [...order].map((axis) => TURNS[axis.toLowerCase()](...[Math.cos, Math.sin].map((of) => of({ X: x, Y: y, Z: z }[axis])))).reduce(times);
/** Where every bone is in this pose, its body turned like that. */
export function placesIn(list, { hip, turns }, heading) {
    const out = {}, body = TURNS.y(Math.cos(heading), Math.sin(heading));
    for (const { key, up, at } of list) {
        const above = out[up], here = above ? on(above.turn, at.map((value, i) => value - above.rest[i])).map((value, i) => value + above.place[i]) : on(body, hip), own = turnOf(turns[key] ?? [0, 0, 0]);
        out[key] = { rest: at, place: here, turn: times(above ? above.turn : body, own) };
    }
    return out;
}
