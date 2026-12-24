// The painted strips on the edges of the houses (public/art/map/edges.webp), and how one is laid. Pure.

export const ROWS = 8;
/** The strips in the picture from the top down: where each begins and ends, as shares of its height; metres: how much of a house the whole width of the picture is. */
export const EDGINGS = {
    eaves: { row: 0, from: 0.06, to: 0.80, metres: 8 }, gable: { row: 1, from: 0.25, to: 0.78, metres: 8 }, ridge: { row: 2, from: 0.18, to: 0.80, metres: 7 },
    moss: { row: 3, from: 0.22, to: 0.80, metres: 6 }, board: { row: 4, from: 0.08, to: 0.92, metres: 7 }, metal: { row: 5, from: 0.08, to: 0.92, metres: 6 },
    grass: { row: 6, from: 0.03, to: 0.97, metres: 7 }, ivy: { row: 7, from: 0.05, to: 0.97, metres: 22 }
};

/** Strips for a builder with colours; stand(x, y) is called for every vertex: the land there is its floor. */
export function strips(builder, stand) {
    /**
     * Two points of the upper rim of a strip and two of the lower one, both in the same direction; at: metres where it begins; floor: the place it stands at, else each point stands on its own;
     * part: which part of the painted strip it shows, from 0 at its upper rim to 1; own: the lower points stand on their own.
     */
    return (kind, [a, b], [c, d], long, at, color, floor = null, part = [0, 1], own = false) => {
        const { row, from, to, metres } = EDGINGS[kind], first = builder.count, u = [at / metres, (at + long) / metres], v = part.map((share) => 1 - (row + from + (to - from) * share) / ROWS);
        [[a, u[0], v[0]], [b, u[1], v[0]], [d, u[1], v[1]], [c, u[0], v[1]]].forEach(([p, s, t], i) => { stand(...((own && i > 1 ? null : floor) ?? p)); builder.vertex(p[0], p[1], p[2], s, t, ...color); });
        builder.triangle(first, first + 1, first + 2);
        builder.triangle(first, first + 2, first + 3);
    };
}
