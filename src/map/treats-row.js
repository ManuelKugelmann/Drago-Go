// What the child has besides berries lies beside the basket: a few things with their number, each taken with a finger as a berry is.
import { besideBasket, treatsOf } from '../care/treats.js';
import { thingSvg } from '../base/things.js';
import { FOODS } from '../data/foods.js';

const PLACES = 3;

/** bar: the row of basket and portal, after: what stands before them. carry(button, thing()): makes a thing of it that can be thrown. told(id): one was tapped. -> { show(stored), of(id): its button or null } */
export function createTreatsRow(after, { carry, told }) {
    const row = Object.assign(document.createElement('div'), { className: 'camp-treats' });
    const places = Array.from({ length: PLACES }, () => {
        const button = Object.assign(document.createElement('button'), { type: 'button', className: 'camp-marker camp-treat', hidden: true, innerHTML: '<span class="camp-icon"></span><span class="camp-count"></span>' });
        const place = { button, id: null };
        carry(button, () => place.id);
        button.addEventListener('click', () => told(place.id));
        row.append(button);
        return place;
    });
    after.after(row);
    return {
        show(stored) {
            const have = treatsOf(stored), ids = besideBasket(stored, PLACES);
            places.forEach((place, i) => {
                const { button } = place, id = ids[i] ?? null, [icon, number] = button.children;
                button.hidden = !id;
                if (id && place.id !== id) icon.innerHTML = thingSvg(id);
                place.id = id;
                if (!id) return;
                number.textContent = have[id];
                button.setAttribute('aria-label', `${FOODS[id].many}: ${have[id]}`);
            });
        },
        of: (id) => places.find((place) => place.id === id)?.button ?? null,
    };
}
