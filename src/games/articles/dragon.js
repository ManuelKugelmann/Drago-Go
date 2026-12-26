// The dragon at the fork of "Wörter sortieren", seen from behind: a strip of ready pictures that costs nothing while it stands.
import { dragonStripSteps } from '../../dragons/canvas.js';
import { zoomOf } from '../zoom.js';

const FRAMES = 8;
export const FEET = 0.86; // where its feet stand in its square picture, from above (SQUARE in src/dragons/painted/canvas.js)

/**
 * box: an element that is as large as the dragon's square picture (articles.css); its size is read when the dragon is made.
 * -> { fit(): the box has another size now – the pictures are made anew for it, the old ones stay until the new are painted }
 */
export function placeDragon(box, friend) {
    let made = 0, coming = null;
    function make(size) {
        const strip = dragonStripSteps(friend, size, { view: 'back', frames: FRAMES, mood: 'happy', growth: friend.growth, larger: zoomOf(box) });
        coming = strip;
        const paint = () => { // one picture at a time
            if (!box.isConnected || coming !== strip) return;
            if (strip.next()) return requestAnimationFrame(paint);
            strip.canvas.style.animation = `sort-strip ${strip.seconds}s steps(${strip.frames}) infinite`;
            box.replaceChildren(strip.canvas);
            coming = null;
        };
        requestAnimationFrame(paint);
    }
    function fit() {
        const size = Math.round(box.clientWidth);
        if (!size || size === made) return;
        made = size;
        make(size);
    }
    fit();
    return { fit };
}
