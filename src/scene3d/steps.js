// What a step of detail (fidelity.js) changes in a scene in depth: how many pixels it paints, and from PLAIN_FROM on
// that its paintings are shown as painted. Pure.
import { LAST_DETAIL, PLAIN_FROM } from '../fidelity.js';

export const RATIO = [2, 1.5, 1.25, 1]; // pixels per CSS px at most, by step
/** The same for a device with much room (isRoomy): as sharp as its screen is. The owner's phone painted everything 60 times a second at 2, nothing late; where it is too much after all the next step is what the others begin with. */
export const RATIO_ROOMY = [2.75, 2, 1.5, 1];
const ROOMY_GB = 8; // the weakest phone the game is made for has 6 at most, and as sharp a screen: it gets no more pixels than before

/** memory: navigator.deviceMemory, GB; not every browser tells it */
export const isRoomy = (memory) => memory >= ROOMY_GB;

/** step: 0..LAST_DETAIL; screen: the pixels per CSS px the screen has; roomy: of isRoomy -> how many of them a scene paints */
export const ratioAt = (step, screen, roomy = false) => Math.min((roomy ? RATIO_ROOMY : RATIO)[step] ?? 1, screen || 1);

/**
 * -> the next step that shows on this screen: fewer pixels, or no new light. A screen with one pixel per px gains
 * nothing from the steps between. null: there is none, the scene has to be shown flat.
 */
export function nextStep(step, screen, roomy = false) {
    for (let next = step + 1; next <= LAST_DETAIL; next++) {
        if (ratioAt(next, screen, roomy) < ratioAt(step, screen, roomy) || (next >= PLAIN_FROM) !== (step >= PLAIN_FROM)) return next;
    }
    return null;
}
const STILL_FINE = 1.5; // pixels per CSS px from which a picture still looks sharp at arm's length

/** Is the next step down hardly seen on this screen: only fewer pixels, and still enough of them? Such a step is taken sooner (pace.js). */
export function hardlySeen(step, screen, roomy = false) {
    const next = nextStep(step, screen, roomy);
    return next !== null && next < PLAIN_FROM && ratioAt(next, screen, roomy) >= STILL_FINE;
}
