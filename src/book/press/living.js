// A living dragon in the book, printed: it moves as drawn figures do, a dozen pictures a second, and every one of them comes from the press.
import { mountDragon } from '../../dragons/canvas.js';
import { element } from '../element.js';
import { penFor } from './picture.js';
import { pressReady, printOn, toneOfPicture } from './press.js';

export const DRAWN = 84; // ms from one picture to the next

/** As mountDragon(); its container needs a place of its own (position). Its shade on the ground is engraved (.book-stand::before in book.css). */
export function mountPrinted(container, dragon, options) {
    const print = element('canvas', 'book-print');
    let range = null, ready = false;
    function show() {
        const drawn = container.querySelector('canvas:not(.book-print)');
        if (!ready || !drawn?.width) return;
        if (print.width !== drawn.width || print.height !== drawn.height) { [print.width, print.height] = [drawn.width, drawn.height]; range = null; }
        range ??= toneOfPicture(drawn);
        printOn(print, drawn, { px: (drawn.width / (container.clientWidth || drawn.width)) * penFor(container.clientHeight), range });
    }
    const live = mountDragon(container, dragon, { gap: DRAWN, ...options, shadow: false, onPaint(ms, anew) { if (anew) show(); return 0; } });
    container.append(print);
    pressReady().then(() => { ready = true; if (print.isConnected) show(); });
    return live;
}
