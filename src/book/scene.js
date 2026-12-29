// One land of the dragon book on the screen: its painting in a golden frame, its name, what is written about it (leaf/leaf.js) and its four dragons. Those already met stand there and
// come alive one after the other, one of them flies; of the others only a shadow shows behind a bush or a rock.
import { artPath, artUrl } from '../art.js';
import { BOOK_LANDS, BOOK_TEXT } from '../data/bookLands.js';
import { PLACES } from '../data/meetings.js';
import { SCENES } from '../data/scenes.js';
import { dragonImage, mountDragon } from '../dragons/canvas.js';
import { speak } from '../dragons/speech.js';
import { speaks } from '../kit/speaks.js';
import { nameOf } from '../map/three/sunlit.js';
import { element } from './element.js';
import { createFlier } from './flier.js';
import { createHide, groundOf } from './hide.js';
import { inLandLight } from './hour.js';
import { hidesFor } from './land.js';
import { dress } from './leaf/leaf.js';

const RESTS = 1000, AWAKE = 40; // ms between two pictures of a dragon
const TURN = { awake: 3200, pause: 1300 }; // ms one dragon is alive, and until the next one is
const WAYS = 62; // px at the lower edge, for the ways; as much at the upper one, for the sign and the signpost
const HOLDER = 1.5 / 0.85; // a live dragon's box: so many times as wide as a grown dragon is high

const px = (node, places) => Object.entries(places).forEach(([name, value]) => node.style.setProperty(name, `${value.toFixed(1)}px`));

function image(className, art) {
    const node = element('img', className);
    node.src = artPath(art);
    node.alt = '';
    node.addEventListener('error', () => node.remove());
    return node;
}

/** page: one of bookPages().pages. onDragon(entry, button): a dragon that was met was tapped. -> { root, light(dark: of darkNow()), place(layout, width, height), wake(), rest(), destroy() } */
export function createScene(page, onDragon) {
    const { category } = page, { likes, shade, pale, stone, rock, across, lives } = BOOK_LANDS[category], { art } = SCENES[category], hides = PLACES[category].hides;
    const root = element('section', 'book-land'), picture = element('div', 'book-painting');
    root.setAttribute('aria-label', page.name);
    const sign = element('button', 'book-sign leaf-title', page.name);
    root.append(picture, sign);
    const dressed = dress(root, page);

    let bubble = null, forget = 0, timer = 0, awake = null, resting = true;
    function say(text, over) {
        clearTimeout(forget);
        bubble?.remove();
        bubble = element('p', 'book-bubble', text);
        bubble.setAttribute('role', 'status');
        root.append(bubble);
        speaks(bubble);
        const all = root.getBoundingClientRect(), at = over.getBoundingClientRect(), wide = bubble.offsetWidth, tall = bubble.offsetHeight;
        const middle = at.left - all.left + at.width / 2, left = Math.min(Math.max(8, middle - wide / 2), all.width - wide - 8);
        const above = at.top - all.top - tall - 14, under = at.bottom - all.top + 14, below = above < WAYS && under + tall < all.height - WAYS;
        bubble.classList.toggle('book-bubble-below', below);
        px(bubble, { left, top: below ? under : Math.max(6, above), '--tip': Math.min(Math.max(18, middle - left), wide - 18) });
        forget = setTimeout(() => bubble?.remove(), 6000);
    }

    // The painting for this window: only the one that is needed is loaded.
    let hung = null, painted = null, dark = 0, onPale = false;
    const write = () => root.classList.toggle('book-pale', onPale && nameOf(dark) !== 'night'); // how the names are written (book.css)
    function hang({ art: layers, shade, pale }) {
        if (hung === layers[0]) return;
        hung = layers[0];
        if (shade) root.style.setProperty('--shade', shade); else root.style.removeProperty('--shade');
        onPale = Boolean(pale);
        write();
        picture.style.setProperty('--art', layers.map(artUrl).join(', '));
        painted = page.entries.every(({ known }) => known) ? null : groundOf(layers.at(-1));
    }
    const behind = hidesFor(hides, page.entries.filter(({ known }) => !known).length);
    const spots = page.entries.map((entry) => {
        const at = lives.findIndex(({ id }) => id === entry.dragon.species), { does, mood } = lives[at], facing = at % 2 ? 'left' : 'right';
        const spot = element('button', `book-spot book-spot-${entry.known ? does : 'hidden'}`), stand = element('span', 'book-stand');
        let hide = null;
        const before = entry.known ? null : behind.shift();
        const flier = entry.known && does === 'fly' ? createFlier(entry.dragon, { growth: entry.growth, mood, turned: facing === 'left', place: { name: category, much: 1 } }) : null;
        if (stone && !flier && before?.kind !== rock) spot.append(image('book-stone', stone));
        spot.append(...(flier?.nodes ?? [stand]));
        if (entry.known) {
            spot.append(element('span', 'book-name', entry.name));
            spot.addEventListener('click', () => onDragon(entry, spot));
        } else {
            spot.setAttribute('aria-label', BOOK_TEXT.unknown);
            hide = createHide(before);
            spot.append(...hide.nodes);
            spot.addEventListener('click', () => {
                spot.classList.remove('book-ducks');
                void spot.offsetWidth; // so that it starts anew
                spot.classList.add('book-ducks');
                say(`${BOOK_TEXT.hidden[0]} ${likes} ${BOOK_TEXT.hidden[1]}`, spot);
            });
        }
        root.append(spot);
        return { entry, spot, stand, hide, flier, at, live: null, how: { facing, mood, pose: does, ...(does !== 'lie' && { look: 'child' }) } };
    });
    sign.addEventListener('click', () => {
        const speaker = spots.find(({ live, how }) => live && how.mood !== 'sleepy') ?? spots.find(({ live }) => live);
        say(page.can, speaker?.spot ?? sign);
        if (!speaker) return;
        stir(speaker);
        speak(speaker.live, page.can);
    });

    function stir(next) {
        clearTimeout(timer);
        awake?.live?.set({ gap: RESTS });
        awake = next;
        awake.live.set({ gap: AWAKE });
        timer = setTimeout(() => { awake?.live?.set({ gap: RESTS }); timer = setTimeout(turn, TURN.pause); }, TURN.awake);
    }
    function turn() {
        const alive = spots.filter(({ live }) => live);
        if (resting || !alive.length || !root.isConnected || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        stir(alive[(alive.indexOf(awake) + 1) % alive.length]);
    }

    return {
        root,
        light(now) { dark = now; inLandLight(root, category, dark); write(); },
        /** layout: from leafLayout(), for a screen of so many px. Dragons are painted when they first have a place. */
        place(layout, screenWide, screenHigh) {
            const { picture: { left, top, width, height, across: broad }, sign: board, places } = layout;
            dressed(layout, screenWide, screenHigh);
            hang(broad ? across : { art: [art], shade, pale });
            px(picture, { left, top, width, height });
            px(sign, { left: board.left, top: board.top, 'max-width': board.width }); // as wide as the name
            spots.forEach((one) => {
                const at = places[one.at], { size } = at, { x, ground } = one.entry.known ? at : { ...at, ...at.hidden }, y = one.flier ? at.y : ground; // hidden: where one not met yet stands, if elsewhere
                px(one.spot, { left: x - size / 2, top: y - size, width: size, height: size });
                one.spot.style.zIndex = Math.round(ground);
                one.hide?.stand([(x - left) / width, (y - top) / height], painted);
                if (one.flier) one.flier.fit(size, ground - y);
                else if (one.entry.known) {
                    one.stand.style.width = `${size * HOLDER}px`;
                    one.live ??= mountDragon(one.stand, one.entry.dragon, { growth: one.entry.growth, ...one.how, ground: true, gap: RESTS, place: { name: category, much: 1 } });
                } else if (!one.stand.firstChild) one.stand.append(dragonImage(one.entry.dragon, Math.round(size * 1.1), { growth: 0.6 }));
            });
        },
        wake() { resting = false; root.classList.remove('book-rests'); clearTimeout(timer); timer = setTimeout(turn, 600); },
        rest() { resting = true; root.classList.add('book-rests'); clearTimeout(timer); awake?.live?.set({ gap: RESTS }); },
        destroy() { resting = true; clearTimeout(timer); clearTimeout(forget); spots.forEach(({ live, flier }) => (live ?? flier)?.destroy()); root.remove(); },
    };
}
