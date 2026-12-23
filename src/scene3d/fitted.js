// The size of a scene's canvas on the screen, remembered. Asking the page for it with every picture makes the browser
// lay the whole page out each time.
import { fidelity } from '../fidelity.js';

const RATIO = { full: 2, light: 1.25 }; // pixels per CSS px at most

/** -> { fit(ratio), leave() }; fit gives the canvas as many pixels as the screen has, fewer where the device cannot keep up. */
export function fitted(canvas) {
    let width = 0, height = 0;
    const measure = () => { width = canvas.clientWidth; height = canvas.clientHeight; };
    const watcher = new ResizeObserver(measure);
    watcher.observe(canvas);
    return {
        fit() {
            const ratio = Math.min(RATIO[fidelity()], window.devicePixelRatio || 1);
            if (!width) measure(); // just shown: the watcher has not reported yet
            const wide = Math.round(width * ratio), tall = Math.round(height * ratio);
            if (canvas.width !== wide || canvas.height !== tall) { canvas.width = wide; canvas.height = tall; }
        },
        leave: () => watcher.disconnect(),
    };
}
