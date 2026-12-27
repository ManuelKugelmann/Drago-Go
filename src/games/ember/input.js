// One finger: the river goes where it points – up a lane, or into the gate that stands there. The river stays where it
// was sent when the finger is lifted. A gate is never tapped: it fills from the river that is led into it and held
// there, and runs empty again when the finger is lifted (sim.js). Keys hold the river by themselves.
// Keys for the desk: arrows left and right, 1 to 5 for the gates, space to send the river on where it points.
import { release, sluiceX, steer } from './sim.js';
import { pointOn } from '../zoom.js';

const KEY_STEP = 0.08;

/** view() -> the layout of the picture. */
export function attachInput(root, round, view) {
    let finger = null;
    const point = (event, down) => steer(round, pointOn(root, event).x / view().width, down);
    root.addEventListener('pointerdown', (event) => {
        event.preventDefault();
        finger = event.pointerId;
        root.setPointerCapture?.(finger);
        point(event, true);
    });
    root.addEventListener('pointermove', (event) => { if (event.pointerId === finger) point(event, false); });
    const lift = (event) => {
        if (event.pointerId !== finger) return;
        finger = null;
        release(round); // a gate fills only while the finger holds the river in it
    };
    root.addEventListener('pointerup', lift);
    root.addEventListener('pointercancel', lift);

    root.addEventListener('keydown', (event) => {
        const gate = Number(event.key) - 1;
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') steer(round, round.wish + (event.key === 'ArrowLeft' ? -KEY_STEP : KEY_STEP), true);
        else if (event.key === ' ') steer(round, round.wish, true);
        else if (round.gates && gate >= 0 && gate < round.gates.texts.length) steer(round, sluiceX(round, gate), true);
        else return;
        event.preventDefault();
    });
}
