// The camp: the dragon cave, the garden gate, the goals board and the adventure cave as icons at the edge of
// the screen. (They used to stand on the map next to the player; there they covered what the child came to see.)

const CAVE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 64" width="72" height="64" aria-hidden="true">
<ellipse cx="36" cy="58" rx="30" ry="5" fill="rgb(40 50 30 / 0.3)"/>
<path d="M6 56c-2-22 6-44 30-46 24 2 32 24 30 46z" fill="#9a8f84" stroke="#5b5148" stroke-width="2.5" stroke-linejoin="round"/>
<path d="M14 52c0-16 6-32 22-34 5 1 9 4 12 8-10-2-22 6-26 26z" fill="#b9aea2" opacity=".8"/>
<path d="M24 56c-1-16 3-26 12-26s13 10 12 26z" fill="#2c2433" stroke="#5b5148" stroke-width="2"/>
<circle class="glow" cx="36" cy="46" r="7" fill="#ffb347" opacity=".85"/>
<path d="M30 12c2-5 6-8 6-8s4 3 6 8" fill="none" stroke="#6fa85a" stroke-width="3" stroke-linecap="round"/>
<circle cx="52" cy="22" r="3" fill="#6fa85a"/><circle cx="18" cy="30" r="2.5" fill="#6fa85a"/>
</svg>`;

const BOARD_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 64" width="72" height="64" aria-hidden="true">
<ellipse cx="36" cy="58" rx="26" ry="5" fill="rgb(40 50 30 / 0.3)"/>
<path d="M16 58V22M56 58V22" stroke="#6b4522" stroke-width="5" stroke-linecap="round"/>
<path d="M8 20l28-12 28 12z" fill="#c4623f" stroke="#6b4522" stroke-width="2.5" stroke-linejoin="round"/>
<rect x="12" y="20" width="48" height="28" rx="3" fill="#d9b26f" stroke="#6b4522" stroke-width="2.5"/>
<rect x="17" y="25" width="12" height="15" fill="#fff5d9" stroke="#a98f5c"/><rect x="32" y="24" width="11" height="13" fill="#fff5d9" stroke="#a98f5c"/><rect x="46" y="26" width="10" height="15" fill="#fff5d9" stroke="#a98f5c"/>
<g class="glow"><path d="M36 2l1.8 4.6L42.5 8l-4.7 1.4L36 14l-1.800-4.6L29.500 8l4.700-1.400z" fill="#ffd84d" stroke="#e0a82e"/></g>
</svg>`;

const MOUTH_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 64" width="72" height="64" aria-hidden="true">
<ellipse cx="36" cy="58" rx="30" ry="5" fill="rgb(40 50 30 / 0.3)"/>
<path d="M4 58c2-10 6-30 14-38 6-8 14-12 20-12s14 6 20 14c6 8 8 26 10 36z" fill="#7d7468" stroke="#4b423a" stroke-width="2.5" stroke-linejoin="round"/>
<path d="M20 58c0-18 6-30 16-30s16 12 16 30z" fill="#1d1826" stroke="#4b423a" stroke-width="2"/>
<path d="M26 58l4-9h12l4 9z" fill="#6b5d52"/><path d="M30 49l2-6h8l2 6z" fill="#857668"/>
<g class="glow"><circle cx="36" cy="38" r="4" fill="#8fe6ff"/><circle cx="29" cy="44" r="2" fill="#c9b8ff"/><circle cx="44" cy="45" r="2.4" fill="#8fe6ff"/></g>
</svg>`;

const GATE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 64" width="72" height="64" aria-hidden="true">
<ellipse cx="36" cy="58" rx="28" ry="5" fill="rgb(40 50 30 / 0.3)"/>
<path d="M12 58V26c0-14 10-22 24-22s24 8 24 22v32h-7V27c0-10-7-15-17-15s-17 5-17 15v31z" fill="#a8743f" stroke="#6b4522" stroke-width="2.5" stroke-linejoin="round"/>
<path d="M22 58V34h28v24z" fill="#d9b26f" stroke="#6b4522" stroke-width="2"/>
<path d="M29 34v24M36 34v24M43 34v24" stroke="#6b4522" stroke-width="2"/>
<g class="glow"><circle cx="16" cy="14" r="5" fill="#ff8fb0"/><circle cx="56" cy="14" r="5" fill="#ffd84d"/><circle cx="36" cy="6" r="5" fill="#fff"/></g>
<path d="M10 22c4-6 10-8 14-6M62 22c-4-6-10-8-14-6" fill="none" stroke="#5f9f48" stroke-width="3" stroke-linecap="round"/>
</svg>`;

const NEED_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 30" width="30" height="30" aria-hidden="true">
<path d="M15 2c7 0 12 4 12 10s-5 10-12 10c-1 0-2 0-3-.3L6 26l1-5.500C4.500 18.500 3 15.500 3 12 3 6 8 2 15 2z" fill="#fffaf0" stroke="#6b4522" stroke-width="1.8" stroke-linejoin="round"/>
<circle cx="12" cy="12.500" r="3.600" fill="#e8425a" stroke="#a3233b" stroke-width="1"/><circle cx="18.500" cy="11" r="3.300" fill="#e8425a" stroke="#a3233b" stroke-width="1"/>
<path d="M15 6.500c1-1.500 2.500-2 4-1.500" fill="none" stroke="#3f8f4f" stroke-width="1.600" stroke-linecap="round"/>
</svg>`;

/** Things the child has earned for good and that hang at the dragon cave. */
const KEEPSAKES = {
    'star-lantern': { label: 'Sternenlaterne', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 30" width="24" height="30" aria-hidden="true">
<path d="M12 1v5" stroke="#6b4522" stroke-width="2" stroke-linecap="round"/>
<circle class="glow" cx="12" cy="17" r="11" fill="#ffe680" opacity=".45"/>
<path d="M6 8h12l2 4v10l-2 4H6l-2-4V12z" fill="#fff3b0" stroke="#6b4522" stroke-width="1.8" stroke-linejoin="round"/>
<path d="M12 11l1.700 3.600 3.900.500-2.900 2.700.800 3.900-3.500-2-3.500 2 .800-3.900-2.900-2.700 3.900-.500z" fill="#ffc83d" stroke="#c98a12" stroke-width="1" stroke-linejoin="round"/>
</svg>` }
};

/**
 * Adds the camp to the map screen. screen: the element of the map screen. open: { home(), garden(), quests(), cave() }.
 * -> { show(kind), keepsake(id), need(label), badge(kind, text), lights(done) }; badge writes the small sign under an icon,
 * e.g. the number of dragons; lights: one little lantern at the goals for each goal of the day, lit when it is reached.
 */
export function createCamp(screen, open) {
    let opening = false;
    const bar = document.createElement('div');
    bar.className = 'camp-bar';
    const places = [
        { kind: 'home', svg: CAVE_SVG, icon: 'home', label: 'Meine Drachen' },
        { kind: 'garden', svg: GATE_SVG, icon: 'garden', label: 'Drachengarten' },
        { kind: 'quests', svg: BOARD_SVG, icon: 'goals', label: 'Ziele für heute' },
        // only there after a cave has been explored (see show)
        { kind: 'cave', svg: MOUTH_SVG, icon: 'adventure', label: 'Abenteuerhöhle', hidden: true }
    ].map((place) => {
        const element = document.createElement('button');
        element.type = 'button';
        element.className = `camp-marker camp-${place.kind}`;
        element.setAttribute('aria-label', place.label);
        // the painted icon; the drawn picture takes over if it does not load
        element.innerHTML = `<span class="camp-icon"><img src="${import.meta.env.BASE_URL}art/icons/painted/${place.icon}.webp" alt="" width="62" height="62"></span><span class="camp-sign"></span>`;
        element.querySelector('img').addEventListener('error', () => {
            element.querySelector('.camp-icon').innerHTML = place.svg;
        }, { once: true });
        element.hidden = Boolean(place.hidden);
        element.addEventListener('click', async () => {
            // a second tap while the screen is still opening would open it twice
            if (opening) return;
            opening = true;
            try {
                await open[place.kind]();
            } finally {
                opening = false;
            }
        });
        bar.append(element);
        return { ...place, element };
    });
    screen.append(bar);

    return {
        /** Lets an icon appear that was hidden so far. */
        show(kind) {
            const place = places.find((each) => each.kind === kind);
            if (place) place.element.hidden = false;
        },
        /** Hangs something the child has earned at the dragon cave, e.g. the star lantern of the adventure. */
        keepsake(id) {
            const home = places.find((place) => place.kind === 'home').element;
            const thing = KEEPSAKES[id];
            if (!thing || home.querySelector(`[data-keepsake="${id}"]`)) return;
            const span = document.createElement('span');
            span.className = 'camp-keepsake';
            span.dataset.keepsake = id;
            span.title = thing.label;
            span.innerHTML = thing.svg;
            home.append(span);
        },
        /** A thought bubble with a berry over the dragon cave while a dragon in there needs the child. */
        need(label) {
            const home = places.find((place) => place.kind === 'home').element;
            const words = label ? `Meine Drachen. ${label}` : 'Meine Drachen';
            if (label && home.getAttribute('aria-label') === words) return;
            home.querySelector('.camp-need')?.remove(); // a new need gets a new bubble: it bobs a few times and then rests
            home.setAttribute('aria-label', words);
            if (label) {
                const bubble = document.createElement('span');
                bubble.className = 'camp-need';
                bubble.innerHTML = NEED_SVG;
                home.append(bubble);
            }
        },
        lights(done) {
            const { element, label } = places.find((place) => place.kind === 'quests'), lit = done.filter(Boolean).length;
            element.querySelector('.camp-lights')?.remove();
            element.setAttribute('aria-label', `${label}: ${lit} von ${done.length} geschafft`);
            const string = document.createElement('span');
            string.className = 'camp-lights';
            string.innerHTML = done.map((is) => `<i${is ? ' class="lit"' : ''}></i>`).join('');
            element.append(string);
        },
        badge(kind, text) {
            const sign = places.find((place) => place.kind === kind)?.element.querySelector('.camp-sign');
            if (sign) sign.textContent = text;
        }
    };
}
