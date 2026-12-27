// Where the valley of "Funkenfluss" lies on the screen. Pure. The picture fills the whole screen. The gates stand in one
// row between the banks of the painted bed, with an opening for the river (row.js), far enough up to be seen over the sun
// and still in reach of a thumb; over them lies the beam
// with the task. The button of the dragon's power lies in the corner beside the sun, across from the dragon.
import { LINE_LOW } from './flow.js';
import { ROW } from './sim.js';
import { roomFor, rowPlan } from './row.js';
import { BANKS, fitHill } from './hill.js';

export const GATE_HIGH = 58, BEAM_HIGH = 50; // px: a gate, and the beam with the task over the row
const SUN_UP = 74; // the magic sun hovers this far over the bottom edge
const SUN_ROOM = 40; // px over the sun where the line stands when fluff lands on it
const SOURCE_DOWN = 26; // the source of the grey lies this far under the top
const EDGE = 6, POST = 6; // px the row keeps from the edge of the lanes; a post between two gates
const LEAST_WIDE = 48, NARROW = 300, POST_NARROW = 2; // px a gate is wide at least; in lanes narrower than any phone (a small one with its writing set large) the posts are thinner
const UNDER_TOP = 4, OVER_SUN = 4; // px the beam keeps from what lies over it, the gates from the end of the lanes
export const POWER_SIZE = 60; // px: the round button of the dragon's power
const POWER_UP = 22, POWER_IN = 10; // px it keeps from the bottom edge (the lamps lie there) and from the side
const SOURCE_FREE = 34; // px under the source that stay free of the beam: on a low screen the source moves up

/**
 * width: of the three lanes. top: where the free part of the screen begins (under the dragon's bubble). across: how wide the window is, with the
 * lanes in its middle. -> places in px from the left edge of the lanes, which is `left` px into the window; `row`: the band the gates stand in,
 * `beam`: the board with the task over it, `power`: the button; `hill`: where the painted hill lies in the window (hill.js);
 * `boxes`: the gates that stand just now (ember.js keeps them)
 */
export function layoutOf(width, height, top, across = width) {
    const sunY = height - SUN_UP, lowY = sunY - SUN_ROOM;
    const layout = { width, height, across, left: (across - width) / 2, sunX: width / 2, sunY, lowY, topY: Math.min(top + SOURCE_DOWN, lowY - 60) };
    const wanted = Math.round(screenY(layout, ROW.y) - GATE_HIGH / 2);
    const rowTop = Math.max(top + UNDER_TOP + BEAM_HIGH, Math.min(wanted, lowY - GATE_HIGH - OVER_SUN)); // under the bubble first
    const hill = fitHill(across, height, rowTop + GATE_HIGH / 2); // the painted hill, with its river bed under the gates
    const rowWide = Math.min(width - 2 * EDGE, hill.bed * BANKS);
    const row = { left: (width - rowWide) / 2, top: rowTop, width: rowWide, height: GATE_HIGH };
    const beam = { left: row.left, top: rowTop - BEAM_HIGH, width: row.width, height: BEAM_HIGH };
    const power = { left: width - POWER_IN - POWER_SIZE, top: height - POWER_UP - POWER_SIZE, width: POWER_SIZE, height: POWER_SIZE };
    return { ...layout, topY: Math.min(layout.topY, beam.top - SOURCE_FREE), row, beam, power, hill, boxes: [] };
}

const postOf = (width) => (width < NARROW ? POST_NARROW : POST);

/** The gates of a row of `many` with the opening in `lane`, as boxes in px: [{ left, top, width, height }], with a post's room around each. */
export function sluiceBoxes(layout, many, lane) {
    const { row, width } = layout, post = postOf(width);
    return rowPlan(rowOf(layout), many, lane).gates.map((gate) => ({ left: gate.left * width + post / 2, top: row.top, width: (gate.right - gate.left) * width - post, height: row.height }));
}

/** How many gates have room in the row, each one wide enough for a finger: [with the opening in lane 0, 1, 2], none more than `most`. */
export const gatesAcross = (layout, most) => roomFor(rowOf(layout), (LEAST_WIDE + postOf(layout.width)) / layout.width, most);

/** Where the row stands for the round (sim.js): its height in the valley, and from where to where it reaches across the lanes. */
export function rowOf(layout) {
    const { row, width } = layout;
    return { y: valleyY(layout, row.top + row.height / 2), left: row.left / width, right: (row.left + row.width) / width };
}
/** Height in the valley (0 sun .. 1 source) -> px from the top. */
export function screenY({ sunY, lowY, topY }, y) {
    return y < LINE_LOW ? sunY + (lowY - sunY) * (y / LINE_LOW) : lowY + (topY - lowY) * ((y - LINE_LOW) / (1 - LINE_LOW));
}

/** px from the top -> height in the valley: where a thing on the screen is for the round. */
export function valleyY({ sunY, lowY, topY }, px) {
    return px > lowY ? (LINE_LOW * (sunY - px)) / (sunY - lowY) : LINE_LOW + ((1 - LINE_LOW) * (lowY - px)) / (lowY - topY);
}

/** Where the middle of a label stands that should stand at `middle`, so the whole label (`wide` px) stays on the screen. */
export function keptOnScreen(middle, wide, width) {
    return wide >= width ? width / 2 : Math.min(width - wide / 2, Math.max(wide / 2, middle));
}

const NEAR = 6; // px around the button that still count as it

/** Whether a finger is on the button of the dragon's power. */
export const powerAt = ({ power }, x, y) => x > power.left - NEAR && x < power.left + power.width + NEAR && y > power.top - NEAR && y < power.top + power.height + NEAR;
