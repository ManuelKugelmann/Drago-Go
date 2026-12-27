// What the child holds: the things lie in a row at the lower edge of the land, the one that is held stands out. Under a piece lies what it costs.
// Glove and shovel are always there; the places after them hold a page of pieces or of the garden's things, and the last place turns the page.
// Over the row hangs a slip with what the held thing costs, in numbers: nothing in the row moves for it.
import { element } from '../base/dom.js';
import { MATERIALS } from '../care/materials.js';
import { materialPicture } from '../clear/material.js';
import { HELD, HELD_NAMES, HELD_PAGES, PIECES } from '../data/land.js';
import { LAND_THINGS } from '../data/landThings.js';
import { smallThing } from './stood.js';
import { drawTurn, pictureOf } from './things.js';

const FAR = 'spyglass', NEAR = HELD[0]; // the glove's place holds the spyglass too: the one that is not held lies small at its corner
const COSTS_APART = 13; // px between the materials a thing costs

/**
 * host: the land's screen. chosen(name): the child took another thing.
 * -> { node, at(): what is held: a name of HELD, 'spyglass', a piece or a garden thing; take(name): one of them, its page comes into the row; the place that is
 *      held already changes glove and spyglass; choose(n): the n-th place of the row, from 0 }
 */
export function createHeld(host, chosen) {
    const node = element('div', 'land-held');
    const place = () => { const button = element('button', 'land-thing'); button.type = 'button'; node.append(button); return button; };
    const fixed = HELD.map(place), places = HELD_PAGES[0].map(place), turn = place(), leaf = element('canvas', ''), slip = element('div', 'land-price');
    const priceOf = (name) => PIECES[name]?.price ?? LAND_THINGS[name]?.price ?? {};
    let held = null, page = -1;
    node.setAttribute('role', 'toolbar');

    /** A place of the row holds a thing: its picture, and what it costs under it. */
    function fill(button, name) {
        const price = priceOf(name);
        button.dataset.holds = name;
        button.setAttribute('aria-label', HELD_NAMES[name] ?? PIECES[name]?.name ?? LAND_THINGS[name].name);
        button.replaceChildren(LAND_THINGS[name] ? smallThing(name) : pictureOf(name));
        MATERIALS.filter((material) => price[material]).forEach((material, n) => {
            const costs = materialPicture(material, 'land-costs');
            costs.style.right = `${n * COSTS_APART}px`;
            button.append(costs);
        });
        button.onclick = () => take(name);
    }
    const press = () => { for (const button of [...fixed, ...places]) button.setAttribute('aria-pressed', String(button.dataset.holds === (held === FAR ? NEAR : held))); };
    function show(next) {
        page = next;
        places.forEach((button, n) => fill(button, HELD_PAGES[page][n]));
        drawTurn(leaf, page, HELD_PAGES.length);
        press();
    }
    function take(name) {
        const far = name === FAR || (name === NEAR && held === NEAR), next = far ? FAR : name, glove = fixed[0], [hand, glass] = glove.querySelectorAll('canvas');
        const lies = HELD_PAGES.findIndex((names) => names.includes(next));
        if (!far && !HELD.includes(next) && lies < 0) return;
        held = next;
        if (lies >= 0 && lies !== page) show(lies); else press();
        // glove and spyglass change places: the one that is held is the large one
        hand.classList.toggle('land-other', far);
        glass.classList.toggle('land-other', !far);
        glove.setAttribute('aria-label', HELD_NAMES[far ? FAR : NEAR]);
        node.toggleAttribute('data-far', far);
        slip.replaceChildren(...MATERIALS.filter((material) => priceOf(held)[material]).map((material) => {
            const one = element('span', '');
            one.append(materialPicture(material), element('b', '', String(priceOf(held)[material])));
            return one;
        }));
        chosen(held);
    }
    HELD.forEach((name, n) => fill(fixed[n], name));
    fixed[0].append(Object.assign(pictureOf(FAR), { className: 'land-other' }));
    turn.classList.add('land-turn');
    turn.setAttribute('aria-label', HELD_NAMES.turn);
    turn.append(leaf);
    turn.addEventListener('click', () => show((page + 1) % HELD_PAGES.length));
    node.append(slip);
    host.append(node);
    show(0);
    take(NEAR);
    return { node, at: () => held, take, choose: (n) => (n < HELD.length ? take(HELD[n]) : n - HELD.length < places.length ? take(HELD_PAGES[page][n - HELD.length]) : n === HELD.length + places.length ? turn.click() : null) };
}
