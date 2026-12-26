// The child's dragon standing in the scene of a game (Wörter sortieren, Buchstaben-Brücke): a strip of ready pictures that costs nothing while it stands.
import { dragonStripSteps } from '../dragons/canvas.js';
import { zoomOf } from './zoom.js';

const FRAMES = 8;
export const FEET = 0.86; // where its feet stand in its square picture, from above (SQUARE in src/dragons/painted/canvas.js)

/**
 * box: an element that is as large as the dragon's square picture (the game's stylesheet); its size is read when the dragon is made.
 * view: 'back', 'side' (looking right), ... as dragonStripSteps takes them.
 * -> { fit(): the box has another size now – the pictures are made anew for it, the old ones stay until the new are painted }
 */
export function placeDragon(box, friend, view = 'back') {
    let made = 0, coming = null;
    function make(size) {
        const strip = dragonStripSteps(friend, size, { view, frames: FRAMES, mood: 'happy', growth: friend.growth, larger: zoomOf(box) });
        coming = strip;
        const paint = () => { // one picture at a time
            if (!box.isConnected || coming !== strip) return;
            if (strip.next()) return requestAnimationFrame(paint);
            strip.canvas.style.animation = `standing-strip ${strip.seconds}s steps(${strip.frames}) infinite`;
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
