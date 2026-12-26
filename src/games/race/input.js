// One thumb anywhere on the picture: the dragon flies to where the finger is, left or right. Tap, hold or drag all do
// the same. Lifting the finger leaves the dragon to the wind. Keys for the desk: the arrows, one arch each.
import { steer, sidestep } from './sim.js';
import { HALF } from './track.js';

export function attachInput(canvas, run) {
    let finger = null;
    const point = (event) => {
        const box = canvas.getBoundingClientRect();
        steer(run, ((event.clientX - box.left) / box.width - 0.5) * 2 * HALF); // the arches share the picture as their boards do: each has its part of the width
    };
    canvas.addEventListener('pointerdown', (event) => {
        event.preventDefault();
        finger = event.pointerId; // the newest finger steers
        canvas.setPointerCapture?.(finger);
        point(event);
    });
    canvas.addEventListener('pointermove', (event) => { if (event.pointerId === finger) point(event); });
    const lift = (event) => {
        if (event.pointerId !== finger) return;
        finger = null;
        steer(run, null);
    };
    canvas.addEventListener('pointerup', lift);
    canvas.addEventListener('pointercancel', lift);
    canvas.addEventListener('keydown', (event) => {
        const way = { ArrowLeft: -1, ArrowRight: 1 }[event.code];
        if (!way) return;
        event.preventDefault();
        sidestep(run, way);
    });
}
