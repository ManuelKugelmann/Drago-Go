// How a level is shown: at a slant in real depth (deep/deep.js), or flat from above (scene.js) where the device cannot do that.
import { fidelity, lighten } from '../fidelity.js';
import { createPace, visit } from '../scene3d/pace.js';
import { createDeep } from './deep/deep.js';
import { createWalker } from './deep/walker.js';
import * as flat from './scene.js';

/** The same as in scene.js. refit(): called when the level is shown in another way from now on and has to be fitted and drawn again. */
export function createScene(refit, ...args) {
    const scene = flat.createScene(...args);
    Object.assign(scene, { refit, pace: createPace(), deep: createDeep(scene, { lost() { scene.deep = null; restWalker(scene); refit(); }, ready: refit }) });
    return scene;
}

/**
 * From now on the dragon in the level is alive: scene.walker (deep/walker.js). It stays a still picture in the flat view and on
 * slow devices. root: the level's screen; draw(): draws the level again.
 */
export function wakeDragon(scene, root, friend, draw) {
    if (!scene.deep || fidelity() === 'light') return;
    try { scene.walker = createWalker(root, friend, draw); } catch (error) { console.warn(error); }
}

function restWalker(scene) {
    scene.walker?.leave();
    scene.walker = null;
}

export function useArt(scene, art) {
    flat.useArt(scene, art);
    scene.deep?.useArt();
}

export const resizeScene = (scene, canvas) => (scene.deep ? scene.deep.resize(canvas) : flat.resizeScene(scene, canvas));
export const drawScene = (scene, canvas, ...now) => (scene.deep ? scene.deep.draw(canvas, ...now) : flat.drawScene(scene, canvas, ...now));
export const tileAt = (scene, x, y) => (scene.deep ? scene.deep.tileAt(x, y) : flat.tileAt(scene, x, y));
/** Where a tile is in the picture that was drawn last: { x, y, unit } in CSS px, or null. */
export const spotOf = (scene, tile) => (scene.deep ? scene.deep.spotOf(tile) : scene.ground ? flat.spotOf(scene, tile) : null);

export function leaveScene(scene) {
    restWalker(scene);
    scene.deep?.leave();
    scene.deep = null;
}

/** ms between two pictures of a walk. Where the device cannot keep up the picture gets coarser; flat only where that does not help. */
export function notePace(scene, gap) {
    if (!scene.deep || !scene.pace.add(gap)) return;
    if (fidelity() === 'light') { visit.tooSlow = true; leaveScene(scene); } else { restWalker(scene); lighten(); }
    scene.refit();
}
