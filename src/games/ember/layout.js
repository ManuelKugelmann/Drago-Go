// Where the valley of "Funkenfluss" lies on the screen. Pure. The picture fills the whole screen. The gates hang far up
// the river, one in each lane, and still in the lower two thirds of the screen, in reach of a thumb. The button of the
// dragon's power lies in the corner beside the sun, across from the dragon.
import { LINE_LOW } from './flow.js';
import { GATE_PLACES } from './sim.js';

export const GATE_SIZE = { width: 128, height: 62 }; // on a screen too narrow for two of them side by side they are narrower
const SUN_UP = 74; // the magic sun hovers this far over the bottom edge
const SUN_ROOM = 40; // px over the sun where the line stands when fluff lands on it
const SOURCE_DOWN = 26; // the source of the grey lies this far under the task
const EDGE = 6, APART = 10; // px a gate keeps from the edge and from the gate beside it; from the gate over it
const UNDER_TASK = 6, OVER_SUN = 4; // px a row of gates keeps from the task over it and from the end of the lanes
export const POWER_SIZE = 60; // px: the round button of the dragon's power
const POWER_UP = 22, POWER_IN = 10; // px it keeps from the bottom edge (the lamps lie there) and from the side
const SOURCE_FREE = 34; // px under the source that stay free of gates: on a low screen it moves up, under the task

/**
 * width: of the three lanes. top: where the free part of the screen begins (under the task). across: how wide the window is, with the
 * lanes in its middle. -> places in px from the left edge of the lanes, which is `left` px into the window; `boxes`: the gates, `power`: the button
 */
export function layoutOf(width, height, top, across = width) {
    const sunY = height - SUN_UP, lowY = sunY - SUN_ROOM;
    const layout = { width, height, across, left: (across - width) / 2, sunX: width / 2, sunY, lowY, topY: Math.min(top + SOURCE_DOWN, lowY - 60) };
    const boxes = gateBoxes(layout, EDGE, top);
    const power = { left: width - POWER_IN - POWER_SIZE, top: height - POWER_UP - POWER_SIZE, width: POWER_SIZE, height: POWER_SIZE };
    return { ...layout, topY: Math.min(layout.topY, boxes[1].top - SOURCE_FREE), boxes, power };
}

/** Height in the valley (0 sun .. 1 source) -> px from the top. */
export function screenY({ sunY, lowY, topY }, y) {
    return y < LINE_LOW ? sunY + (lowY - sunY) * (y / LINE_LOW) : lowY + (topY - lowY) * ((y - LINE_LOW) / (1 - LINE_LOW));
}

/** px from the top -> height in the valley: where a thing on the screen is for the round. */
export function valleyY({ sunY, lowY, topY }, px) {
    return px > lowY ? (LINE_LOW * (sunY - px)) / (sunY - lowY) : LINE_LOW + ((1 - LINE_LOW) * (lowY - px)) / (lowY - topY);
}

// The gates as boxes in px: [{ left, top, width, height }]. The outer two stand side by side, the middle one over them.
// On a low window (a phone held sideways) the middle one would lie on the task: there all three hang in one row.
function gateBoxes(layout, edge, top) {
    const { height } = GATE_SIZE, width = Math.min(GATE_SIZE.width, Math.floor((layout.width - 2 * edge - APART) / 2));
    const boxes = GATE_PLACES.map(({ x, y }) => {
        const middle = Math.min(layout.width - width / 2 - edge, Math.max(width / 2 + edge, x * layout.width));
        return { left: middle - width / 2, top: Math.round(screenY(layout, y) - height / 2), width, height };
    });
    const [left, over] = boxes;
    over.top = Math.min(over.top, left.top - height - APART);
    if (over.top >= top + UNDER_TASK) return boxes;
    const free = layout.width - 2 * edge, wide = Math.min(GATE_SIZE.width, Math.floor((free - 2 * APART) / 3)), between = (free - 3 * wide) / 2;
    const row = Math.round(Math.max(top + UNDER_TASK, Math.min(left.top, layout.lowY - height - OVER_SUN))); // under the task first
    return boxes.map((_, i) => ({ left: edge + i * (wide + between), top: row, width: wide, height }));
}

/** Where the middle of a label stands that should stand at `middle`, so the whole label (`wide` px) stays on the screen. */
export function keptOnScreen(middle, wide, width) {
    return wide >= width ? width / 2 : Math.min(width - wide / 2, Math.max(wide / 2, middle));
}

const NEAR = 6; // px around a gate or the button that still count as it

/** The gate under a finger, or -1. */
export function gateAt({ boxes }, x, y) {
    return boxes.findIndex((box) => x > box.left - NEAR && x < box.left + box.width + NEAR && y > box.top - NEAR && y < box.top + box.height + NEAR);
}

/** Whether a finger is on the button of the dragon's power. */
export const powerAt = ({ power }, x, y) => x > power.left - NEAR && x < power.left + power.width + NEAR && y > power.top - NEAR && y < power.top + power.height + NEAR;
