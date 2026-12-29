// A meeting place that is brought nearer by hand: two fingers, the wheel or a key bring it up to 1.8 times nearer, one finger then moves it
// about; all that stands in it goes along (kit/nearer.js), and no picture is loaded for it. At rest one finger is what it was: it strokes the
// dragon, taps a wish, leans the view.
import { gripPicture } from '../kit/grip.js';
import { createNearer } from '../kit/nearer.js';

/**
 * sheet: the meeting; things: what stands in the place, back to front; bubble: stays on the page, so it is away while the place is seen
 * from near (its tail would point at nothing); may(): whether the child may look round just now. -> {
 *   whole()           the whole place is seen again, as it lies at rest
 *   seenAt(point)     { x, y, height } of the place at rest, px -> where that is in the window just now
 *   leave()
 * }
 */
export function nearPlace(sheet, things, bubble, may) {
    const near = createNearer(...things), fingers = new Set();
    sheet.prepend(near.node);
    const looked = () => { bubble.style.visibility = near.on() ? 'hidden' : ''; };
    const down = (event) => fingers.add(event.pointerId), up = (event) => fingers.delete(event.pointerId);
    sheet.addEventListener('pointerdown', down, true);
    for (const end of ['pointerup', 'pointercancel']) sheet.addEventListener(end, up, true);
    const letGrip = gripPicture(near.node, {
        may: () => (near.on() || fingers.size !== 1) && may(),
        move(from, to, times) { near.move(from, to, times); looked(); },
    });
    return {
        whole() { near.rest(); looked(); },
        seenAt({ x, y, height }) {
            if (!near.on()) return { x, y, height };
            const box = near.inside.getBoundingClientRect(), all = sheet.getBoundingClientRect(), by = box.width / (sheet.clientWidth || box.width);
            return { x: box.left - all.left + x * by, y: box.top - all.top + y * by, height: height * by };
        },
        leave: letGrip,
    };
}
