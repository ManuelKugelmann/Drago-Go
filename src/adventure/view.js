// How a level is shown: as a painted landscape in depth (painted/painted.js), or the same painting lying still where the device cannot do that (painted/still.js).
// A level that has no painting: at a slant in real depth (deep/deep.js), or flat from above (scene.js).
import { LAST_DETAIL, PLAIN_FROM, detail } from '../fidelity.js';
import { stepDown, stepsSoon } from '../scene3d/fitted.js';
import { createPace, visit } from '../scene3d/pace.js';
import { createDeep } from './deep/deep.js';
import { createWalker } from './deep/walker.js';
import { createPainted } from './painted/painted.js';
import * as flat from './scene.js';

// ?slant shows a place that has a painted landscape the older way, ?still without its depth, to compare them.
const [SLANT, STILL] = ['slant', 'still'].map((look) => typeof location !== 'undefined' && new URLSearchParams(location.search).has(look));
let tooSlow = false; // a painted place in depth was too much for this device once: in this visit they all lie still from the start

/** The same as in scene.js. refit(): called when the level is shown in another way from now on and has to be fitted and drawn again. */
export function createScene(refit, ...args) {
    const scene = flat.createScene(...args);
    let shown = null;
    scene.shown = new Promise((done) => { shown = done; }); // through when the level itself is in the picture, and not only its sky
    // as a painted landscape where there is one, else at a slant; each gives way to the next when it cannot be shown
    const slant = () => createDeep(scene, { lost() { scene.deep = null; restWalker(scene); refit(); shown(); }, ready: refit, inSight: shown });
    const giveWay = (next) => () => { scene.deep = next(); if (!scene.deep) { restWalker(scene); shown(); } refit(); };
    const lies = (ready = refit) => createPainted(scene, { lost: giveWay(slant), ready, inSight: shown, still: true });
    const landscape = !SLANT && (STILL || tooSlow ? lies() : createPainted(scene, { lost: giveWay(() => lies() ?? slant()), ready: refit, inSight: shown }) ?? lies());
    Object.assign(scene, { refit, pace: createPace(), deep: landscape || slant(), lies });
    if (!scene.deep) shown(); // flat: with its first drawing
    return scene;
}

/** The level is seen as a painted landscape: of its pictures only those of its things are shown. */
export const isPainted = (scene) => Boolean(scene.deep && 'still' in scene.deep);

const paceNow = () => (detail('scene') >= LAST_DETAIL ? 'least' : detail('scene') >= PLAIN_FROM ? 'calm' : 'full');

/**
 * From now on the dragon in the level is alive: scene.walker (deep/walker.js). It stays a still picture in the flat view and where even the
 * last step of detail was too much for the device; on the last two steps it lives with fewer pictures a second. root: the level's screen; place: what the painting throws back on it (light.js); draw(): draws the level again, with what hangs over it, unless somebody walks: then it is drawn anyway.
 */
export function wakeDragon(scene, root, friend, place, draw) {
    scene.redraw = draw;
    if (!scene.deep || (scene.deep.still && detail('scene') >= LAST_DETAIL)) return;
    try { scene.walker = createWalker(root, friend, draw, place, paceNow(), () => scene.deep?.seenFrom?.()); } catch (error) { console.warn(error); }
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
/** The scenery answers a tap on it (sight: of tileAt; only a painted place has any), and sparks rise over the dragon for joy. */
export const stirScene = (scene, sight) => scene.deep?.stir?.(sight);
export const joyScene = (scene, tile) => scene.deep?.joy?.(tile);
/** Where a tile is in the picture that was drawn last: { x, y, unit } in CSS px, or null. */
export const spotOf = (scene, tile) => (scene.deep ? scene.deep.spotOf(tile) : scene.ground ? flat.spotOf(scene, tile) : null);

export function leaveScene(scene) {
    restWalker(scene);
    for (const one of [scene.deep, scene.next]) one?.leave();
    scene.deep = scene.next = null;
}

/**
 * ms between two pictures of a walk (only those: a level that stands is not drawn). Where the device cannot keep up the
 * picture gets coarser step by step: from the step without new light on there are fewer pictures of the dragon a second, and fewer still at the
 * last one. Where the last step did not help, a painted place lies still from then on, and any other is flat.
 */
export function notePace(scene, gap) {
    if (!scene.deep || scene.deep.still || scene.next || !scene.pace.add(gap, stepsSoon())) return;
    if (!stepDown()) { if (isPainted(scene)) return lieStill(scene); visit.tooSlow = true; leaveScene(scene); } else if (detail('scene') >= PLAIN_FROM) scene.walker?.slow(paceNow());
    scene.refit();
}

// The painting is hung without its depth beside the one that is seen, and takes its place when it is there.
function lieStill(scene) {
    tooSlow = true;
    restWalker(scene);
    scene.next = scene.lies(() => {
        const { deep, next } = scene;
        if (!deep || !next) return; // the level was left meanwhile
        Object.assign(scene, { deep: next, next: null });
        deep.leave();
        scene.refit();
    });
}
