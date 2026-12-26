// What the child holds: the things lie in a row at the lower edge of the land, the one that is held stands out. Under a piece lies what it costs.
import { element } from '../base/dom.js';
import { MATERIALS } from '../care/materials.js';
import { materialPicture } from '../clear/material.js';
import { HELD, HELD_NAMES, PIECES } from '../data/land.js';
import { pictureOf } from './things.js';

const FAR = 'spyglass', NEAR = HELD[0]; // the glove's place holds the spyglass too: the one that is not held lies small at its corner

/**
 * host: the land's screen. chosen(name): the child took another thing.
 * -> { node, at(): what is held, a name of HELD or 'spyglass', take(name): one of them; the place that is held already changes glove and spyglass }
 */
export function createHeld(host, chosen) {
    const node = element('div', 'land-held'), buttons = new Map();
    let held = null;
    node.setAttribute('role', 'toolbar');
    for (const name of HELD) {
        const button = element('button', 'land-thing');
        button.type = 'button';
        button.setAttribute('aria-label', HELD_NAMES[name] ?? PIECES[name].name);
        button.append(pictureOf(name));
        if (name === NEAR) button.append(Object.assign(pictureOf(FAR), { className: 'land-other' }));
        for (const material of MATERIALS) {
            if (!PIECES[name]?.price[material]) continue;
            button.append(materialPicture(material, 'land-costs'));
        }
        button.addEventListener('click', () => take(name));
        buttons.set(name, button);
        node.append(button);
    }
    function take(name) {
        const place = name === FAR ? NEAR : name;
        if (!buttons.has(place)) return;
        const far = name === FAR || (name === NEAR && held === NEAR), glove = buttons.get(NEAR), [hand, glass] = glove.querySelectorAll('canvas');
        held = far ? FAR : name;
        for (const [other, button] of buttons) button.setAttribute('aria-pressed', String(other === place));
        // glove and spyglass change places: the one that is held is the large one
        hand.classList.toggle('land-other', far);
        glass.classList.toggle('land-other', !far);
        glove.setAttribute('aria-label', HELD_NAMES[far ? FAR : NEAR]);
        node.toggleAttribute('data-far', far);
        chosen(held);
    }
    host.append(node);
    take(NEAR);
    return { node, at: () => held, take };
}
