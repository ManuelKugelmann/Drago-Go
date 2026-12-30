// Small movements that answer the child: a thing settles, hops, shakes its head, a star flies to its place, things
// come in one after the other, a number counts. Only translate, scale, rotate and opacity move (never `transform`:
// many things are placed with one), nothing runs forever, and nothing waits for a movement: the game changes first,
// the picture follows, a tap is taken at any time. Where little movement is asked for (calm.js) nothing moves.
// Pressing is css alone: a frame with the class `moves` lets its buttons give under the finger (motion.css).
import './motion.css';
import { calm } from './calm.js';
import { arriveDelays, countAt, flightAt, sparkWays } from './motion-steps.js';

const BOUNCE = 'cubic-bezier(0.2, 1.3, 0.4, 1)';
// A thing may wear an endless ring (a css class with an animation that never ends: the hint for a first play). The ring rests
// while anything else moves the thing and comes back after: an endless animation that starts beside another one on the same thing
// stays on the page's own thread (the browser calls them incompatible), 165 rounds of style a second while a child thinks.
// Started alone it goes to the graphics card and costs next to nothing. A movement that has ended counts as "beside" too, for
// as long as the browser keeps it; so every movement of this kit is thrown away when it ends (`over`).
const rings = new WeakMap(); // thing -> the class that is its ring
const passing = (element) => element.getAnimations().filter((one) => Number.isFinite(one.effect?.getComputedTiming().endTime));
function rest(element) {
    const name = rings.get(element);
    if (!name) return;
    element.classList.remove(name);
    // two pictures after the last movement has ended: in the picture it ends in, the browser still counts it as running beside the ring
    Promise.allSettled(passing(element).map((one) => one.finished)).then(() => requestAnimationFrame(() => requestAnimationFrame(() => {
        if (rings.get(element) !== name) return; // taken off or changed meanwhile
        if (passing(element).length) rest(element);
        else element.classList.add(name);
    })));
}
/** The thing wears the ring `name` (a css class) from the moment nothing else moves it. */
export function ring(element, name) { rings.set(element, name); rest(element); }
/** Takes the thing's ring off. */
export function unring(element) {
    const name = rings.get(element);
    if (!name) return;
    rings.delete(element);
    element.classList.remove(name);
}

/** A movement that has ended is thrown away: none of them leaves anything behind, the thing stands as its css says. */
const over = (moving) => { moving.finished.then(() => moving.cancel(), () => {}); return moving; };

/**
 * Plays the frames on the thing. Many things are put into their place with a `translate` of their own (a sign: its foot on the way);
 * there the way of the movement is added to it, or the thing would jump out of its place for as long as it moves. The rest of the
 * movement, and the way of a thing without one, stay as they are: what is added is not the graphics card's work.
 */
function play(element, frames, options) {
    if (!frames[0].translate || getComputedStyle(element).translate === 'none') return over(element.animate(frames, options));
    over(element.animate(frames.map(({ translate, offset = null }) => ({ translate, offset })), { ...options, composite: 'add' }));
    return over(element.animate(frames.map(({ translate, ...others }) => others), options));
}

function move(element, frames, options) {
    if (calm() || !element?.isConnected) return null;
    const moving = play(element, frames, options);
    rest(element);
    return moving;
}
const middle = (element) => { const box = element.getBoundingClientRect(); return { x: box.left + box.width / 2, y: box.top + box.height / 2 }; };

// What leaves its own box flies in one sheet over everything: it is cut at the screen's edge (so nothing can be
// scrolled to) and takes no taps.
let sheet = null;
function star(size) {
    if (!sheet?.isConnected) {
        sheet = document.body.appendChild(document.createElement('div'));
        sheet.className = 'motion-sheet';
        sheet.setAttribute('aria-hidden', 'true');
    }
    const one = sheet.appendChild(document.createElement('i'));
    one.className = 'motion-star';
    one.style.setProperty('--size', `${size}px`);
    return one;
}
const gone = (animation, one) => animation.finished.catch(() => {}).then(() => {
    one.remove();
    if (sheet && !sheet.childElementCount) { sheet.remove(); sheet = null; }
});

/** A stone or a letter that was put down settles: it comes down a little and gives. */
export const land = (element, { delay = 0 } = {}) => move(element, [
    { translate: '0 -9px', scale: '1 1' },
    { translate: '0 0', scale: '1.07 0.9', offset: 0.55 },
    { translate: '0 0', scale: '0.98 1.03', offset: 0.8 },
    { translate: '0 0', scale: '1 1' },
], { duration: 240, delay, easing: 'ease-out' });

/** A small hop on the spot, `high` px. */
export const hop = (element, { delay = 0, high = 10 } = {}) => move(element, [
    { translate: '0 0', scale: '1 1' },
    { translate: `0 ${-high}px`, scale: '0.96 1.05', offset: 0.4 },
    { translate: '0 0', scale: '1.06 0.93', offset: 0.75 },
    { translate: '0 0', scale: '1 1' },
], { duration: 330, delay, easing: 'ease-out' });

/** The thing that was right hops, and a few sparks fly out of it. */
export function right(element, { delay = 0, sparks = 6 } = {}) {
    if (!hop(element, { delay })) return;
    const from = middle(element), far = Math.min(70, Math.max(26, element.offsetWidth * 0.75));
    sparkWays(sparks, far, 0.1).forEach((way, index) => {
        const one = star(10 + (index % 2) * 5), at = (share, drop = 0) => `${from.x + way.x * share}px ${from.y + way.y * share + drop}px`;
        gone(one.animate([
            { translate: at(0.2), scale: '0.4', opacity: 1 },
            { translate: at(1), scale: '1', opacity: 1, offset: 0.65 },
            { translate: at(1.15, 7), scale: '0.5', opacity: 0 },
        ], { duration: 520, delay: delay + 110, easing: 'ease-out', fill: 'both' }), one);
    });
}

/** Not this way: the thing shakes its head, gently; a wide thing (a line of words) turns less, so its ends move no further. */
export function again(element, { delay = 0 } = {}) {
    const turn = Math.min(5, 300 / Math.max(60, element?.offsetWidth ?? 60));
    return move(element, [1, -1, 0.8, -0.6, 0].map((share, index) => ({ rotate: `${index ? share * turn : 0}deg` })), { duration: 420, delay, easing: 'ease-in-out' });
}

// The pictures of a star's flight in a bow: it turns and gets smaller on its way, and is unseen until it starts.
const BOW_STEPS = 8;
const bow = (begin, end, lift) => Array.from({ length: BOW_STEPS + 1 }, (_, index) => {
    const at = flightAt(begin, end, index / BOW_STEPS, lift);
    return { translate: `${at.x}px ${at.y}px`, scale: String(1.2 - 0.5 * (index / BOW_STEPS)), rotate: `${index * 40}deg`, opacity: index ? 1 : 0 };
});

/**
 * Stars fly in from all around to a thing, one after the other; it hops when the last one lands.
 * -> ms until then, 0 where nothing moves. The caller may do something at that time, but waits for nothing.
 */
export function gather(to, { stars = 5, gap = 110, ms = 460 } = {}) {
    if (calm() || !to?.isConnected) return 0;
    const end = middle(to), far = Math.max(window.innerWidth, window.innerHeight) * 0.6, all = (stars - 1) * gap + ms;
    sparkWays(stars, far, 0.07).forEach((way, index) => {
        const one = star(22);
        gone(one.animate(bow({ x: end.x + way.x, y: end.y + way.y }, end, 40), { duration: ms, delay: index * gap, easing: 'ease-in', fill: 'both' }), one);
    });
    hop(to, { delay: all - 40, high: 14 });
    return all;
}

/**
 * A star flies in a bow from one thing to another, which takes it with a hop. The game has changed `to` already;
 * until the star lands it waits unseen – unless it is a thing that is read all the time (a count): then `due: false`.
 */
export function fly(from, to, { ms = 560, size = 22, delay = 0, due = true } = {}) {
    if (calm() || !from?.isConnected || !to?.isConnected) return;
    const begin = middle(from), end = middle(to), one = star(size);
    if (due) to.classList.add('motion-due');
    gone(one.animate(bow(begin, end, Math.min(90, 20 + Math.hypot(end.x - begin.x, end.y - begin.y) * 0.3)), { duration: ms, delay, easing: 'ease-in-out', fill: 'both' }), one).then(() => {
        to.classList.remove('motion-due');
        hop(to, { high: 6 });
    });
}

/**
 * An ember rises from one point of the window to another (px) in a bow and goes out there: a round glow, where a star would not belong.
 * Nothing waits for it; a point outside the window lets it fly out over the edge.
 */
export function ember(begin, end, { ms = 900, size = 16, delay = 0 } = {}) {
    if (calm()) return;
    const one = star(size);
    one.classList.add('motion-ember');
    gone(one.animate(bow(begin, end, Math.min(90, 20 + Math.hypot(end.x - begin.x, end.y - begin.y) * 0.3)), { duration: ms, delay, easing: 'ease-in', fill: 'both' }), one);
}

/** Things come in one after the other, a board (`wide` things in a row) by its diagonals, `after` ms from now. They take taps from the start. */
export function arrive(elements, wide = elements.length, { after = 0 } = {}) {
    if (calm()) return;
    arriveDelays(elements.length, wide).forEach((delay, index) => {
        play(elements[index], [
            { opacity: 0, translate: '0 10px', scale: '0.9' },
            { opacity: 1, translate: '0 0', scale: '1' },
        ], { duration: 260, delay: after + delay, easing: BOUNCE, fill: 'backwards' });
        rest(elements[index]);
    });
}

const counting = new WeakMap();
/** The number in `element` counts to `to`; where little movement is asked for it stands there at once. */
export function count(element, to, { ms = 450 } = {}) {
    const from = Number(element.textContent);
    cancelAnimationFrame(counting.get(element));
    if (calm() || !element.textContent || !Number.isFinite(from) || from === to) { element.textContent = to; return; }
    const begun = performance.now();
    const tick = (now) => {
        const share = Math.min(1, (now - begun) / ms);
        element.textContent = countAt(from, to, share);
        if (share < 1 && element.isConnected) counting.set(element, requestAnimationFrame(tick));
    };
    counting.set(element, requestAnimationFrame(tick));
}
