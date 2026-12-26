// What flies towards the child for a moment when a work is done at a bed: the weeds, and the harvest into the basket. Water and seed fall in the scene itself (pour.js); only over a bed drawn flat they fall here.
import { artPath } from '../art.js';
import { element } from '../base/dom.js';
import { calm } from '../calm.js';
import { WEED } from '../data/crops.js';

const WEEDS = 4, FALLS = { water: 'farm-drop', sow: 'farm-seed' }, FALLING = 14;

/** host: the screen; box: the bed on it, px { x, y, width, height }. what: 'water' | 'sow' | 'weed' | 'harvest'; harvest: { art, many, to: { x, y } }. -> resolves when it is over */
export function showWork(host, what, box, harvest = null) {
    if (calm()) return Promise.resolve();
    const middle = [box.x + box.width / 2, box.y + box.height * 0.6];
    const fly = async (node, [x, y], frames, timing) => {
        node.style.left = `${x}px`;
        node.style.top = `${y}px`;
        host.append(node);
        await node.animate(frames, { fill: 'both', ...timing }).finished.catch(() => {});
        node.remove();
    };
    const picture = (name, look) => Object.assign(element('img', `farm-piece ${look}`), { src: artPath(name), alt: '' });
    const spot = (i, many, down) => [box.x + box.width * (0.12 + (0.76 * (i + 0.5)) / many), box.y + box.height * (down + 0.2 * Math.sin(i * 5.3))];
    const falls = () => Array.from({ length: FALLING }, (_, i) => fly(element('i', `farm-piece ${FALLS[what]}`), spot(i, FALLING, 0.6), [
        { translate: '0 -60px', opacity: 0 }, { translate: '0 -46px', opacity: 1, offset: 0.2, easing: 'ease-in' }, { translate: '0 0', opacity: 1, offset: 0.85 }, { translate: '0 2px', opacity: 0 },
    ], { duration: 560, delay: i * 50 }));
    const works = {
        water: falls,
        sow: falls,
        weed: () => Array.from({ length: WEEDS }, (_, i) => fly(picture(WEED.art, 'farm-weed'), spot(i, WEEDS, 0.5), [
            { rotate: '0deg' }, { translate: '0 6px', scale: '1.1 0.85', offset: 0.25, easing: 'ease-out' }, { translate: `${(i - 1.5) * 34}px -78px`, rotate: `${(i % 2 ? 1 : -1) * 140}deg`, opacity: 1, offset: 0.7 }, { translate: `${(i - 1.5) * 52}px -30px`, rotate: `${(i % 2 ? 1 : -1) * 220}deg`, opacity: 0 },
        ], { duration: 760, delay: i * 90 })),
        harvest: () => Array.from({ length: harvest.many }, (_, i) => fly(picture(harvest.art, 'farm-fruit'), spot(i, harvest.many, 0.4), [
            { scale: '0.4', opacity: 0 }, { translate: '0 -44px', scale: '1.15', opacity: 1, offset: 0.35, easing: 'ease-in' }, { translate: `${harvest.to.x - middle[0]}px ${harvest.to.y - middle[1]}px`, scale: '0.7', opacity: 1 },
        ], { duration: 780, delay: i * 130 })),
    };
    return Promise.all(works[what]());
}
