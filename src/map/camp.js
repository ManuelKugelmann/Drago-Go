// The portal to the hollow world where the dragons live: it hangs in thin air at the lower edge of the map wherever the child goes, across from the basket
// (view/solid/camp.js puts it there). Garden, goals and adventures are in there (src/base/).

import { artPath } from '../art.js';
import { lights } from '../kit/lights.js';
import { OUTLINES } from '../kit/outlines.js';
import { answered, heard } from '../kit/heard.js';

const GATE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 62 72" width="62" height="72" aria-hidden="true">
<path d="M31 5c15-1 25 13 25 30S46 67 31 67 6 54 6 36 16 6 31 5z" fill="#14474f"/><path d="M31 16c9 0 15 9 15 20s-6 20-15 20-15-8-15-20 6-20 15-20z" fill="#3f8f88"/>
<g class="glow" fill="none" stroke-linecap="round"><path d="M31 5c16-2 27 13 26 31S46 68 30 67 5 53 6 35 16 7 31 5z" stroke="#b9f2dc" stroke-width="2.5"/>
<path d="M33 3c14 1 22 16 21 33S42 65 29 69 3 51 8 34 18 2 33 3z" stroke="#f3dc9a" stroke-width="1.5"/></g>
</svg>`;

// what hangs at the cave: painted, and drawn where the picture does not load
const BERRY_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 24" aria-hidden="true"><circle cx="10" cy="15" r="8" fill="#b8443c"/><path d="M10 8c0-3 2-5 6-5-1 3-3 5-6 5z" fill="#4f8a4a"/></svg>`;

/** How many are in there: the number, and what is counted ('berry' or 'dragon'). */
export const campCount = (what) => `<span class="camp-count"><span></span><span>${OUTLINES[what]}</span></span>`;

/** A painted thing in its holder; the drawn one takes over if the picture does not load. */
function hang(holder, art, svg) {
    const picture = Object.assign(new Image(), { alt: '', src: artPath(`things/${art}`) });
    picture.addEventListener('error', () => { holder.innerHTML = svg; }, { once: true });
    holder.append(picture);
}

/** Things the child has earned for good and that hang at the gate. */
const KEEPSAKES = {
    'star-lantern': { label: 'Sternenlaterne', art: 'starlamp', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 30" aria-hidden="true">
<path d="M12 1v6" stroke="#8b6b4d" stroke-width="1.5"/><path d="M12 7l3 7 7.500.700-5.700 5 1.700 7.300-6.500-3.900L5.500 27l1.700-7.300-5.700-5L9 14z" fill="#f0c96a" stroke="#8b6b4d" stroke-width="1.5" stroke-linejoin="round"/>
</svg>` }
};

/**
 * Adds the gate to the map screen. bar: the row at its lower edge. enter(): the child goes through it.
 * -> { element, keepsake(id), need(label), count(text), lights(done) }; count: how many dragons live there;
 * lights: one little lantern at its arch for each goal of the day, lit when it is reached.
 */
export function createCamp(bar, enter) {
    const LABEL = 'Meine Drachen';
    let opening = false, need = null, goals = '';
    const element = document.createElement('button');
    element.type = 'button';
    element.className = 'camp-marker camp-gate';
    element.innerHTML = `<span class="camp-icon"></span>${campCount('dragon')}`;
    const [number] = element.querySelector('.camp-count').children, name = () => element.setAttribute('aria-label', [`${LABEL}: ${number.textContent || 0}`, need, goals].filter(Boolean).join('. '));
    name();
    hang(element.firstElementChild, 'portal', GATE_SVG);
    element.addEventListener('click', async () => {
        // a second tap while the screen is still opening would open it twice
        if (opening) return;
        opening = true;
        heard();
        try {
            await enter();
        } finally {
            answered();
            opening = false;
        }
    });
    bar.append(element);

    return {
        element,
        /** Hangs something the child has earned at the gate, e.g. the star lantern of the adventure. */
        keepsake(id) {
            const thing = KEEPSAKES[id];
            if (!thing || element.querySelector(`[data-keepsake="${id}"]`)) return;
            const span = document.createElement('span');
            span.className = 'camp-keepsake';
            span.dataset.keepsake = id;
            span.title = thing.label;
            hang(span, thing.art, thing.svg);
            element.append(span);
        },
        /** A thought bubble with a berry over the gate while a dragon in there needs the child. */
        need(label) {
            if (label && need === label) return;
            element.querySelector('.camp-need')?.remove(); // a new need gets a new bubble: it bobs a few times and then rests
            need = label;
            name();
            if (!label) return;
            const bubble = document.createElement('span');
            bubble.className = 'camp-need';
            hang(bubble, 'berry', BERRY_SVG);
            element.append(bubble);
        },
        lights(done) {
            goals = `Ziele für heute: ${done.filter(Boolean).length} von ${done.length} geschafft`;
            name();
            element.querySelector('.lights')?.remove();
            const string = lights(done.length);
            string.all(done.map((is) => (is ? 'lit' : '')));
            element.append(string.node);
        },
        count(friends) { number.textContent = friends; name(); },
    };
}
