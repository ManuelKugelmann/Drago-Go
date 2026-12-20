// Builds the scene behind the dragon: a painted (or code-drawn) backdrop that breathes very slowly, and small
// things floating through the air. All movement is CSS on transform and opacity, so a slow phone copes; with
// "reduced motion" everything stands still.
import { artUrl } from '../art.js';
import { SCENES } from '../data/scenes.js';

/** Where the dragon's feet are, as a share of the screen height (between the layouts with pad and with answers). */
const FEET_AT = 0.34;

/** -> the scene element for a scene id; put it first inside the encounter sheet. */
export function buildScene(id) {
    const scene = SCENES[id] ?? SCENES.meadow;
    const box = document.createElement('div');
    box.className = 'encounter-scene';
    box.setAttribute('aria-hidden', 'true');
    box.dataset.floor = scene.floor;
    box.style.setProperty('--sky-top', scene.sky[0]);
    box.style.setProperty('--sky-low', scene.sky[1]);
    box.style.setProperty('--scene-ground', scene.ground);
    const backdrop = document.createElement('div');
    backdrop.className = 'encounter-backdrop';
    if (scene.art) backdrop.style.setProperty('--art', artUrl(scene.art));
    // The dragon's feet are about a third down the screen; the picture is lifted until its ground is there.
    backdrop.style.setProperty('--lift', `${Math.max(0, Math.round((scene.floor - FEET_AT) * 100))}vh`);
    const air = document.createElement('div');
    air.className = `encounter-motes ${scene.motes.move}`;
    air.style.setProperty('--mote', scene.motes.color);
    for (let i = 0; i < scene.motes.count; i++) {
        const mote = document.createElement('span');
        const size = scene.motes.size * (0.6 + Math.random() * 0.8);
        mote.style.cssText = `left:${(Math.random() * 100).toFixed(1)}%;top:${(Math.random() * 60).toFixed(1)}%;`
            + `width:${size.toFixed(1)}px;height:${size.toFixed(1)}px;`
            + `animation-duration:${(9 + Math.random() * 9).toFixed(1)}s;animation-delay:${(-Math.random() * 18).toFixed(1)}s`;
        air.append(mote);
    }
    const shade = document.createElement('div');
    shade.className = 'encounter-shade';
    box.append(backdrop, air, shade);
    return box;
}

/**
 * Lifts the picture so that its ground lies under the dragon. feetY: where the dragon's feet are on the screen,
 * in px from the top – it differs between the layouts (number pad, answers to tap, long question), so the
 * encounter measures it after every change. The backdrop reaches 4 % beyond the screen on every side.
 */
export function standOn(box, feetY) {
    const height = box.clientHeight;
    const line = -0.04 * height + Number(box.dataset.floor) * height * 1.08;
    box.querySelector('.encounter-backdrop').style.setProperty('--lift', `${Math.max(0, Math.round(line - feetY))}px`);
}
