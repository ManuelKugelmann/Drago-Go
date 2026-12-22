// One finger: the river goes where it points – into the gate under it, or to the line above it. The river stays where
// it was sent when the finger is lifted. Keys for the desk: arrows left and right, 1 to 3 for the gates, space to go back.
import { feed, steer } from './sim.js';
import { gateAt } from './layout.js';

const KEY_STEP = 0.08;

/** view() -> { layout, left, top }: the picture and where it lies on the page. moved(): called when the child did something. */
export function attachInput(root, round, view, moved) {
    let finger = null;

    function point(event) {
        const { layout, left, top } = view();
        const x = event.clientX - left, gate = round.gates ? gateAt(layout, x, event.clientY - top) : -1;
        if (gate >= 0) feed(round, gate);
        else steer(round, x / layout.width);
        moved(gate);
    }
    root.addEventListener('pointerdown', (event) => {
        event.preventDefault();
        finger = event.pointerId;
        root.setPointerCapture?.(finger);
        point(event);
    });
    root.addEventListener('pointermove', (event) => { if (event.pointerId === finger) point(event); });
    const lift = (event) => { if (event.pointerId === finger) finger = null; };
    root.addEventListener('pointerup', lift);
    root.addEventListener('pointercancel', lift);

    root.addEventListener('keydown', (event) => {
        const gate = Number(event.key) - 1;
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') steer(round, round.wish + (event.key === 'ArrowLeft' ? -KEY_STEP : KEY_STEP));
        else if (event.key === ' ') steer(round, round.wish);
        else if (gate >= 0 && gate < 3) feed(round, gate);
        else return;
        event.preventDefault();
        moved(gate >= 0 ? gate : -1);
    });
}
