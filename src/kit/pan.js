// A painting that is larger than the window, as numbers: what a camera sees of it that is moved and brought nearer by hand. Pure.
// seen: how it hangs in this window: { unit: px per unit in the plane z = 0, middle: [x, y] px where its middle lies when nothing is moved, size: [wide, high] units,
// away: of the eye, units, sides, above, below: units at either side, at the upper and at the lower edge that are never seen, most: so near it comes by hand }

const MOST = 5, BY_HAND = 2.2; // nearer than this a painting is only a blur; so near one comes by hand
const ROOM = 1.3;
const EDGE = { share: 0.18, least: 64 }; // so much of the window at either side means "go on there", px at least: a phone keeps its outermost strip for its own way back
const STEP = 0.6; // so much of the window the view goes on then

// A camera is { x, y, zoom }: the point (px of the picture at rest) that is in the middle of the window, and how much larger it is seen.

/** The camera as near to the one asked for as the picture allows: it never ends inside the window. */
export function within({ unit, middle, size, sides, above = 0, below = 0, most = BY_HAND }, { x, y, zoom }, width, height) {
    const near = Math.min(most, Math.max(1, zoom)), w = (size[0] / 2 - sides) * unit, h = (size[1] / 2) * unit, half = width / 2 / near;
    const tall = height / 2 / near;
    return { x: Math.min(middle[0] + w - half, Math.max(middle[0] - w + half, x)), y: Math.min(middle[1] + h - below * unit - tall, Math.max(middle[1] - h + above * unit + tall, y)), zoom: near };
}
/**
 * So many pixels across a painting of this size, units, needs at most in this window or in the same one turned on its side, when it just covers it. ratio: pixels that are painted per px.
 * It can be brought nearer by hand: up to `room` times it stays sharp.
 */
export const pixelsAcross = ([wide, high], width, height, ratio, room = ROOM) => Math.ceil((wide / Math.min(wide, high)) * Math.max(width, height) * ratio * room);
/** Where a tap means "go on there", as in a game to point and click in: -1 near the left edge of the window, 1 near the right one, else 0. */
export function edgeAt(x, width) {
    const edge = Math.max(EDGE.least, width * EDGE.share);
    return x < edge ? -1 : x > width - edge ? 1 : 0;
}
/** The camera gone on by one step. across, down: of edgeAt(). null: it cannot go on there. */
export function onwardTo(seen, camera, [across, down], width, height) {
    const next = within(seen, { ...camera, x: camera.x + (across * STEP * width) / camera.zoom, y: camera.y + (down * STEP * height) / camera.zoom }, width, height);
    return Math.hypot(next.x - camera.x, next.y - camera.y) * camera.zoom < 1 ? null : next;
}
/** The point of the picture at a point of the window. */
export const pointAt = ({ x, y, zoom }, [px, py], width, height) => [x + (px - width / 2) / zoom, y + (py - height / 2) / zoom];
/** Two fingers, or a wheel: what was at `from` of the window is now at `to`, and so many times larger. */
export function gripped(seen, camera, from, to, times, width, height) {
    const [x, y] = pointAt(camera, from, width, height), zoom = Math.min(seen.most ?? BY_HAND, Math.max(1, camera.zoom * times));
    return within(seen, { x: x - (to[0] - width / 2) / zoom, y: y - (to[1] - height / 2) / zoom, zoom }, width, height);
}

/** What such a camera sees of things of the page that lie in the window as it is at rest (transform-origin 0 0). */
export const shiftOf = ({ x, y, zoom }, width, height) => `translate(${width / 2 - x * zoom}px, ${height / 2 - y * zoom}px) scale(${zoom})`;

/** So near that the opening fills the window. */
export const nearShot = (box, width, height) => ({ x: box.x + box.width / 2, y: box.y + box.height / 2, zoom: Math.min(MOST, Math.max(width / box.width, height / box.height)) });

/** t: 0 at `from` .. 1 at `to`. The size changes evenly, and the way goes straight on the screen while it does. */
export function cameraBetween(from, to, t) {
    if (t <= 0) return { ...from };
    if (t >= 1) return { ...to };
    const s = t * t * (3 - 2 * t), ratio = to.zoom / from.zoom;
    const way = Math.abs(ratio - 1) < 1e-6 ? s : (1 - ratio ** -s) / (1 - 1 / ratio);
    return { x: from.x + (to.x - from.x) * way, y: from.y + (to.y - from.y) * way, zoom: from.zoom * ratio ** s };
}

/**
 * What such a camera sees of the plane z = 0, for scene3d/maths.js windowCamera(). aside: [x, y], units the eye has moved from its place: what lies far behind that
 * plane moves with it. -> { eye, window }
 */
export function eyeOn({ unit, middle, away }, { x, y, zoom }, [ax, ay], width, height) {
    const px = unit * zoom, at = [(x - middle[0]) / unit, (middle[1] - y) / unit];
    return { eye: [ax, ay, away], window: { left: at[0] - width / 2 / px, right: at[0] + width / 2 / px, bottom: at[1] - height / 2 / px, top: at[1] + height / 2 / px } };
}
/** How far the eye has gone aside with the camera, -1 .. 1: near rock passes what lies behind it while one pans. */
export const asideOf = ({ unit, middle, size }, { x }) => Math.max(-1, Math.min(1, (x - middle[0]) / (size[0] * 0.5 * unit)));
