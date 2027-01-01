// Upright walls with whole windows. The light is baked into the vertex colours. Pure.
import { shade } from './light.js';
import { GABLE, STONES } from './marks.js';
import { CHURCH, SURFACE, WINDOW_M } from './surfaces.js';

/** A wall is this much darker where it meets the ground. */
const FOOT = 0.8;

/** Whole windows only: how many fit. A wall too narrow or too low for one has none. */
export const windows = (metres, each = WINDOW_M) => (metres < each * 0.6 ? 0 : Math.max(1, Math.round(metres / each)));

/**
 * Upright walls along an outline; the outside is on the right of the way round. uv counts windows, WINDOW_M each: u goes
 * along the walls, v up from the ground floor, or from the first floor for a part that stands on another. The windows of a
 * church are as high as a storey: a hall has one, a tower several; bay: how wide one is with the wall around it.
 */
export function walls(builder, points, base, top, { wall, church, facade, trim, stones, shift, bay = CHURCH.bay }, storeys) {
    const foot = base === 0 ? FOOT : 1;
    const from = base === 0 || church ? 0 : WINDOW_M, to = from + (church ? storeys * 4 : windows(top - base)) * WINDOW_M;
    builder.paint(church ? SURFACE.church : to > from ? facade : SURFACE.plain); // so low that no whole storey fits: nothing is painted on it
    const high = Math.min(STONES - 1, Math.round(to / WINDOW_M)) + (stones ? STONES : 0);
    let run = shift * WINDOW_M;
    for (let i = 0; i < points.length; i++) {
        const a = points[i], b = points[(i + 1) % points.length];
        const dx = b[0] - a[0], dy = b[1] - a[1], length = Math.hypot(dx, dy);
        if (!(length > 0)) continue;
        const light = shade(dy / length, -dx / length, 0);
        const red = wall[0] * light, green = wall[1] * light, blue = wall[2] * light;
        const wide = Math.min(GABLE - 1, windows(length, church ? bay : WINDOW_M)), end = run + wide * WINDOW_M;
        builder.mark(trim, 0, wide, high);
        const low = builder.vertex(a[0], a[1], base, run, from, red * foot, green * foot, blue * foot);
        builder.mark(trim, wide, wide, high);
        builder.vertex(b[0], b[1], base, end, from, red * foot, green * foot, blue * foot);
        builder.vertex(b[0], b[1], top, end, to, red, green, blue);
        builder.mark(trim, 0, wide, high);
        builder.vertex(a[0], a[1], top, run, to, red, green, blue);
        builder.triangle(low, low + 1, low + 2);
        builder.triangle(low, low + 2, low + 3);
        run = end;
    }
}
