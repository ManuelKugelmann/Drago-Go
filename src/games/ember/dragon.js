// The dragon beside the magic sun. It lives and moves while the phone keeps up; on a slow one it becomes a strip of ready
// pictures that costs nothing, and only comes alive to cheer.
import { dragonStripSteps, mountDragon } from '../../dragons/canvas.js';

const SIZE = 123; // px: a picture of the strip in which the dragon is as large as the live one 168 px wide (ember.css)
const FRAMES = 14;
const CHEER_SECONDS = 1.7;

/** -> { cheer(), rest(), simplify(), destroy() } */
export function placeDragon(container, friend) {
    const alive = document.createElement('div');
    container.append(alive);
    const live = mountDragon(alive, friend, { mood: 'curious', growth: friend.growth });
    let strip = null, timer = 0;

    // The live dragon only moves while it can be seen (src/dragons/painted/canvas.js).
    const show = (living) => {
        alive.hidden = Boolean(strip) && !living;
        if (strip) strip.hidden = living;
    };
    return {
        cheer() {
            clearTimeout(timer);
            show(true);
            live.set({ mood: 'happy' });
            live.action('happy');
            timer = setTimeout(() => show(false), CHEER_SECONDS * 1000);
        },
        /** Looks at what comes next. */
        rest() { live.set({ mood: 'curious' }); },
        /** From now on as a strip of pictures. */
        simplify() {
            if (strip) return;
            const loop = dragonStripSteps(friend, SIZE, { frames: FRAMES, mood: 'happy', growth: friend.growth });
            const box = document.createElement('div');
            box.className = 'ember-strip';
            box.append(loop.canvas);
            box.style.setProperty('--frames', FRAMES);
            box.style.setProperty('--loop', `${loop.seconds}s`);
            const paint = () => {
                if (!container.isConnected) return;
                if (loop.next()) return void requestAnimationFrame(paint);
                container.append(box);
                strip = box;
                show(false);
            };
            paint();
        },
        destroy() {
            clearTimeout(timer);
            live.destroy();
        },
    };
}
