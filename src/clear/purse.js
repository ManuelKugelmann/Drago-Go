// What the child has gathered, on a small board under the name of the place, beside it in a window wider than high; what comes away flies there.
import './clear.css';
import { element } from '../base/dom.js';
import { calm } from '../calm.js';
import { MATERIALS, validMaterials } from '../care/materials.js';
import { isWide } from '../encounter/frame.js';
import { count, hop } from '../motion.js';
import { materialPicture } from './material.js';

const NAMES = { stone: 'Steine', wood: 'Holz', crystal: 'Kristalle', fibre: 'Fasern' };
const FLIGHT = 620, APART = 130; // ms
const GAP = 10; // px beside the name

/** host: the place; name: the sign with its name; top(): so far down hang the signs, px. -> { show(materials), gain(gives, from: { x, y }, materials: the purse with it), place(), drop() } */
export function createPurse({ host, name, top }) {
    const node = element('p', 'clear-purse'), kinds = new Map(MATERIALS.map((kind) => {
        const one = element('span'), picture = materialPicture(kind), number = element('b', '', '0');
        one.append(picture, number);
        node.append(one);
        return [kind, { picture, number }];
    }));
    host.append(node);
    const label = (have) => node.setAttribute('aria-label', MATERIALS.map((kind) => `${NAMES[kind]}: ${have[kind]}`).join(', '));
    const place = () => {
        const beside = isWide(host.clientWidth, host.clientHeight), board = name.getBoundingClientRect(), left = board.right - host.getBoundingClientRect().left + GAP;
        node.classList.toggle('beside', beside);
        node.style.left = beside ? `${left}px` : '';
        node.style.top = `${beside ? Math.max(4, name.offsetTop + name.offsetHeight - node.offsetHeight) : top() + 6}px`;
    };
    place();
    return {
        node,
        place,
        /** So far down it reaches, px. */
        low: () => node.offsetTop + node.offsetHeight,
        show(value) {
            const have = validMaterials(value);
            for (const [kind, { number }] of kinds) number.textContent = have[kind];
            label(have);
        },
        async gain(gives, from, value) {
            const have = validMaterials(value), pieces = Object.entries(validMaterials(gives)).flatMap(([kind, many]) => Array.from({ length: many }, () => kind));
            label(have);
            const box = host.getBoundingClientRect();
            await Promise.all(calm() ? [] : pieces.map(async (kind, index) => {
                const one = materialPicture(kind, 'clear-find'), goal = kinds.get(kind).picture.getBoundingClientRect();
                const x = goal.left - box.left + goal.width / 2 - from.x, y = goal.top - box.top + goal.height / 2 - from.y;
                one.style.left = `${from.x}px`;
                one.style.top = `${from.y}px`;
                host.append(one);
                await one.animate([
                    { transform: 'scale(0.4)', opacity: 0 },
                    { transform: `translate(${index * 14 - 10}px, -46px) scale(1.2)`, opacity: 1, offset: 0.35, easing: 'ease-in' },
                    { transform: `translate(${x}px, ${y}px) scale(0.7)` },
                ], { duration: FLIGHT, delay: index * APART, fill: 'both' }).finished.catch(() => {});
                one.remove();
                hop(kinds.get(kind).picture, { high: 5 });
            }));
            for (const kind of new Set(pieces)) count(kinds.get(kind).number, have[kind]);
        },
        drop() { node.remove(); },
    };
}
