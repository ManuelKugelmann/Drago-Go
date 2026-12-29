// The size of a scene's canvas on the screen, remembered. Asking the page for it with every picture makes the browser
// lay the whole page out each time. And the step of detail the scenes are at (fidelity.js): how many pixels they paint.
import { LAST_DETAIL, detail, lower } from '../fidelity.js';
import { hardlySeen, isRoomy, nextStep, ratioAt } from './steps.js';

const roomy = isRoomy(globalThis.navigator?.deviceMemory);
/** How many pixels per CSS px a scene paints at a step of detail on this device, on a screen with so many. */
export const ratioOn = (step, screen) => ratioAt(step, screen, roomy);

/** Pixels per CSS px a scene paints now. */
export const sceneRatio = () => ratioOn(detail('scene'), window.devicePixelRatio);

/** Is the next step down one that is hardly seen? Then a scene takes it sooner (pace.js). */
export const stepsSoon = () => hardlySeen(detail('scene'), window.devicePixelRatio, roomy);

/** The scenes cannot keep up: down to the next step that shows on this screen. -> false: there is none, the scene has to be shown flat */
export function stepDown() {
    const to = nextStep(detail('scene'), window.devicePixelRatio, roomy);
    if (to === null) return false;
    for (let tries = 0; tries < LAST_DETAIL && detail('scene') < to; tries++) lower('scene'); // a step held for developing does not move
    return true;
}

/** -> { fit(), size(), leave() }; fit gives the canvas as many pixels as the screen has, fewer where the device cannot keep up; size: [width, height] on the screen, CSS px. */
export function fitted(canvas) {
    let width = 0, height = 0;
    const measure = () => { width = canvas.clientWidth; height = canvas.clientHeight; };
    const watcher = new ResizeObserver(measure);
    watcher.observe(canvas);
    const size = () => {
        if (!width) measure(); // just shown: the watcher has not reported yet
        return [width, height];
    };
    return {
        size,
        fit() {
            const ratio = sceneRatio();
            size();
            const wide = Math.round(width * ratio), tall = Math.round(height * ratio);
            if (canvas.width !== wide || canvas.height !== tall) { canvas.width = wide; canvas.height = tall; }
        },
        leave: () => watcher.disconnect(),
    };
}