// "Drachenbuch": every kind of dragon there is, each in its own land. One land fills the screen; a swipe, an arrow key
// or a thing out of another land at the lower edge leads there.
import './book.css';
import { setArt } from '../art.js';
import { topScreen } from '../back.js';
import { BOOK_LANDS, BOOK_TEXT } from '../data/bookLands.js';
import { asSignpost } from '../signpost.js';
import { load } from '../storage/storage.js';
import { element } from './element.js';
import { inLandLight } from './hour.js';
import { landLayout } from './land.js';
import { bringNear } from './near.js';
import { bookPages } from './pages.js';
import { createScene } from './scene.js';
import { BOOK_STYLE } from './style.js';

const SWIPE = 44; // px to the side that count as turning on

/** Opens the book over the current screen, at the land of the newest friend. Resolves when the child closes it. */
export async function openBook() {
    const [friends, growth, adventure, explore] = await Promise.all([load('friends', []), load('growth', {}), load('adventure', {}), load('explore', null)]), leaf = BOOK_STYLE.leaf ? await import('./leaf/leaf.js') : null;
    const { pages, crystals } = bookPages(friends, growth, adventure, explore, Date.now());
    const newest = friends.at(-1)?.category;
    let at = Math.max(0, pages.findIndex((page) => page.category === newest)), scene = null, layout = null;

    return new Promise((done) => {
        const screen = element('div', leaf ? 'book book-leaf' : 'book');
        screen.setAttribute('role', 'dialog');
        screen.setAttribute('aria-modal', 'true');
        screen.setAttribute('aria-label', BOOK_TEXT.title);
        const back = element('button', 'book-close secondary', 'Zurück'), lands = element('div', 'book-lands'), ways = element('nav', 'book-ways');
        ways.setAttribute('aria-label', BOOK_TEXT.lands);
        screen.append(back, lands, ways);
        asSignpost(back);
        const skin = leaf?.skin(screen);

        const wrap = (n) => (n + pages.length) % pages.length;
        function drawWays() {
            ways.replaceChildren(...layout.ways.map(({ x, y, land, step }) => {
                const to = land ?? wrap(at + step), way = element('button', 'book-way');
                setArt(way, `book/${pages[to].category}`);
                way.style.setProperty('--color', pages[to].color);
                way.setAttribute('aria-label', pages[to].name);
                if (to === at) way.setAttribute('aria-current', 'page');
                way.style.left = `${x}px`;
                way.style.top = `${y}px`;
                way.addEventListener('click', () => go(to, step ?? Math.sign(to - at)));
                return way;
            }));
        }
        function place() {
            const { clientWidth: width, clientHeight: height } = screen;
            layout = (leaf?.layout ?? landLayout)(BOOK_LANDS[pages[at].category], pages.length, width, height);
            skin?.(width, height);
            scene.place(layout, width, height);
            const focused = [...ways.children].indexOf(document.activeElement);
            drawWays();
            ways.children[focused]?.focus();
        }
        /** Turns to land `to`, which comes in from the right (side 1) or the left (-1). */
        function go(to, side = 0) {
            if (scene && to === at) return;
            const old = scene;
            at = to;
            scene = createScene(pages[at], (entry, spot) => {
                scene.rest();
                bringNear(screen, entry, crystals, () => { scene.wake(); spot.focus(); });
            }, leaf?.dress);
            lands.append(scene.root);
            inLandLight(screen, pages[at].category); // the ways, the way out and a dragon that comes near
            place();
            scene.wake();
            if (!old) return;
            old.rest();
            const move = { duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 360, easing: 'ease-out', fill: 'both' };
            scene.root.animate([{ transform: `translateX(${side * 100}%)` }, { transform: 'none' }], move);
            const leaves = old.root.animate([{ transform: 'none' }, { transform: `translateX(${side * -100}%)` }], move);
            leaves.finished.then(() => old.destroy(), () => old.destroy());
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
            resizer.disconnect();
            document.removeEventListener('keydown', onKey);
            scene.destroy();
            screen.remove();
            done();
        });
        document.body.append(screen);
        go(at);
        resizer.observe(screen);
        back.focus();
    });
}
