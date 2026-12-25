// A hand shows on the thing itself what to do there: tap, drag, swipe. It goes on until the child does something, and comes again when
// nothing happens for a while. Drawn by code; no words are needed.
import { calm } from '../calm.js';
import { boxOf } from './zoom.js';
import { RESTS, handWay } from './hand-way.js';
import './hand.css';

const AGAIN = 3500; // ms without a touch until it shows it once more
const SVG = `<svg viewBox="0 0 56 64" aria-hidden="true"><path d="M17 9c0-6.500 9-6.500 9 0v18.500c.6-3.400 7.600-3.200 8 .6v1.400c1-3 7.400-2.600 7.700 1v1.600c1.200-2.600 6.800-1.900 6.800 1.900V45c0 10-6 16-15.500 16-7.500 0-12-3-16-9.500L8.300 40.600c-2.600-4.300 2.600-8 6-4.600L17 38.600z"/><path class="folds" d="M26 27.500V35M34 29.500V36M41.700 32v5"/></svg>`;

/** host: the game's frame. -> { show(way), hide(), stop() }; way: () -> { points: [[clientX, clientY] …], taps } in the frame's px, or null when there is nothing to show just now */
export function createHand(host) {
    const node = document.createElement('div');
    node.className = 'game-hand';
    node.innerHTML = `<i></i>${SVG}`;
    let way = null, moving = null, timer = 0;

    function play() {
        clearTimeout(timer);
        if (!way) return;
        const now = way();
        if (!now || !host.isConnected) { node.remove(); timer = setTimeout(play, RESTS); return; }
        const box = boxOf(host), points = now.points.map(([x, y]) => [x - box.left, y - box.top]);
        if (node.parentNode !== host) host.append(node);
        const { frames, duration } = handWay(points, now.taps);
        if (calm()) { Object.assign(node.style, { translate: frames[1].translate, opacity: 1 }); return; }
        moving = node.animate(frames, { duration, easing: 'ease-in-out', fill: 'both' });
        moving.finished.then(() => { moving?.cancel(); timer = setTimeout(play, RESTS); }, () => {});
    }
    function pause() { clearTimeout(timer); moving?.cancel(); moving = null; node.remove(); }
    // whoever does it needs no hand; who stops is shown it again
    const touched = () => { if (!way) return; pause(); timer = setTimeout(play, AGAIN); };
    host.addEventListener('pointerdown', touched, true);
    return {
        show(next, after = 700) { pause(); way = next; timer = setTimeout(play, after); },
        hide() { way = null; pause(); },
        stop() { way = null; pause(); host.removeEventListener('pointerdown', touched, true); },
    };
}

const LOW = 0.78; // of its height: what is written on it stays to be seen
const middle = (thing) => { const { left, top, width, height } = boxOf(thing); return [left + width / 2, top + height * LOW]; };
const live = (things) => things.every((thing) => thing?.isConnected && thing.getBoundingClientRect().width);

/** The hand taps one thing after the other. */
export const tapOn = (...things) => () => (live(things) ? { points: things.map(middle), taps: true } : null);
/** It drags from the first thing over the others to the last. */
export const dragOver = (...things) => () => (live(things) ? { points: things.map(middle) } : null);
/** It goes over a thing along these points, in shares of its width and height. taps: one after the other. */
export const goOver = (thing, shares, taps = false) => () => {
    if (!live([thing])) return null;
    const { left, top, width, height } = boxOf(thing);
    return { points: shares.map(([x, y]) => [left + x * width, top + y * height]), taps };
};
