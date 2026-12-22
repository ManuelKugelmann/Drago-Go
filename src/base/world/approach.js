// How the home's camera comes up to a cavern before its world opens, and where it goes afterwards. Pure.
// A camera is { x, y, zoom } as in base/view.js: the scene point in the middle of the picture, and its size.
import { SCENE } from '../../data/base.js';

export const APPROACH_SECONDS = 0.9;
const MOST = 3; // closer than this the painted rock is only a blur

/** The cavern fills the picture from floor to ceiling. high: how much of the scene is seen at zoom 1, in scene units. */
export function cavernShot(room, high) {
    return { x: room.x + room.width / 2, y: room.floor - SCENE.roomHeight / 2, zoom: Math.min(MOST, Math.max(1, high / SCENE.roomHeight)) };
}

/** The overview with this cavern in the middle, as far as the scene can be panned. wide: what is seen, whole: all there is. */
export function overviewOn(room, overview, { wide, whole }) {
    if (whole <= wide) return overview;
    return { ...overview, x: Math.min(whole - wide / 2, Math.max(wide / 2, room.x + room.width / 2)) };
}

/** t: 0 at `from` .. 1 at `to`. The size changes evenly, and the way goes straight on the screen while it does. */
export function cameraBetween(from, to, t) {
    if (t <= 0) return { ...from };
    if (t >= 1) return { ...to };
    const s = t * t * (3 - 2 * t), ratio = to.zoom / from.zoom;
    const way = Math.abs(ratio - 1) < 1e-6 ? s : (1 - ratio ** -s) / (1 - 1 / ratio);
    return { x: from.x + (to.x - from.x) * way, y: from.y + (to.y - from.y) * way, zoom: from.zoom * ratio ** s };
}
