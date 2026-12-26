// What is seen for a moment when a work is done at a bed: seeds fall, water runs out of the can, weeds fly off, the harvest flies into the basket.
import { artPath } from '../art.js';
import { element } from '../base/dom.js';
import { calm } from '../calm.js';
import { WEED } from '../data/crops.js';

const SEEDS = 12, DROPS = 18, WEEDS = 4, CAN = 78; // px: how wide the can is

/** host: the screen; box: the bed on it, px { x, y, width, height }. what: 'sow' | 'water' | 'weed' | 'harvest'; harvest: { art, many, to: { x, y } }. -> resolves when it is over */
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
    const way = box.x + box.width / 2 > host.clientWidth / 2 ? 1 : -1, from = box.x + box.width * (0.5 - way * 0.38); // the can comes from the inner side, where there is room for it
    const works = {
        sow: () => Array.from({ length: SEEDS }, (_, i) => fly(element('i', 'farm-piece farm-seed'), spot(i, SEEDS, 0.62), [
            { translate: '0 -70px', opacity: 0 }, { translate: '0 -50px', opacity: 1, offset: 0.2, easing: 'ease-in' }, { translate: '0 0', opacity: 1, offset: 0.8 }, { translate: '0 2px', opacity: 0 },
        ], { duration: 620, delay: i * 45 })),
        water: () => [
            fly(picture('farm/can', 'farm-can'), [from - CAN / 2 - way * CAN * 0.42, box.y - 52], [
                { opacity: 0, rotate: '0deg', scale: `${way} 1` }, { opacity: 1, rotate: `${way * 40}deg`, scale: `${way} 1`, offset: 0.2 },
                { translate: `${way * box.width * 0.76}px 0`, opacity: 1, rotate: `${way * 44}deg`, scale: `${way} 1`, offset: 0.85 }, { translate: `${way * box.width * 0.76}px -6px`, opacity: 0, rotate: '0deg', scale: `${way} 1` },
            ], { duration: 1600 }),
            ...Array.from({ length: DROPS }, (_, i) => fly(element('i', 'farm-piece farm-drop'), spot(way > 0 ? i : DROPS - 1 - i, DROPS, 0.6), [
                { translate: '-10px -64px', opacity: 0 }, { translate: '-8px -52px', opacity: 0.95, offset: 0.2, easing: 'ease-in' }, { translate: '0 0', opacity: 0.95, offset: 0.9 }, { translate: '0 0', opacity: 0 },
            ], { duration: 430, delay: 280 + i * 58 })),
        ],
        weed: () => Array.from({ length: WEEDS }, (_, i) => fly(picture(WEED.art, 'farm-weed'), spot(i, WEEDS, 0.5), [
            { rotate: '0deg' }, { translate: '0 6px', scale: '1.1 0.85', offset: 0.25, easing: 'ease-out' }, { translate: `${(i - 1.5) * 34}px -78px`, rotate: `${(i % 2 ? 1 : -1) * 140}deg`, opacity: 1, offset: 0.7 }, { translate: `${(i - 1.5) * 52}px -30px`, rotate: `${(i % 2 ? 1 : -1) * 220}deg`, opacity: 0 },
        ], { duration: 760, delay: i * 90 })),
        harvest: () => Array.from({ length: harvest.many }, (_, i) => fly(picture(harvest.art, 'farm-fruit'), spot(i, harvest.many, 0.4), [
            { scale: '0.4', opacity: 0 }, { translate: '0 -44px', scale: '1.15', opacity: 1, offset: 0.35, easing: 'ease-in' }, { translate: `${harvest.to.x - middle[0]}px ${harvest.to.y - middle[1]}px`, scale: '0.7', opacity: 1 },
        ], { duration: 780, delay: i * 130 })),
    };
    return Promise.all(works[what]());
}
