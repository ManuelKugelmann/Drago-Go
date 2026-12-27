// Builds the scene behind the dragon: a painted (or code-drawn) backdrop, and small things floating through the air
// (motes.js); with "reduced motion" these stand still.
import { artUrl } from '../art.js';
import { LIGHTS } from '../data/light.js';
import { SCENES } from '../data/scenes.js';
import { VAULT_SKY } from '../data/vault.js';
import { hang } from './frame.js';
import { floatingMotes } from './motes.js';
import { vaultSheets } from './vault.js';

/** -> the scene element for a scene id; put it first inside the encounter sheet. light: of LIGHTS in data/light.js. vaulted: in the hollow world. */
export function buildScene(id, light = LIGHTS.day, vaulted = false) {
    const scene = SCENES[id] ?? SCENES.meadow;
    const box = document.createElement('div');
    box.className = 'encounter-scene';
    box.setAttribute('aria-hidden', 'true');
    box.dataset.floor = scene.floor;
    const [top, low] = vaulted ? VAULT_SKY : scene.sky;
    box.style.setProperty('--sky-top', top);
    box.style.setProperty('--sky-low', low);
    box.style.setProperty('--scene-ground', scene.ground);
    const backdrop = document.createElement('div');
    backdrop.className = 'encounter-backdrop';
    if (scene.art) backdrop.style.setProperty('--art', artUrl(scene.art));
    if (vaulted) backdrop.append(...vaultSheets(id));
    if (light !== LIGHTS.day) {
        const [r, g, b, faded = 0] = light.place;
        const veils = ['encounter-faded', 'encounter-light'].map((name) => Object.assign(document.createElement('div'), { className: name }));
        veils[0].style.opacity = faded;
        veils[1].style.background = `rgb(${r * 255} ${g * 255} ${b * 255})`;
        backdrop.append(...veils);
        if (light.lamps) {
            const lamps = document.createElement('div');
            lamps.className = 'encounter-lamps';
            lamps.style.setProperty('--art', artUrl(light.lamps));
            backdrop.append(lamps);
        }
    }
    box.append(backdrop, floatingMotes(scene.motes, light.motes ?? scene.motes.color));
    return box;
}

/** Hangs the picture so that its ground lies under the dragon. feet: px from the top of the screen. */
export function standOn(box, feet) {
    const at = hang({ width: box.clientWidth, height: box.clientHeight, feet, floor: Number(box.dataset.floor) });
    const { style } = box.querySelector('.encounter-backdrop');
    for (const [side, px] of Object.entries(at)) style[side] = `${px}px`;
}
