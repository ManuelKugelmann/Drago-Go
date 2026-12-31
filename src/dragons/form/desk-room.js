// How large the canvas is that all dragons are drawn on, one after the other (desk.js). The graphics card goes over all of it for every
// picture, four times over for smooth edges: a small dragon on a canvas that was once made for a large one cost as much as that one. Pure.

const FIRST = 512, STEP = 128; // px it has at first; its sides are whole steps
const SPELL_MS = 2000; // a larger dragon that was drawn in this spell or the one before may come again: getting larger holds up the page
const WORTH = 0.6; // it gets smaller only where so much of it or less is left

/** -> { first: px, ask(pixels, now), reset() }; ask: a picture of so many px is wanted -> px a side has now */
export function createDeskRoom() {
    let side = FIRST, since = null, most = 0, before = Infinity;
    const stepped = (pixels) => Math.ceil(pixels / STEP) * STEP;
    const reset = () => { side = FIRST; since = null; most = 0; before = Infinity; };
    return {
        first: FIRST,
        reset,
        ask(pixels, now) {
            since ??= now;
            if (now - since >= SPELL_MS) {
                const fits = stepped(Math.max(most, before));
                if (most && fits ** 2 <= side ** 2 * WORTH) side = fits;
                before = most || Infinity;
                most = 0;
                since = now;
            }
            most = Math.max(most, pixels);
            if (pixels > side) side = stepped(pixels);
            return side;
        },
    };
}
