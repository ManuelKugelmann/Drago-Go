// Boxes with their light baked in, as chimneys, beams, planters and posts are made of. Pure.
import { shade } from './light.js';

/** Where things lie on a roof or at a wall: from metres along [ax, ay] and to its left, seen from `at`, to a point of the map. */
export const placeAt = ([x, y], [ax, ay]) => (u, v) => [x + ax * u - ay * v, y + ay * u + ax * v];

const four = (builder, first) => { builder.triangle(first, first + 1, first + 2); builder.triangle(first, first + 2, first + 3); };

/** A level piece that faces up: from [u0, v0] to [u1, v1] of a place. */
export function slab(builder, place, [u0, v0, u1, v1], z, color) {
    const light = shade(0, 0, 1), first = builder.count;
    for (const [u, v] of [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]) builder.vertex(...place(u, v), z, u, v, ...color.map((part) => part * light));
    four(builder, first);
}

/** An upright box, open below. foot: how bright it is at its lower edge; lid: whether it has one; narrow: so many metres it is drawn in at the top, all round, as a bush is. */
export function box(builder, place, [u0, v0, u1, v1], low, high, color, { foot = 1, lid = true, narrow = 0 } = {}) {
    const ring = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => place(u, v)), top = [u0 + narrow, v0 + narrow, u1 - narrow, v1 - narrow];
    const upper = narrow ? [[top[0], top[1]], [top[2], top[1]], [top[2], top[3]], [top[0], top[3]]].map(([u, v]) => place(u, v)) : ring;
    ring.forEach((a, i) => {
        const b = ring[(i + 1) % 4], c = upper[(i + 1) % 4], d = upper[i], long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, light = shade((b[1] - a[1]) / long, (a[0] - b[0]) / long, 0), first = builder.count, paint = color.map((part) => part * light);
        builder.vertex(a[0], a[1], low, 0, low, ...paint.map((part) => part * foot));
        builder.vertex(b[0], b[1], low, long, low, ...paint.map((part) => part * foot));
        builder.vertex(c[0], c[1], high, long, high, ...paint);
        builder.vertex(d[0], d[1], high, 0, high, ...paint);
        four(builder, first);
    });
    if (lid) slab(builder, place, top, high, color);
}
