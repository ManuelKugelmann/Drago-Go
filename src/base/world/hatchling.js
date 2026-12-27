// Who comes out of the egg: painted alive, as a picture for the shell (src/hatch/shell.js), in which it rises and looks at the child.
import { mountDragon } from '../../dragons/canvas.js';
import { sceneRatio } from '../../scene3d/fitted.js';
import { element } from '../dom.js';

const MOST = 420, ASPECT = 1.5, FLOOR = 0.91; // px its picture has at most, the shape of its canvas, where its feet are until it says so

/** dragon: as inside() of care/egg.js gives it. -> { picture(): its canvas, or null; floor(): where its feet are, a share of its height; greet(): once, when it is out; pause(on), drop() } */
export function createHatchling({ node, stage, dragon }) {
    const holder = element('div', 'world-live');
    holder.style.width = `${Math.round((MOST * ASPECT) / sceneRatio())}px`;
    node.prepend(holder);
    let live = null, greeted = false;
    try { live = mountDragon(holder, dragon, { growth: 0, ground: true, look: 'child', lively: true, facing: 'front', mood: 'curious', shadow: false, sun: stage.sun }); } catch (error) { console.warn(error); }
    return {
        picture() { const canvas = holder.querySelector('canvas'); return live && canvas?.width ? canvas : null; },
        floor: () => parseFloat(holder.style.getPropertyValue('--dragon-floor')) / 100 || FLOOR,
        greet() { if (!greeted) { greeted = true; live?.action('nod'); } },
        pause(on) { holder.hidden = on; },
        drop() { live?.destroy(); holder.remove(); },
    };
}
