// Whether a house stands between the eye and the child, so the view can open it (materials.js, houseMaterial). Pure.
import { raised } from './scale.js';

/**
 * Whether houses open around the child they hide and trees before it turn to ghosts. Tried without since 25 December 2026, at the owner's wish: houses and trees are solid,
 * only the pin of the child shines through.
 */
export const SEE_THROUGH = false;

/** What the roof adds to a house, and the height of a house nobody told, in metres. */
export const ROOF_M = 2.5, UNTOLD_M = 5;

/** Where along the way from a to b (0 to 1) it crosses the line from p to q; null if it does not. */
function crossing([ax, ay], [bx, by], [px, py], [qx, qy]) {
    const dx = bx - ax, dy = by - ay, ex = qx - px, ey = qy - py, turn = dx * ey - dy * ex;
    if (!turn) return null;
    const along = ((px - ax) * ey - (py - ay) * ex) / turn, on = ((px - ax) * dy - (py - ay) * dx) / turn;
    return along >= 0 && along <= 1 && on >= 0 && on <= 1 ? along : null;
}

/** houses: things of the layer 'building' (decode.js). child, eye: [x, y, z]; landAt(x, y): the height of the land. */
export function isHidden(houses, child, eye, landAt) {
    const x0 = Math.min(child[0], eye[0]), x1 = Math.max(child[0], eye[0]), y0 = Math.min(child[1], eye[1]), y1 = Math.max(child[1], eye[1]);
    return houses.some(({ kind, box, parts, props }) => {
        if (kind !== 'area' || box[2] < x0 || box[0] > x1 || box[3] < y0 || box[1] > y1) return false;
        const low = raised(Number(props.render_min_height) || 0), high = raised(Number(props.render_height) || UNTOLD_M) + ROOF_M;
        return parts.some((rings) => rings.some((ring) => ring.some((p, i) => {
            const along = crossing(child, eye, p, ring[(i + 1) % ring.length]);
            if (along === null) return false;
            const over = child[2] + (eye[2] - child[2]) * along - landAt(child[0] + (eye[0] - child[0]) * along, child[1] + (eye[1] - child[1]) * along);
            return over >= low && over <= high;
        })));
    });
}

/** Whether the way from a to b comes within `gap` metres of a box: { min: { x, y }, max: { x, y } }. */
export function passes({ min, max }, a, b, gap) {
    let from = 0, to = 1;
    for (const [n, axis] of ['x', 'y'].entries()) {
        const low = min[axis] - gap - a[n], high = max[axis] + gap - a[n], step = b[n] - a[n];
        if (!step) { if (low > 0 || high < 0) return false; continue; }
        from = Math.max(from, Math.min(low / step, high / step));
        to = Math.min(to, Math.max(low / step, high / step));
    }
    return from <= to;
}
