// What the dragon says belongs to the dragon: in a window wider than high the words hang over its head and go along with it, the button beside
// them. In an upright window, on a phone held sideways and when the place's story is told they lie at the lower edge, and their tip points at it.
// Held sideways they take a lower corner: the one in which nothing of the picture lies, chosen when the words begin and kept while they are read.
import { speaks } from '../kit/speaks.js';
import { bubblePlace, cornerFor, hangsAtDragon, liesInCorner } from './bubble.js';
import { HEAD } from './carried.js';

const CORNER = 32; // CSS px: the tip stays clear of the bubble's round corners
const MOUTH = 44, STEP = 8; // px from the bubble to the mouth its tail aims at; so far the dragon has walked before the tail is drawn anew
const HEAD_UP = 1.3; // tiles from the middle of its tile to over the dragon's head

/** root: the place's element with .adventure-talk in it. -> { lay(here, ended, bagTop, things), resized() } */
export function createSpoken(root) {
    const talk = root.querySelector('.adventure-talk'), words = talk.querySelector('p'), button = talk.querySelector('button');
    let size = null, box = null, said = null, read = null, tip = null, lies = null, above = false, tall = 0, was; // above: the words hang over the dragon; read: the words their corner was chosen for; box: of the bubble, measured when its words or the window change; tall: the highest it was

    function measure(key) {
        said = key;
        const all = talk.getBoundingClientRect();
        tall = Math.max(tall, all.height);
        box = { left: all.left, width: all.width, height: all.height, words: words.offsetWidth || all.width, tall };
    }
    // Where words and button lie now, in px of the place; the room kept for a button that is not there is no part of it.
    function lying() {
        const boxes = [words, ...(button.hidden ? [] : [button])].map((node) => node.getBoundingClientRect());
        return { left: Math.min(...boxes.map((each) => each.left)) - size.left, top: Math.min(...boxes.map((each) => each.top)) - size.top, right: Math.max(...boxes.map((each) => each.right)) - size.left, bottom: Math.max(...boxes.map((each) => each.bottom)) - size.top };
    }
    function corner(spots) {
        const at = (left) => { talk.classList.toggle('at-left', left); return lying(); };
        if (!liesInCorner(size.width, size.height)) return talk.classList.remove('at-left');
        const was = read === null ? null : talk.classList.contains('at-left') ? 'left' : 'right';
        at(cornerFor({ left: at(true), right: at(false) }, spots, was) === 'left');
    }
    const balloon = speaks(words, () => (tip === null ? null : [Math.round(tip / STEP) * STEP, above ? words.offsetHeight + MOUTH : -MOUTH]));
    const point = (px) => { if (px === tip) return; tip = px; balloon.again(); };
    function put(now, over) {
        if (lies !== now) { lies = now; talk.style.transform = now ?? ''; }
        talk.classList.toggle('at-dragon', Boolean(now));
        const up = Boolean(now) && over;
        if (up !== above) { above = up; balloon.again(); }
    }

    return {
        /**
         * here: { x, y, unit } of the dragon's tile in the picture, or null; ended: the place's story is told; bagTop: px where what it carries begins, or null;
         * things(): [{ x, y, unit }] of what should not lie under the words, asked for when new words begin.
         */
        lay(here, ended, bagTop, things = () => []) {
            size ??= root.getBoundingClientRect();
            const hangs = Boolean(here) && !ended && hangsAtDragon(size.width, size.height), key = `${hangs} ${button.hidden} ${button.textContent} ${words.textContent}`;
            if (hangs !== talk.classList.contains('at-dragon')) { put(hangs ? 'translate(0, 0)' : null, false); said = null; tall = 0; was = undefined; } // measured as it is laid out there
            if (key !== said || !box) {
                if (hangs) talk.classList.remove('at-left');
                else if (words.textContent && words.textContent !== read) corner([here, ...things()].filter(Boolean)); // a button that comes to words being read moves nothing, and no words keep the corner of the last ones
                read = hangs ? null : words.textContent || read;
                measure(key);
            }
            if (!hangs) return point(here ? Math.round(Math.max(CORNER, Math.min(box.width - CORNER, here.x - (box.left - size.left)))) : tip);
            const lift = Math.max(here.unit * HEAD_UP, bagTop == null ? 0 : here.y - bagTop);
            const place = bubblePlace({ at: here, window: size, bubble: box, head: HEAD, lift, was });
            was = place.over;
            put(`translate(${place.left}px, ${place.top}px)`, place.over);
            point(place.tip);
        },
        /** The screen has another size. */
        resized() { size = box = said = read = null; tall = 0; was = undefined; },
    };
}
