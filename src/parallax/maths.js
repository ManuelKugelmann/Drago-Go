// How far painted layers move when a wide scene is panned. Pure.
// speed: 1 moves with the ground, less is farther away, more is nearer than the ground. 0 stands still like the sky.

/** How wide a layer must be so that it fills the view at every pan of the scene. */
export const layerWidth = (view, scene, speed) => view + Math.max(0, scene - view) * speed;

/** Where a layer that lies over the view stands when the scene is panned to its left and to its right end. */
export const layerShift = (view, scene, speed) => ({ from: 0, to: -Math.max(0, scene - view) * speed || 0 });
