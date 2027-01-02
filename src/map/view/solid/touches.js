// The things on the map are touched on see-through squares of at least a finger's size, and these lie over each other where things stand close: a bush right before a dragon took
// every tap on it. So it is not the topmost that gets the tap but the one whose middle is meant (meant.js).
import { meant } from '../../meant.js';

/** hits: the element the squares lie in. alive(element): it is a dragon in reach. */
export function shareTouches(hits, alive) {
    let passed = false;
    hits.addEventListener('click', (event) => {
        if (passed || !event.detail) return; // by a key it is the one that has the focus
        const all = [...new Set(document.elementsFromPoint(event.clientX, event.clientY).map((node) => node.closest('.map-hits > *')))].filter(Boolean);
        const one = all[meant([event.clientX, event.clientY], all.map((element) => { const { left, top, width, height } = element.getBoundingClientRect(); return { x: left + width / 2, y: top + height / 2, size: width, alive: alive(element) }; }))];
        if (!one || one.contains(event.target)) return;
        event.stopPropagation();
        passed = true;
        try { one.dispatchEvent(new PointerEvent('click', { bubbles: true, cancelable: true, detail: event.detail, clientX: event.clientX, clientY: event.clientY, pointerType: event.pointerType })); } finally { passed = false; }
    }, true);
}
