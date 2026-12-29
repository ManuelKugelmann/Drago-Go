// Painted layers that move at their own speed while the child pans a scene.
import { artPath } from '../art.js';
import { panByMouse } from './mousePan.js';

const loaded = new Set(); // a scene that is built again takes its painted layers at once, without a flash of the drawn ones

export const asBackground = (node, address) => { node.style.backgroundImage = `url("${address}")`; };

/** Fills a layer with its drawn picture and changes it for the painted one as soon as that is loaded; on a slow line it comes before all that stands in the scene. */
export function paintedLayer(node, name, drawn, paint = asBackground) {
    const address = artPath(name), image = new Image();
    if (loaded.has(address)) { paint(node, address); return node; }
    node.innerHTML = drawn;
    image.fetchPriority = 'high';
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
 * 115+), so the layers keep step with a fast swipe; elsewhere every scroll event sets them. Mouse and keys pan as well.
 * -> { set(layers), hold(), release(), stop() }; layers: [{ node, from, to }], the shift in px at both ends of the pan.
 * Call set() again after every change of size. Between hold() and release() somebody else moves the layers.
 */
export function followPan(scroller) {
    const own = typeof ScrollTimeline === 'function';
    let layers = [], moves = [], held = false;
    const place = () => {
        if (held) return;
        const range = scroller.scrollWidth - scroller.clientWidth, share = range > 0 ? scroller.scrollLeft / range : 0;
        for (const { node, from, to } of layers) node.style.transform = `translate3d(${from + (to - from) * share}px, 0, 0)`;
    };
    if (!own) scroller.addEventListener('scroll', place, { passive: true });
    const stopMouse = panByMouse(scroller, () => !held);
    const start = () => {
        for (const move of moves) move.cancel();
        place(); // also holds while the timeline has nothing to scroll
        moves = !own || held ? [] : layers.map(({ node, from, to }) => node.animate(
            [{ transform: `translate3d(${from}px, 0, 0)` }, { transform: `translate3d(${to}px, 0, 0)` }],
            { fill: 'both', timeline: new ScrollTimeline({ source: scroller, axis: 'x' }) },
        ));
    };
    return {
        set(next) { layers = next; start(); },
        hold() { held = true; start(); },
        release() { held = false; start(); },
        stop() {
            stopMouse();
            for (const move of moves) move.cancel();
            scroller.removeEventListener('scroll', place);
        },
    };
}
