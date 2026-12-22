// Painted layers that move at their own speed while the child pans a scene.
import { artPath } from '../art.js';

const loaded = new Set(); // a scene that is built again takes its painted layers at once, without a flash of the drawn ones

export const asBackground = (node, address) => { node.style.backgroundImage = `url("${address}")`; };

/** Fills a layer with its drawn picture and changes it for the painted one as soon as that is loaded. */
export function paintedLayer(node, name, drawn, paint = asBackground) {
    const address = artPath(name), image = new Image();
    if (loaded.has(address)) { paint(node, address); return node; }
    node.innerHTML = drawn;
    image.onload = () => { loaded.add(address); node.replaceChildren(); paint(node, address); };
    image.src = address;
    return node;
}

/** A painted picture as an element, e.g. a plant in front; it is simply not there when the picture does not load. */
export function paintedPiece(className, name) {
    const image = new Image();
    image.className = className;
    image.alt = '';
    image.draggable = false;
    image.onerror = () => image.remove();
    image.src = artPath(name);
    return image;
}

/**
 * Moves layers with the sideways pan of `scroller`. The browser does it itself where it can (scroll timeline, Chrome
 * 115+), so the layers keep step with a fast swipe; elsewhere every scroll event sets them.
 * -> { set(layers), stop() }; layers: [{ node, from, to }], the shift in px at both ends of the pan. Call set() again
 * after every change of size.
 */
export function followPan(scroller) {
    const own = typeof ScrollTimeline === 'function';
    let layers = [], moves = [];
    const place = () => {
        const range = scroller.scrollWidth - scroller.clientWidth, share = range > 0 ? scroller.scrollLeft / range : 0;
        for (const { node, from, to } of layers) node.style.transform = `translate3d(${from + (to - from) * share}px, 0, 0)`;
    };
    if (!own) scroller.addEventListener('scroll', place, { passive: true });
    return {
        set(next) {
            for (const move of moves) move.cancel();
            layers = next;
            place(); // also holds while the timeline has nothing to scroll
            moves = !own ? [] : layers.map(({ node, from, to }) => node.animate(
                [{ transform: `translate3d(${from}px, 0, 0)` }, { transform: `translate3d(${to}px, 0, 0)` }],
                { fill: 'both', timeline: new ScrollTimeline({ source: scroller, axis: 'x' }) },
            ));
        },
        stop() {
            for (const move of moves) move.cancel();
            scroller.removeEventListener('scroll', place);
        },
    };
}
