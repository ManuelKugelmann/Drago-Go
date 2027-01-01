// Builds the scene behind the dragon: a painted (or code-drawn) backdrop, and small things floating through the air
// (motes.js); with "reduced motion" these stand still.
import { artPath, artUrl } from '../art.js';
import { LIGHTS } from '../data/light.js';
import { PLACES } from '../data/meetings.js';
import { SCENES } from '../data/scenes.js';
import { VAULT_SKY } from '../data/vault.js';
import { pictures } from '../kit/appear.js';
import { isWinter } from '../kit/winter.js';
import { dressPlace } from './dressed.js';
import { hang, isWide } from './frame.js';
import { floatingMotes } from './motes.js';
import { overcastSheet } from './overcast.js';
import { vaultSheets } from './vault.js';

const { stones: [STONE], drift: WATER } = PLACES.water; // the flat stone of the meeting at the water, and the water round it

const worn = new WeakMap(); // a place -> { light, season } it is dressed for
const hung = new WeakMap(); // a place -> the names of its paintings

/** The flat stone a dragon stands on where the painted ground carries nothing; washed: the colour of the water before its front, or none. It lies in the painting and takes its light. */
function flatStone(washed) {
    const stone = document.createElement('div'), picture = (art, name) => Object.assign(new Image(), { fetchPriority: 'high', src: artPath(art), className: name, alt: '', draggable: false }); // small, and without it the dragon stands on nothing
    stone.className = 'encounter-stone';
    stone.hidden = true;
    stone.style.setProperty('--stands', STONE.top / 2);
    stone.style.setProperty('--washes', WATER.wide);
    stone.append(picture(STONE.art, 'encounter-stone-top'));
    stone.firstChild.addEventListener('error', () => stone.classList.add('drawn')); // without its painting: a plain grey one
    if (washed) {
        const water = Object.assign(document.createElement('div'), { className: 'encounter-stone-water' });
        water.style.setProperty('--art', artUrl(WATER.art));
        water.style.backgroundColor = washed;
        stone.append(water);
    }
    return stone;
}

/** -> the scene element for a scene id; put it first inside the encounter sheet. light: of LIGHTS in data/light.js. vaulted: in the hollow world. */
export function buildScene(id, light = LIGHTS.day, vaulted = false) {
    const scene = SCENES[id] ?? SCENES.meadow;
    const box = document.createElement('div');
    box.className = 'encounter-scene';
    box.setAttribute('aria-hidden', 'true');
    box.dataset.scene = SCENES[id] ? id : 'meadow';
    const [top, low] = vaulted ? VAULT_SKY : scene.sky;
    box.style.setProperty('--sky-top', top);
    box.style.setProperty('--sky-low', low);
    box.style.setProperty('--scene-ground', scene.ground);
    const backdrop = document.createElement('div');
    backdrop.className = 'encounter-backdrop';
    backdrop.append(Object.assign(document.createElement('div'), { className: 'encounter-sheets' })); // what lies over the painting: the vault or grey clouds, and what stands near
    if (isWinter(light)) backdrop.dataset.hoar = '';
    if (vaulted) box.dataset.vaulted = '';
    else if (light.sky) box.dataset.sky = JSON.stringify(light.sky);
    if (scene.stone) backdrop.append(flatStone(scene.washed));
    if (light !== LIGHTS.day) {
        const [r, g, b, faded = 0] = light.place;
        const veils = ['encounter-faded', 'encounter-light'].map((name) => Object.assign(document.createElement('div'), { className: name }));
        veils[0].style.opacity = faded;
        veils[1].style.background = `rgb(${r * 255} ${g * 255} ${b * 255})`;
        backdrop.append(...veils);
        if (light.lamps) {
            const lamps = document.createElement('div');
            lamps.className = 'encounter-lamps';
            lamps.dataset.lamps = light.lamps;
            backdrop.append(lamps);
        }
    }
    box.append(backdrop, floatingMotes(scene.motes, light.motes ?? scene.motes.color));
    return box;
}

// The painting for a window of this shape, and what goes with it. scene: of data/scenes.js; broad: the one for wide windows
function paint(box, scene, broad) {
    const id = box.dataset.scene, backdrop = box.querySelector('.encounter-backdrop'), lamps = backdrop.querySelector('.encounter-lamps'), vaulted = 'vaulted' in box.dataset, { sky } = box.dataset;
    const near = broad && scene.wide.near ? [Object.assign(document.createElement('div'), { className: 'encounter-near' })] : [];
    for (const sheet of near) sheet.style.backgroundImage = artUrl(`deep/${id}-wide-near`);
    const art = broad ? scene.wide.art ?? `deep/${id}-wide-behind` : scene.art;
    if (art) backdrop.style.setProperty('--art', artUrl(art));
    hung.set(box, [art, vaulted && 'encounter/vault', vaulted && !broad && `deep/${id}-near`, near.length && `deep/${id}-wide-near`, (broad ? scene.wide : scene).stone === 'always' && STONE.art].filter(Boolean));
    backdrop.querySelector('.encounter-sheets').replaceChildren(...(vaulted ? vaultSheets(id, broad) : [sky && overcastSheet(id, broad, JSON.parse(sky))].filter(Boolean)), ...near);
    if (worn.has(box)) dressPlace(backdrop.querySelector('.encounter-sheets'), id, broad, worn.get(box));
    lamps?.style.setProperty('--art', artUrl(`${lamps.dataset.lamps}${broad ? '-wide' : ''}`));
    box.dataset.painted = broad ? 'wide' : 'upright';
}

/** Resolves when the painting of the place can be seen; to be asked after standOn(). */
export const painted = (box) => pictures(hung.get(box) ?? []);

/** The flat picture is what is seen of the place: it takes on snow or its season. now: { light: of weathered(), season: of seasonMix() }, both as outside. */
export function dress(box, now) {
    worn.set(box, now);
    if (box.dataset.painted) dressPlace(box.querySelector('.encounter-sheets'), box.dataset.scene, box.dataset.painted === 'wide', now);
}

/** Hangs the picture so that level ground lies under the dragon, or a flat stone where there is none. frame: of frameFor, where its feet are. */
export function standOn(box, frame) {
    const scene = SCENES[box.dataset.scene], backdrop = box.querySelector('.encounter-backdrop'), stone = backdrop.querySelector('.encounter-stone');
    const { clientWidth: width, clientHeight: height } = box, broad = Boolean(scene.wide) && (scene.wide.alone || isWide(width, height)), { floor, before = floor, level, stone: lies } = broad ? scene.wide : scene;
    if (box.dataset.painted !== (broad ? 'wide' : 'upright')) paint(box, scene, broad);
    const { off, ...at } = hang({ width, height, feet: frame.y, x: frame.x, floor: before, level, ...(broad ? { painting: scene.wide.shape } : {}) });
    const px = (lengths, style) => { for (const [side, length] of Object.entries(lengths)) style[side] = `${length}px`; };
    px(at, backdrop.style);
    if (!stone) return;
    stone.hidden = !lies || (lies === 'unlevel' && !off);
    px({ left: frame.x - at.left, top: frame.y - at.top, width: STONE.wide * frame.unit }, stone.style); // the middle of its upper side, in the painting
}
