// The dragon beside the magic sun. Most of the time it is a strip of ready pictures that costs nothing while the sparks
// fly; only to cheer it comes alive.
import { dragonStripSteps, mountDragon } from '../../dragons/canvas.js';
import { zoomOf } from '../zoom.js';

const SIZE = 123; // px: a picture of the strip in which the dragon is as large as the live one 168 px wide (ember.css)
const FRAMES = 20;
const CHEER_SECONDS = 1.6;

/** -> { cheer(times), destroy() } */
export function placeDragon(container, friend, place) {
    const alive = document.createElement('div'), box = document.createElement('div');
    alive.hidden = true; // hidden it does not move and costs nothing (src/dragons/painted/canvas.js)
    box.className = 'ember-strip';
    container.append(alive, box);
    const live = mountDragon(alive, friend, { mood: 'happy', growth: friend.growth, place });
    const loop = dragonStripSteps(friend, SIZE, { frames: FRAMES, mood: 'happy', growth: friend.growth, larger: zoomOf(container), sharp: true, place });
    box.append(loop.canvas);
    const paint = () => { // one picture at a time; the first one is to be seen at once
        if (!container.isConnected) return;
        if (loop.next()) requestAnimationFrame(paint);
        else loop.canvas.style.animation = `ember-strip ${loop.seconds}s steps(${loop.frames}) infinite`;
    };
    requestAnimationFrame(paint);

    let timer = 0;
    const show = (living) => {
        alive.hidden = !living;
        box.hidden = living;
    };
    return {
        cheer: function cheer(times = 1) {
            clearTimeout(timer);
            show(true);
            live.action('happy');
            timer = setTimeout(() => (times > 1 ? cheer(times - 1) : show(false)), CHEER_SECONDS * 1000);
        },
        destroy() {
            clearTimeout(timer);
            live.destroy();
        },
    };
}
