// One finger: the river goes up the lane it points to, and into a gate that is tapped. The river stays where it was
// sent when the finger is lifted. The gates hang in the lanes, where the finger leads the river: so a gate is chosen
// only by a finger that comes down on it, not by one that passes over it, and not in the first moment after it appeared.
// The button of the dragon's power takes a finger that comes down on it while it is lit; at any other time the corner
// belongs to its lane.
// Keys for the desk: arrows left and right, 1 to 3 for the gates, space to go back, Enter for the dragon's power.
import { feed, steer } from './sim.js';
import { gateAt, powerAt } from './layout.js';

const KEY_STEP = 0.08;
const GATE_WAIT = 0.6; // seconds a new gate takes no tap: the finger that was on its way to the lane does not answer

/**
 * view() -> { layout, left, top }: the picture and where it lies on the page. moved(): called when the child did something.
 * power() -> whether a tap on the button was for the dragon's power (it is not while the button is dark).
 */
export function attachInput(root, round, view, moved, power = () => false) {
    let finger = null, tapped = -1; // the gate this finger came down on, while it stays there
    let onPower = false; // this finger came down on the lit button and is still on it

    function point(event, down) {
        const { layout, left, top } = view();
        const x = event.clientX - left, over = powerAt(layout, x, event.clientY - top);
        if (down) onPower = over && power();
        else if (!over) onPower = false;
        if (onPower) return moved(-1); // it does not lead the river from there
        const under = round.gates && round.gates.stands > GATE_WAIT ? gateAt(layout, x, event.clientY - top) : -1;
        if (down) tapped = under;
        else if (tapped >= 0 && under === tapped) return; // a finger that trembles on its gate changes nothing
        else tapped = -1;
        if (tapped >= 0) feed(round, tapped);
        else steer(round, x / layout.width);
        moved(tapped);
    }
    root.addEventListener('pointerdown', (event) => {
        event.preventDefault();
        finger = event.pointerId;
        root.setPointerCapture?.(finger);
        point(event, true);
    });
    root.addEventListener('pointermove', (event) => { if (event.pointerId === finger) point(event, false); });
    const lift = (event) => { if (event.pointerId === finger) finger = null; };
    root.addEventListener('pointerup', lift);
    root.addEventListener('pointercancel', lift);

    root.addEventListener('keydown', (event) => {
        const gate = Number(event.key) - 1;
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') steer(round, round.wish + (event.key === 'ArrowLeft' ? -KEY_STEP : KEY_STEP));
        else if (event.key === ' ') steer(round, round.wish);
        else if (event.key === 'Enter') power();
        else if (gate >= 0 && gate < 3) feed(round, gate);
        else return;
        event.preventDefault();
        moved(gate >= 0 ? gate : -1);
    });
}
