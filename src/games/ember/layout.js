// Where the valley of "Funkenfluss" lies on the screen. Pure. The picture fills the whole screen; everything that has to
// be touched stands in its lower half, in reach of a thumb.
import { LINE_LOW } from './flow.js';
import { GATE_PLACES } from './sim.js';

export const GATE_SIZE = { width: 128, height: 62 };
const SUN_UP = 74; // the magic sun hovers this far over the bottom edge
const GATES_HIGH = { least: 156, share: 0.22, most: 200 }; // the part of the valley the gates stand in
const SOURCE_DOWN = 26; // the source of the grey lies this far under the task

/** top: where the free part of the screen begins (under the task). -> places in px, `boxes`: the gates */
export function layoutOf(width, height, top) {
    const sunY = height - SUN_UP;
    const lowY = sunY - Math.min(GATES_HIGH.most, Math.max(GATES_HIGH.least, height * GATES_HIGH.share));
    const layout = { width, height, sunX: width / 2, sunY, lowY, topY: Math.min(top + SOURCE_DOWN, lowY - 60) };
    return { ...layout, boxes: gateBoxes(layout) };
}

/** Height in the valley (0 sun .. 1 source) -> px from the top. */
export function screenY({ sunY, lowY, topY }, y) {
    return y < LINE_LOW ? sunY + (lowY - sunY) * (y / LINE_LOW) : lowY + (topY - lowY) * ((y - LINE_LOW) / (1 - LINE_LOW));
}

// The gates as boxes in px: [{ left, top, width, height }]
function gateBoxes(layout) {
    return GATE_PLACES.map(({ x, y }) => {
        const middle = Math.min(layout.width - GATE_SIZE.width / 2 - 6, Math.max(GATE_SIZE.width / 2 + 6, x * layout.width));
        return { left: middle - GATE_SIZE.width / 2, top: screenY(layout, y) - GATE_SIZE.height / 2, ...GATE_SIZE };
    });
}

/** Where the middle of a label stands that should stand at `middle`, so the whole label (`wide` px) stays on the screen. */
export function keptOnScreen(middle, wide, width) {
    return wide >= width ? width / 2 : Math.min(width - wide / 2, Math.max(wide / 2, middle));
}

const NEAR = 6; // px around a gate that still count as the gate

/** The gate under a finger, or -1. */
export function gateAt({ boxes }, x, y) {
    return boxes.findIndex((box) => x > box.left - NEAR && x < box.left + box.width + NEAR && y > box.top - NEAR && y < box.top + box.height + NEAR);
}
