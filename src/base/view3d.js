// Where the camera stands in the dragons' home as a 3D scene. Pure.
// The world is the scene's own units: x to the right as in the layout, y up from the scene's lower edge, and
// z = 0 is the plane the dragons and things stand in – it is seen exactly where the scrolling page puts its
// buttons, so taps land on what is drawn. The rock face lies in front of it, the cavern walls behind.
import { SCENE } from '../data/base.js';
import { windowCamera } from '../scene3d/maths.js';

export const EYE = { distance: 900, height: 0.62 }; // how far the eye stands off, and how high (share of the scene's height)

const EDGE = 70; // the cave mouth reaches this many units out of the world's left edge

/**
 * scrollLeft, viewWidth: of the scrolling element (px). unit: px per scene unit. worldWidth: the layout's width
 * (scene units). A world narrower than the view is centred, as the page does it.
 * overscan (px): the picture is drawn this much wider on both sides than the view. It lies in the scrolling page
 * and moves with it, so between two drawings nothing swims against the dragons and no empty edge slides in. It
 * never reaches past the world's right end (the page could be panned further otherwise).
 * -> the camera, with `left` and `width`: where the picture lies in the world (px from the world's left edge).
 */
export function homeCamera({ scrollLeft, viewWidth, unit, worldWidth, overscan = 0 }) {
    const margin = Math.max(0, (viewWidth - worldWidth * unit) / 2), worldPx = worldWidth * unit;
    const width = Math.min(viewWidth + 2 * overscan, worldPx + EDGE * unit);
    const left = Math.max(-EDGE * unit, Math.min(scrollLeft - margin - overscan, worldPx - width));
    // the eye stays in the middle of what the child sees, wherever the picture's edges are
    const eye = [(scrollLeft - margin + viewWidth / 2) / unit, SCENE.height * EYE.height, EYE.distance];
    return { ...windowCamera({ eye, window: { left: left / unit, right: (left + width) / unit, bottom: 0, top: SCENE.height } }), left, width };
}

/** A place of the scene (x, and y measured down from the top as the layout does) as a point of the world. */
export const worldPoint = (x, y, z = 0) => [x, SCENE.height - y, z];
