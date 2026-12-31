// "Drachenbuch", after an old bestiary: every kind of dragon there is, each on the page of its own land. The page is turned at its corner, by a wiping finger, an arrow key
// or a thing out of another land at the lower edge.
import './book.css';

import { topScreen } from '../back.js';
import { calm } from '../calm.js';
import { BOOK_LANDS, BOOK_TEXT } from '../data/bookLands.js';
import { appear } from '../kit/appear.js';
import { createCorner } from '../kit/corner.js';
import { flip } from '../page-turn.js';
import { asSignpost } from '../signpost.js';
import { load } from '../storage/storage.js';
import { inSunlight } from '../sunset.js';
import { element } from './element.js';
import { inLandLight } from './hour.js';
import { leafLayout } from './leaf/layout.js';
import { lampLight } from './leaf/page.js';
import { bringNear } from './near.js';
import { bookPages } from './pages.js';
import { dropLands, landPrint } from './press/land.js';
import { hangPrint } from './press/picture.js';
import { closePress } from './press/press.js';
import { createScene, paintingOf } from './scene.js';

const SWIPE = 44; // px to the side that count as turning on
const AHEAD = 900; // ms a page lies open until the paintings of those beside it are got ready

/** Opens the book over the current screen, at the land of the newest friend. Resolves when the child closes it. */
export async function openBook() {
    const [friends, growth, adventure, explore] = await Promise.all([load('friends', []), load('growth', {}), load('adventure', {}), load('explore', null)]);
    const { pages, crystals } = bookPages(friends, growth, adventure, explore, Date.now());
    const newest = friends.at(-1)?.category;
    let at = Math.max(0, pages.findIndex((page) => page.category === newest)), scene = null, layout = null;

    return new Promise((done) => {
        const screen = element('div', 'book');
        screen.setAttribute('role', 'dialog');
        screen.setAttribute('aria-modal', 'true');
        screen.setAttribute('aria-label', BOOK_TEXT.title);
        const back = element('button', 'book-close secondary', 'Zurück'), sheet = element('div', 'book-sheet'), lands = element('div', 'book-lands'), ways = element('nav', 'book-ways');
        ways.setAttribute('aria-label', BOOK_TEXT.lands);
        const corner = createCorner({ side: 'right', label: 'Nächste Seite', turn: () => go(wrap(at + 1), 1) });
        sheet.append(lands, corner.node, ways);
        screen.append(back, sheet);
        asSignpost(back);
        let dark = 0;
        function light(now) {
            dark = now;
            lampLight(screen, dark);
            if (!scene) return;
            scene.light(dark);
            inLandLight(screen, pages[at].category, dark); // the ways, the way out and a dragon that comes near
        }
        const unlight = inSunlight(light);

        const wrap = (n) => (n + pages.length) % pages.length;
        const printed = []; // when each of them is there
        let things = [], sized = ''; // what leads to each land, for a screen of this size
        function thingOf(to) {
            const thing = element('span', 'book-way-thing');
            printed.push(hangPrint(thing, `book/${pages[to].category}`, { fine: 0.5, engraved: 0.5 }));
            return thing;
        }
        function drawWays() {
            ways.replaceChildren(...layout.ways.map(({ x, y, land, step }) => {
                const to = land ?? wrap(at + step), way = element('button', 'book-way');
                way.append(things[to] ??= thingOf(to));
                way.style.setProperty('--color', pages[to].color);
                way.setAttribute('aria-label', pages[to].name);
                if (to === at) way.setAttribute('aria-current', 'page');
                way.style.left = `${x}px`;
                way.style.top = `${y}px`;
                way.addEventListener('click', () => go(to, step ?? Math.sign(to - at)));
                return way;
            }));
        }
        const layoutOf = (page, width, height) => leafLayout(BOOK_LANDS[pages[page].category], pages.length, width, height);
        let ahead = 0;
        function place() {
            const { clientWidth: width, clientHeight: height } = screen;
            if (sized !== `${width}x${height}`) [sized, things] = [`${width}x${height}`, []];
            layout = layoutOf(at, width, height);
            corner.set({ there: !layout.small }); // there the ways lie in the corners
            const there = scene.place(layout, width, height);
            const focused = [...ways.children].indexOf(document.activeElement);
            drawWays();
            ways.children[focused]?.focus();
            clearTimeout(ahead);
            ahead = setTimeout(() => {
                for (const next of [wrap(at + 1), wrap(at - 1)]) {
                    const { picture } = layoutOf(next, width, height);
                    landPrint(paintingOf(pages[next].category, picture.across).art, picture.width, picture.height);
                }
            }, AHEAD);
            return there;
        }
        /** Turns to land `to`: on (side 1) or back (-1). The first one resolves when its painting is there. */
        function go(to, side = 0) {
            if (scene && to === at) return;
            const old = scene;
            at = to;
            scene = createScene(pages[at], (entry, spot) => {
                scene.rest();
                bringNear(screen, sheet, entry, crystals, () => { scene.wake(); spot.focus(); });
            });
            lands.append(scene.root);
            light(dark);
            const there = place();
            scene.wake();
            if (!old) return there;
            old.rest();
            if (calm()) old.destroy();
            else flip(side < 0 ? scene.root : old.root, side >= 0).then(() => old.destroy());
        }

        // A swipe turns on; the tap that ends it is not one on a dragon.
        let from = null, swiped = false;
        lands.addEventListener('pointerdown', (event) => { from = event.isPrimary ? [event.clientX, event.clientY] : null; swiped = false; });
        lands.addEventListener('pointerup', (event) => {
            if (!from) return;
            const dx = event.clientX - from[0], dy = event.clientY - from[1];
            from = null;
            if (Math.abs(dx) < SWIPE || Math.abs(dx) < Math.abs(dy) * 1.3) return;
            swiped = true;
            go(wrap(at - Math.sign(dx)), -Math.sign(dx));
        });
        lands.addEventListener('pointercancel', () => { from = null; });
        lands.addEventListener('click', (event) => { if (swiped) { event.stopPropagation(); swiped = false; } }, true);
        const onKey = ({ key }) => {
            const side = { ArrowRight: 1, ArrowLeft: -1 }[key];
            if (side && topScreen() === screen) go(wrap(at + side), side); // not behind a dragon that has come near, or the camera
        };
        document.addEventListener('keydown', onKey);

        const resizer = new ResizeObserver(() => { if (screen.clientWidth) place(); });
        back.addEventListener('click', () => {
            unlight();
            resizer.disconnect();
            document.removeEventListener('keydown', onKey);
            scene.destroy();
            screen.remove();
            clearTimeout(ahead);
            dropLands();
            closePress();
            done();
        });
        document.body.append(screen);
        appear(screen, Promise.all([go(at), ...printed]));
        resizer.observe(screen);
        back.focus();
    });
}
