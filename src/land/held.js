// What the child holds: the things lie in a row at the lower edge of the land, the one that is held stands out. Under a piece lies what it costs.
import { artPath } from '../art.js';
import { element } from '../base/dom.js';
import { MATERIALS } from '../care/materials.js';
import { HELD, HELD_NAMES, PIECES } from '../data/land.js';
import { pictureOf } from './things.js';

/** host: the land's screen. chosen(name): the child took another thing. -> { node, at(): what is held, take(name) } */
export function createHeld(host, chosen) {
    const node = element('div', 'land-held'), buttons = new Map();
    let held = HELD[0];
    node.setAttribute('role', 'toolbar');
    for (const name of HELD) {
        const button = element('button', 'land-thing');
        button.type = 'button';
        button.setAttribute('aria-label', HELD_NAMES[name] ?? PIECES[name].name);
        button.append(pictureOf(name));
        for (const material of MATERIALS) {
            if (!PIECES[name]?.price[material]) continue;
            const costs = Object.assign(element('img', 'land-costs'), { src: artPath(`things/material-${material}`), alt: '' });
            costs.onerror = () => costs.remove();
            button.append(costs);
        }
        button.addEventListener('click', () => take(name));
        buttons.set(name, button);
        node.append(button);
    }
    function take(name) {
        if (!buttons.has(name)) return;
        held = name;
        for (const [other, button] of buttons) button.setAttribute('aria-pressed', String(other === name));
        chosen(name);
    }
    host.append(node);
    take(held);
    return { node, at: () => held, take };
}
