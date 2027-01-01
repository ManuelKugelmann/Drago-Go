// One thumb anywhere on the picture: the dragon flies to where the finger is, left or right. Tap, hold or drag all do
// the same. Lifting the finger leaves the dragon to the wind. A finger that comes down on an answer board means that
// board's arch, wherever the gate is seen just now, and that stays when it is lifted. Keys for the desk: the arrows, one arch each.
import { boardAt } from './boards.js';
import { steer, sidestep } from './sim.js';
import { HALF, laneX } from './track.js';

const SLIPS = 12; // px a finger that taps may slip

/** seen(): where the boards of the gate ahead are drawn, px of the picture as it is laid out (scene.seen). */
export function attachInput(canvas, run, seen) {
    let finger = null, picked = null; // picked: where the finger came down on a board
    const point = (event) => {
        const box = canvas.getBoundingClientRect();
        steer(run, ((event.clientX - box.left) / box.width - 0.5) * 2 * HALF); // the arches share the picture: each has its part of the width
    };
    canvas.addEventListener('pointerdown', (event) => {
        event.preventDefault();
        finger = event.pointerId; // the newest finger steers
        canvas.setPointerCapture?.(finger);
        const box = canvas.getBoundingClientRect(), boards = seen(), by = canvas.clientWidth / box.width;
        const lane = boardAt(boards, (event.clientX - box.left) * by, (event.clientY - box.top) * by);
        picked = lane < 0 ? null : [event.clientX, event.clientY];
        if (picked) steer(run, laneX(lane, boards.length)); else point(event);
    });
    canvas.addEventListener('pointermove', (event) => {
        if (event.pointerId !== finger || (picked && Math.hypot(event.clientX - picked[0], event.clientY - picked[1]) <= SLIPS)) return;
        picked = null; // it drags: from here on it steers
        point(event);
    });
    const lift = (event) => {
        if (event.pointerId !== finger) return;
        finger = null;
        if (!picked) steer(run, null);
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
