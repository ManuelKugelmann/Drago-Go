// The gate to the hollow world where the dragons live: it stands at the lower edge of the map wherever the child goes, across from the basket
// (view/solid/camp.js puts it there). Garden, goals and adventures are in there (src/base/).

import { artPath } from '../art.js';
import { lights } from '../kit/lights.js';
import { answered, heard } from '../kit/heard.js';

const GATE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 68 72" width="68" height="72" aria-hidden="true">
<ellipse cx="34" cy="67" rx="31" ry="5" fill="rgb(40 50 30 / 0.3)"/>
<path d="M4 67c0-8 3-10 4-20C9 22 18 6 34 5c16 1 25 17 26 42 1 10 4 12 4 20z" fill="#8d8698" stroke="#4b423a" stroke-width="2.5" stroke-linejoin="round"/>
<path d="M17 62V40c0-14 7-22 17-22s17 8 17 22v22z" fill="#2c6a68" stroke="#4b423a" stroke-width="2"/>
<g class="glow"><path d="M34 27c9 0 12 8 12 14s-5 13-12 13-10-6-10-11 4-9 9-9 7 4 7 7-3 5-6 5" fill="none" stroke="#b9f2dc" stroke-width="3" stroke-linecap="round"/></g>
</svg>`;

// what hangs at the cave: painted, and drawn where the picture does not load
const BERRY_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 24" aria-hidden="true"><circle cx="10" cy="15" r="8" fill="#b8443c"/><path d="M10 8c0-3 2-5 6-5-1 3-3 5-6 5z" fill="#4f8a4a"/></svg>`;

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
 * -> { element, keepsake(id), need(label), count(text), lights(done) }; count: the small sign under it, how many dragons live there;
 * lights: one little lantern at its arch for each goal of the day, lit when it is reached.
 */
export function createCamp(bar, enter) {
    const LABEL = 'Meine Drachen';
    let opening = false, need = null, goals = '';
    const element = document.createElement('button');
    element.type = 'button';
    element.className = 'camp-marker camp-gate';
    element.innerHTML = '<span class="camp-icon"></span><span class="camp-sign"></span>';
    const sign = element.querySelector('.camp-sign'), name = () => element.setAttribute('aria-label', [LABEL, need, goals].filter(Boolean).join('. '));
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
        count(text) { sign.textContent = text; },
    };
}
