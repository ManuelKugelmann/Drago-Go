// Rain and snow between the child and the place where a dragon is met.
import { calm } from '../calm.js';
import { fidelity } from '../fidelity.js';
import { drawDownpour } from '../map/downpour.js';

const SHARP = 1.25; // small soft things: a sharper sheet over the whole screen only costs memory

/** before: the element it lies in front of. weather: as in map/weather.js. resting(): nobody sees it right now. -> leave() */
export function letFall(before, weather, resting) {
    if (calm() || fidelity() === 'light' || !(weather.rain || weather.snow)) return () => {};
    const canvas = Object.assign(document.createElement('canvas'), { className: 'encounter-falling' }), ctx = canvas.getContext('2d');
    before.after(canvas);
    let frame = 0;
    const tick = (ms) => {
        frame = requestAnimationFrame(tick);
        const wide = canvas.clientWidth, high = canvas.clientHeight, ratio = Math.min(window.devicePixelRatio || 1, SHARP);
        if (!wide || resting()) return;
        if (canvas.width !== Math.round(wide * ratio) || canvas.height !== Math.round(high * ratio)) { canvas.width = Math.round(wide * ratio); canvas.height = Math.round(high * ratio); }
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        ctx.clearRect(0, 0, wide, high);
        drawDownpour(ctx, weather, ms / 1000, wide, high);
    };
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); canvas.remove(); };
}
