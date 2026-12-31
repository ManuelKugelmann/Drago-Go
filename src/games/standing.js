// The child's dragon standing in the scene of a game (Wörter sortieren, Buchstaben-Brücke): a strip of ready pictures that costs nothing while it stands.
import { dragonStripSteps } from '../dragons/canvas.js';
import { inHour } from './hour.js';
import { zoomOf } from './zoom.js';

const FRAMES = 8, PATIENT_MS = 10000; // from behind there is no picture of its 3D form, only an old painting that looks like another dragon: so long nobody stands there rather than that one
const laidOver = (canvas, picture) => { const ctx = canvas.getContext('2d'); ctx.globalCompositeOperation = 'copy'; ctx.drawImage(picture, 0, 0); };
export const FEET = 0.86; // where its feet stand in its square picture, from above (SQUARE in src/dragons/painted/canvas.js)

/**
 * box: an element that is as large as the dragon's square picture (the game's stylesheet); its size is read when the dragon is made.
 * view: 'back', 'side' (looking right), ... as dragonStripSteps takes them.
 * place: what the picture behind it throws back on it (`around` of the shell). light: of the hour on it (hourOnDragon in hour.js), laid on the finished pictures once; null by day.
 * -> { fit(): the box has another size now – the pictures are made anew for it, the old ones stay until the new are painted }
 */
export function placeDragon(box, friend, { view = 'back', light = null, place = null } = {}) {
    let made = 0, coming = null;
    function make(size) {
        const strip = dragonStripSteps(friend, size, { view, frames: FRAMES, mood: 'happy', growth: friend.growth, larger: zoomOf(box), sharp: true, place, ...(view === 'back' && { patient: PATIENT_MS }) });
        coming = strip;
        const paint = () => { // one picture at a time
            if (!box.isConnected || coming !== strip) return;
            if (strip.next()) return requestAnimationFrame(paint);
            const { canvas, seconds, frames } = strip, lit = inHour(canvas, light);
            lit.style.cssText = `${canvas.style.cssText};animation:standing-strip ${seconds}s steps(${frames}) infinite`;
            box.replaceChildren(lit);
            if (lit !== canvas) strip.renewed(() => { if (lit.isConnected) laidOver(lit, inHour(canvas, light)); });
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
