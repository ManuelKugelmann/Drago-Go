// Which way the child leans to look at the place: the mouse, a finger that moves over it, or the tilt of the phone.
import { calm } from '../calm.js';
import { createTilt } from '../phone.js';

const PER_SECOND = 5; // how quickly the picture follows

/** -> { at(seconds): -1 (left) .. 1, a little nearer to where the child looks after so many seconds, up(): the same from below to above, stop() } */
export function createLean() {
    const now = [0, 0], tilt = createTilt();
    let goal = [0, 0], heldAt = 0;
    const share = (at, whole) => Math.max(-1, Math.min(1, (at / whole) * 2 - 1));
    const moved = (event) => { goal = [share(event.clientX, window.innerWidth), -share(event.clientY, window.innerHeight)]; };
    const tilted = (event) => {
        if (event.gamma == null || event.beta == null) return;
        goal = tilt(event, Math.min(1, (event.timeStamp - heldAt) / 1000), screen.orientation?.angle ?? 0);
        heldAt = event.timeStamp;
    };
    window.addEventListener('pointermove', moved, { passive: true });
    window.addEventListener('deviceorientation', tilted, { passive: true });
    return {
        at(seconds) {
            for (const i of [0, 1]) now[i] += ((calm() ? 0 : goal[i]) - now[i]) * Math.min(1, seconds * PER_SECOND);
            return now[0];
        },
        up: () => now[1],
        stop() {
            window.removeEventListener('pointermove', moved);
            window.removeEventListener('deviceorientation', tilted);
        },
    };
}
