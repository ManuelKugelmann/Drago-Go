// A flat area (meadow, water, square, wood) as triangles: an outline with holes, cut by earcut. Pure.
import earcut from 'earcut';
import { createBuilder } from './builder.js';
import { tidy } from './rings.js';

/**
 * Fills tidy outlines (first the outer one, then the holes; any winding) at height z.
 * Triangles face up; uv = the place in metres, so a picture laid on it tiles across areas without a seam; along: the direction it is turned to.
 */
export function fill(builder, rings, z, r = 1, g = 1, b = 1, [ax, ay] = [1, 0]) {
    const flat = [], holes = [];
    const first = builder.count;
    for (const ring of rings) {
        if (flat.length) holes.push(flat.length / 2);
        for (const [x, y] of ring) flat.push(x, y);
    }
    const cut = earcut(flat, holes);
    if (!cut.length) return;
    for (let i = 0; i < flat.length; i += 2) builder.vertex(flat[i], flat[i + 1], z, flat[i] * ax + flat[i + 1] * ay, flat[i + 1] * ax - flat[i] * ay, r, g, b);
    for (let i = 0; i < cut.length; i += 3) {
        const a = cut[i], p = cut[i + 1], q = cut[i + 2];
        const turn = (flat[p * 2] - flat[a * 2]) * (flat[q * 2 + 1] - flat[a * 2 + 1]) - (flat[p * 2 + 1] - flat[a * 2 + 1]) * (flat[q * 2] - flat[a * 2]);
        if (turn > 0) builder.triangle(first + a, first + p, first + q);
        else if (turn < 0) builder.triangle(first + a, first + q, first + p);
    }
}

/**
 * Adds an area to a builder. rings: [outer, hole, …], each [[x, y], …] in metres, closed or open, any winding.
 * options: z – its height; color – [r, g, b] 0–1 for a builder with colours.
 */
export function addArea(builder, rings, { z = 0, color = null } = {}) {
    const clean = [];
    for (const ring of rings) {
        const points = tidy(ring);
        if (points.length >= 3) clean.push(points);
        else if (!clean.length) return; // no outline, no area
    }
    if (clean.length) fill(builder, clean, z, ...(color ?? []));
}

/** One area as a mesh of its own. See addArea. */
export function areaMesh(rings, options = {}) {
    const builder = createBuilder({ colors: Boolean(options.color) });
    addArea(builder, rings, options);
    return builder.mesh();
}
