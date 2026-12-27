// A wheel that is turned with a finger: it follows a little, and which way it was turned is the answer.
import { zoomOf } from '../zoom.js';

const ENOUGH = 11, GIVES = 32; // degrees the finger has to go round; degrees the wheel gives at most

/** wheel: of trainView. may(): is it to be turned now? turned(way): 1 to the right, -1 to the left. */
export function turnedByHand(wheel, may, turned) {
    let from = null, by = 0, rest = '';
    const canvas = wheel.querySelector('canvas');
    const angle = ({ clientX, clientY }) => { const { left, top, width, height } = wheel.getBoundingClientRect(); return (Math.atan2(clientY - top - height / 2, clientX - left - width / 2) * 180) / Math.PI; };
    wheel.classList.add('by-hand');
    wheel.addEventListener('pointerdown', (event) => {
        if (!may() || event.button) return;
        from = angle(event);
        by = 0;
        rest = canvas.style.rotate;
        wheel.setPointerCapture(event.pointerId);
    });
    wheel.addEventListener('pointermove', (event) => {
        if (from === null) return;
        by = ((angle(event) - from + 540) % 360) - 180;
        canvas.style.rotate = `${parseFloat(rest) + Math.max(-GIVES, Math.min(GIVES, by))}deg`;
    });
    for (const end of ['pointerup', 'pointercancel']) wheel.addEventListener(end, () => {
        if (from === null) return;
        from = null;
        canvas.style.rotate = rest;
        if (end === 'pointerup' && Math.abs(by) >= ENOUGH && may()) turned(Math.sign(by));
    });
}

/** Where a finger is on the wall, in its own measure. */
export function onWall(wall, { clientX, clientY }, unit) {
    const { left, top } = wall.getBoundingClientRect(), by = zoomOf(wall) * unit;
    return [(clientX - left) / by, (clientY - top) / by];
}
