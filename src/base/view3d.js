// Where the camera stands in the dragons' home as a 3D scene. Pure.
// The world is the scene's own units: x to the right as in the layout, y up from the scene's lower edge, and
// z = 0 is the plane the dragons and things stand in – it is seen exactly where the scrolling page puts its
// buttons, so taps land on what is drawn. The rock face lies in front of it, the cavern walls behind.
import { SCENE } from '../data/base.js';
import { windowCamera } from '../scene3d/maths.js';

export const EYE = { distance: 900, height: 0.62 }; // how far the eye stands off, and how high (share of the scene's height)

/**
 * scrollLeft, viewWidth: of the scrolling element (px). unit: px per scene unit. worldWidth: the layout's width
 * (scene units). A world narrower than the view is centred, as the page does it.
 */
export function homeCamera({ scrollLeft, viewWidth, unit, worldWidth }) {
    const margin = Math.max(0, (viewWidth - worldWidth * unit) / 2);
    const left = (scrollLeft - margin) / unit, right = left + viewWidth / unit;
    return windowCamera({ eye: [(left + right) / 2, SCENE.height * EYE.height, EYE.distance], window: { left, right, bottom: 0, top: SCENE.height } });
}

/** A place of the scene (x, and y measured down from the top as the layout does) as a point of the world. */
export const worldPoint = (x, y, z = 0) => [x, SCENE.height - y, z];
