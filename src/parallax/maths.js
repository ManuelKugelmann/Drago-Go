// How far painted layers move when a wide scene is panned. Pure.
// speed: 1 moves with the ground, less is farther away, more is nearer than the ground. 0 stands still like the sky.

/** How wide a layer must be so that it fills the view at every pan of the scene. */
export const layerWidth = (view, scene, speed) => view + Math.max(0, scene - view) * speed;

/** Where a layer that lies over the view stands when the scene is panned to its left and to its right end. */
export const layerShift = (view, scene, speed) => ({ from: 0, to: -Math.max(0, scene - view) * speed || 0 });

/**
 * The inside of a hollow, e.g. the back wall of a cavern: it lies in the scrolling scene, `depth` (0 to 1) behind the
 * ground, and stands in its place when the hollow is in the middle of the view. Counted from its own middle, so what
 * lies behind one hollow never slides into the next one.
 * -> { from, to }: its shift at both ends of the pan. `reach`: how far it is ever shifted while the hollow can be seen,
 * so its picture must be this much wider on each side.
 */
export function hollowShift({ x, width, view, scene, depth }) {
    const range = Math.max(0, scene - view), offset = (pan) => (range ? (pan + view / 2 - x - width / 2) * depth : 0);
    return { from: offset(0), to: offset(range), reach: ((view + width) / 2) * depth };
}

/**
 * How much larger a layer looks when the camera has gone towards the ground until that is `zoom` times as large: what
 * is nearer grows faster, the sky hardly at all. Infinity: the camera has gone through it.
 */
export function layerScale(speed, zoom) {
    const gone = speed * (1 - 1 / zoom);
    return gone < 1 ? 1 / (1 - gone) : Infinity;
}

/**
 * Where a layer stands along one axis when a camera looks at the scene. pan: how far the scene is panned (px), mid: the
 * middle of the view, start: where the layer's box begins when nothing is panned, rest: where it stands without a transform.
 * -> its shift in px, for a transform with its origin at the box's upper left corner
 */
export const cameraShift = ({ speed, scale, pan, mid, start, rest = start }) => mid + (start - pan * speed - mid) * scale - rest;
