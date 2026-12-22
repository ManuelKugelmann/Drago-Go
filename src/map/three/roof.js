// The sloping parts of roofs, and the roofs of towers. The light is baked into the vertex colours. Pure.
import { shadeOf } from './light.js';
import { SURFACE } from './surfaces.js';

/** A roof slope: faces up, lit by its tilt. u = metres along the eaves, v = metres up the slope, so tiles lie in rows. */
export function slope(builder, [a, b, c], height, roof, tiles = SURFACE.tiles, rise = 0) {
    const turn = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (turn === 0) return;
    const light = shadeOf([a, b, c]);
    const first = builder.count;
    // downhill, as a direction on the ground, and how much longer the slope is than its shadow
    const nx = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
    const flat = Math.hypot(nx, ny), side = turn > 0 ? 1 : -1;
    const dx = flat > 1e-9 ? (nx / flat) * side : 0, dy = flat > 1e-9 ? (ny / flat) * side : -1, longer = Math.hypot(flat, turn) / Math.abs(turn);
    builder.paint(tiles);
    for (const p of turn > 0 ? [a, b, c] : [a, c, b]) {
        // how far up the roof it is
        builder.mark(0, 0, 0, rise ? (255 * p[2]) / rise : 128);
        builder.vertex(p[0], p[1], height + p[2], p[1] * dx - p[0] * dy, -(p[0] * dx + p[1] * dy) * longer, roof[0] * light, roof[1] * light, roof[2] * light);
    }
    builder.triangle(first, first + 1, first + 2);
}

/** The roof of a tower from its eaves up: [how wide, how high], both as a share. */
export const TOWER_ROOFS = {
    spire: [[1, 0], [0, 1]],
    dome: [[1, 0], [1.07, 0.16], [0.97, 0.38], [0.66, 0.6], [0.26, 0.76], [0.11, 0.86], [0, 1]]
};
/** How much of a tower of this height is its roof. The top part of a tower is little else. */
export const roofRise = (area, height, top) => Math.min(1.7 * Math.sqrt(area), height * (top ? 0.85 : 0.45));

/** The roof of a tower: rings around its middle, one above the other. */
export function towerRoof(builder, outline, profile, low, rise, roof, tiles) {
    const [x, y] = centre(outline), at = ([px, py], [wide, high]) => [x + (px - x) * wide, y + (py - y) * wide, high * rise];
    for (let k = 1; k < profile.length; k++) {
        outline.forEach((a, i) => {
            const b = outline[(i + 1) % outline.length], [from, to] = [profile[k - 1], profile[k]];
            slope(builder, [at(a, from), at(b, from), at(b, to)], low, roof, tiles, rise);
            if (to[0] > 0) slope(builder, [at(a, from), at(b, to), at(a, to)], low, roof, tiles, rise);
        });
    }
}

const centre = (points) => [0, 1].map((k) => points.reduce((sum, p) => sum + p[k], 0) / points.length);
