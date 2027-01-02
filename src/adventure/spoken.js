// What the dragon says belongs to the dragon: in a window wider than high the words hang over its head and go along with it, the button beside
// them. In an upright window, on a phone held sideways and when the place's story is told they lie at the lower edge, and their tip points at it.
// Held sideways they take a lower corner: the one in which nothing of the picture lies, chosen when the words begin and kept while they are read;
// their tip goes to the dragon's mouth, over or beside them, and the button stays at the right, at the thumb, as long as nothing lies under it there.
import { speaks } from '../kit/speaks.js';
import { bubblePlace, cornerFor, hangsAtDragon, liesInCorner, mouthFrom } from './bubble.js';
import { HEAD } from './carried.js';

const CORNER = 32; // CSS px: the tip stays clear of the bubble's round corners
const MOUTH = 44, STEP = 8; // px from the bubble to the mouth its tail aims at; so far the dragon has walked before the tail is drawn anew
const HEAD_UP = 1.3; // tiles from the middle of its tile to over the dragon's head

/** root: the place's element with .adventure-talk in it. -> { lay(here, ended, bagTop, things), resized() } */
export function createSpoken(root) {
    const talk = root.querySelector('.adventure-talk'), words = talk.querySelector('p'), button = talk.querySelector('button');
    let size = null, box = null, said = null, read = null, tip = null, lies = null, above = false, tall = 0, was; // tip: where the tail aims, [x, y] from the words' upper left corner, without y straight over or under them; above: the words hang over the dragon; read: the words their corner was chosen for; box: of the bubble, measured when its words or the window change; tall: the highest it was

    function measure(key) {
        said = key;
        const all = talk.getBoundingClientRect();
        tall = Math.max(tall, all.height);
        box = { left: all.left, top: all.top, width: all.width, height: all.height, words: words.offsetWidth || all.width, lines: words.offsetHeight, tall };
    }
    // The button as it is seen: its words with the balloon round them, which is narrower than the box that takes its taps (kit/reply.js).
    function seen() {
        const drawn = document.createRange();
        drawn.selectNodeContents(button);
        return drawn;
    }
    // Where these lie now, in px of the place.
    function placed(nodes) {
        const boxes = nodes.map((node) => node.getBoundingClientRect()), of = (pick, side) => pick(...boxes.map((each) => each[side]));
        return { left: of(Math.min, 'left') - size.left, top: of(Math.min, 'top') - size.top, right: of(Math.max, 'right') - size.left, bottom: of(Math.max, 'bottom') - size.top };
    }
    function corner(spots) {
        const at = (left) => { talk.classList.toggle('at-left', left); return placed(button.hidden ? [words] : [words, seen()]); }; // the room kept for a button that is not there is no part of it
        if (!liesInCorner(size.width, size.height)) return talk.classList.remove('at-left');
        const was = read === null ? null : talk.classList.contains('at-left') ? 'left' : 'right';
        talk.classList.remove('button-apart');
        at(cornerFor({ left: at(true), right: at(false) }, spots, was) === 'left');
    }
    // Under words at the left the button stays in the right corner, at the thumb, unless something of the picture lies under it there.
    function along(spots) {
        const apart = (far) => { talk.classList.toggle('button-apart', far); return placed([seen()]); };
        apart(talk.classList.contains('at-left') && !button.hidden && cornerFor({ left: apart(false), right: apart(true) }, spots) === 'right');
    }
    const balloon = speaks(words, () => tip && [tip[0], tip[1] ?? (above ? words.offsetHeight + MOUTH : -MOUTH)]);
    function point(...to) {
        const next = to.map((px) => Math.round(px / STEP) * STEP);
        if (String(next) === String(tip)) return;
        tip = next;
        balloon.again();
    }
    function put(now, over) {
        if (lies !== now) { lies = now; talk.style.transform = now ?? ''; }
        talk.classList.toggle('at-dragon', Boolean(now));
        const up = Boolean(now) && over;
        if (up !== above) { above = up; balloon.again(); }
    }

    return {
        /**
         * here: { x, y, unit } of the dragon's tile in the picture, or null; ended: the place's story is told; bagTop: px where what it carries begins, or null;
         * things(): [{ x, y, unit }] of what should not lie under words and button, asked for when either changes.
         */
        lay(here, ended, bagTop, things = () => []) {
            size ??= root.getBoundingClientRect();
            const hangs = Boolean(here) && !ended && hangsAtDragon(size.width, size.height), key = `${hangs} ${button.hidden} ${button.textContent} ${words.textContent}`;
            if (hangs !== talk.classList.contains('at-dragon')) { put(hangs ? 'translate(0, 0)' : null, false); said = null; tall = 0; was = undefined; } // measured as it is laid out there
            if (key !== said || !box) {
                const spots = hangs ? [] : [here, ...things()].filter(Boolean);
                if (hangs) talk.classList.remove('at-left', 'button-apart');
                else if (words.textContent && words.textContent !== read) corner(spots); // a button that comes to words being read moves them no more, and no words keep the corner of the last ones
                if (!hangs) along(spots);
                read = hangs ? null : words.textContent || read;
                measure(key);
            }
            if (!hangs) {
                if (!here) return;
                if (liesInCorner(size.width, size.height)) return point(...mouthFrom(here, { left: box.left - size.left, top: box.top - size.top, height: box.lines }));
                return point(Math.max(CORNER, Math.min(box.width - CORNER, here.x - (box.left - size.left))));
            }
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
