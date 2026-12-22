// Builds the scene behind the dragon: a painted (or code-drawn) backdrop that breathes very slowly, and small
// things floating through the air. All movement is CSS on transform and opacity, so a slow phone copes; with
// "reduced motion" everything stands still.
import { artUrl } from '../art.js';
import { SCENES } from '../data/scenes.js';
import { hang } from './frame.js';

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
    box.append(backdrop, air);
    return box;
}

/** Hangs the picture so that its ground lies under the dragon. feet: px from the top of the screen. */
export function standOn(box, feet) {
    const at = hang({ width: box.clientWidth, height: box.clientHeight, feet, floor: Number(box.dataset.floor) });
    const { style } = box.querySelector('.encounter-backdrop');
    for (const [side, px] of Object.entries(at)) style[side] = `${px}px`;
}
