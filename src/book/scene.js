// One land of the dragon book on the screen: its painting in a golden frame, its name, what is written about it (leaf/leaf.js) and its dragons. Those already met are
// drawn there, each in the middle of something, some of them in the air; of the others only a shadow shows behind a bush or a rock.
import { calm } from '../calm.js';
import { BOOK_LANDS, BOOK_TEXT } from '../data/bookLands.js';
import { PLACES } from '../data/meetings.js';
import { SCENES } from '../data/scenes.js';
import { dragonImage, soonestStill, stillPainted } from '../dragons/canvas.js';
import { speaks } from '../kit/speaks.js';
import { nameOf } from '../map/three/sunlit.js';
import { element } from './element.js';
import { createHide, groundOf } from './hide.js';
import { inLandLight } from './hour.js';
import { hidesFor } from './land.js';
import { dress } from './leaf/leaf.js';
import { plateFor } from './plates.js';
import { landPrint } from './press/land.js';
import { hangPrint } from './press/picture.js';
import { pressReady, shadeOn } from './press/press.js';
import { createStill } from './press/still.js';

const LATE = 60; // ms: a painting that was not ready comes into sight softly
const WAYS = 62; // px at the lower edge, for the ways; as much at the upper one, for the sign and the signpost

const px = (node, places) => Object.entries(places).forEach(([name, value]) => node.style.setProperty(name, `${value.toFixed(1)}px`));

/** The painting of a land for a window that is wide or not: { art: its layers, shade } (bookLands.js) */
export function paintingOf(category, broad) {
    const { across, shade } = BOOK_LANDS[category];
    return broad ? across : { art: [SCENES[category].art], shade };
}

/** page: one of bookPages().pages. onDragon(entry, button): a dragon that was met was tapped. -> { root, light(dark: of darkNow()), place(layout, width, height): resolves when the painting is there or cannot be, destroy() } */
export function createScene(page, onDragon) {
    const { category } = page, { likes, stone, rock, lives } = BOOK_LANDS[category], hides = PLACES[category].hides;
    const root = element('section', 'book-land'), picture = element('div', 'book-painting');
    root.setAttribute('aria-label', page.name);
    const sign = element('button', 'book-sign leaf-title', page.name);
    root.append(picture, sign);
    const dressed = dress(root, page);

    let bubble = null, forget = 0;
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
    let hung = null, shown = null, painted = null, dark = 0;
    async function hang(layout) {
        const { art: layers, shade } = paintingOf(category, layout.picture.across), mine = shown = landPrint(layers, layout), asked = performance.now();
        dressFor(layers, shade);
        const print = await mine;
        if (!print || shown !== mine) return;
        picture.replaceChildren(print);
        if (performance.now() - asked > LATE && !calm()) print.animate({ opacity: [0, 1] }, 240);
    }
    function dressFor(layers, shade) {
        if (hung === layers[0]) return;
        hung = layers[0];
        if (shade) root.style.setProperty('--shade', shade); else root.style.removeProperty('--shade');
        painted = page.entries.every(({ known }) => known) ? null : groundOf(layers.at(-1));
    }
    const behind = hidesFor(hides, page.entries.filter(({ known }) => !known).length);
    const spots = page.entries.map((entry) => {
        const at = lives.findIndex(({ id }) => id === entry.dragon.species), { does, mood } = lives[at], facing = at % 2 ? 'left' : 'right';
        const spot = element('button', `book-spot book-spot-${entry.known ? does : 'hidden'}`), stand = element('span', 'book-stand');
        let hide = null;
        const before = entry.known ? null : behind.shift();
        const flies = entry.known && does === 'fly';
        const drawn = entry.known ? createStill(entry.dragon, { growth: entry.growth, mood, pose: does, facing, plate: plateFor(entry.dragon, does, at), place: { name: category, much: 1 } }) : null;
        if (stone && !flies && before?.kind !== rock) spot.append(element('span', 'book-stone'));
        spot.append(...(drawn ? [element('span', flies ? 'book-air-shade' : 'book-shade'), drawn.node] : [stand]));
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
        return { entry, spot, stand, hide, drawn, flies, at };
    });
    sign.addEventListener('click', () => {
        const known = spots.filter(({ drawn }) => drawn), speaker = known.find(({ at }) => lives[at].mood !== 'sleepy') ?? known[0];
        say(page.can, speaker?.spot ?? sign);
    });

    return {
        root,
        light(now) { dark = now; inLandLight(root, category, dark); root.classList.toggle('book-night', nameOf(dark) === 'night'); }, // then the names are written bright (book.css)
        /** layout: from leafLayout(), for a screen of so many px. Dragons are painted when they first have a place. */
        place(layout, screenWide, screenHigh) {
            const { picture: { left, top, width, height }, sign: board, places } = layout;
            dressed(layout, screenWide, screenHigh);
            px(picture, { left, top, width, height });
            const there = hang(layout);
            px(sign, { left: board.left, top: board.top, 'max-width': board.width }); // as wide as the name
            spots.forEach((one) => {
                const at = places[one.at], { size } = at, { x, ground } = one.entry.known ? at : { ...at, ...at.hidden }, y = one.flies ? at.y : ground; // hidden: where one not met yet stands, if elsewhere
                px(one.spot, { left: x - size / 2, top: y - size, width: size, height: size });
                one.spot.style.zIndex = Math.round(ground);
                const under = one.spot.querySelector('.book-stone');
                if (under) hangPrint(under, stone);
                one.hide?.stand([(x - left) / width, (y - top) / height], painted, size);
                if (one.drawn) {
                    px(one.spot, { '--high': ground - y });
                    one.drawn.fit(size);
                } else if (!one.stand.firstChild) {
                    const drawn = dragonImage(one.entry.dragon, Math.round(size * 1.1), { growth: 0.6, shadow: false }), shade = element('canvas', 'book-print');
                    one.stand.append(drawn, shade);
                    for (const there of [soonestStill(drawn), stillPainted(drawn).then(() => drawn)]) Promise.all([there, pressReady()]).then(([picture]) => shadeOn(shade, picture, picture.width / (size * 1.1))); // first what stands in for it
                }
            });
            return there;
        },
        destroy() { clearTimeout(forget); spots.forEach(({ drawn }) => drawn?.destroy()); root.remove(); },
    };
}
