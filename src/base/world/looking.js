// Where the child looks in a cavern that is larger than the window. The eye stays where the painter stood; only the part of the picture the window shows is moved and brought nearer,
// so nothing painted is ever stretched (scene3d/crop.js). A look is a camera of kit/pan.js, { x, y, zoom }, px of the picture at rest. Pure.
import { asideOf, within } from '../../kit/pan.js';

const NEAREST = 1.8; // so many times larger at most: nearer than that a painting is only a blur
const ENDS = 0.01, LEANS = 0.6; // of the painting's width at either side, never shown; how far the eye goes aside with the look, as a share of a leaning phone: near rock passes what lies behind it

/** The cavern as within() and gripped() of kit/pan.js want it. flight: of framing.js; ends: of data/worlds.js. At rest the window shows its middle. */
export function spanOf({ inside: { eye, target, fov }, seen }, width, height, ends = ENDS) {
    const half = Math.tan((fov * Math.PI) / 360), down = Math.atan2(eye[1] - target[1], eye[2] - target[2]);
    const edge = (seen * (1 - 2 * ends) * (Math.cos(down) - half * Math.abs(Math.sin(down)))) / ((half * width) / height); // in half windows; the camera looks a little down, there the painting ends soonest at the bottom
    return { unit: 1, middle: [width / 2, height / 2], size: [width * Math.max(1, edge), height], sides: 0, most: NEAREST };
}

const EDGE = { share: 0.18, least: 64 }, STEP = 0.6; // so much of the window at either side means "go on there", px at least: a phone keeps its outermost strip for its own way back; so much of the window the view goes on then

/** A tap near the left or the right edge of the window: where the child looks after it, or null: it was none, or the picture ends there. look: where it looks now; x: px in the window */
export function onward(span, look, x, width, height) {
    const edge = Math.max(EDGE.least, width * EDGE.share), side = x < edge ? -1 : x > width - edge ? 1 : 0;
    return side ? movedTo(span, look, look.x + (side * STEP * width) / look.zoom, width, height) : null;
}
/** The look with that place (px of the picture at rest) in its middle, as far as the picture goes; null: it is that already. */
export function movedTo(span, look, x, width, height) {
    const next = within(span, { ...look, x }, width, height);
    return Math.abs(next.x - look.x) * look.zoom < 1 ? null : next;
}
/** How far the eye goes aside, for a phone that leans so far; -1 .. 1 */
export const leaning = (span, look, lean) => Math.max(-1, Math.min(1, lean + LEANS * (look ? asideOf(span, look) : 0)));
/** Whether there is so much more to the sides that it is worth telling. */
export const goesOn = ({ size: [wide], middle: [half] }) => wide > half * 2.4;
