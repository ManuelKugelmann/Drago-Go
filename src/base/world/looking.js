// Where the child looks in a cavern that is larger than the window. The eye stays where the painter stood; only the part of the picture the window shows is moved and brought nearer,
// so nothing painted is ever stretched. A look is a camera of kit/pan.js, { x, y, zoom }, px of the picture at rest. Pure.
import { asideOf } from '../../kit/pan.js';

const NEAREST = 1.8; // so many times larger at most: nearer than that a painting is only a blur
const ENDS = 0.01, LEANS = 0.6; // of the painting's width at either side, never shown; how far the eye goes aside with the look, as a share of a leaning phone: near rock passes what lies behind it

/** The cavern as within() and gripped() of kit/pan.js want it. flight: of framing.js; ends: of data/worlds.js. At rest the window shows its middle. */
export function spanOf({ inside: { eye, target, fov }, seen }, width, height, ends = ENDS) {
    const half = Math.tan((fov * Math.PI) / 360), down = Math.atan2(eye[1] - target[1], eye[2] - target[2]);
    const edge = (seen * (1 - 2 * ends) * (Math.cos(down) - half * Math.abs(Math.sin(down)))) / ((half * width) / height); // in half windows; the camera looks a little down, there the painting ends soonest at the bottom
    return { unit: 1, middle: [width / 2, height / 2], size: [width * Math.max(1, edge), height], sides: 0, most: NEAREST };
}
export const atRest = ({ middle: [x, y] }) => ({ x, y, zoom: 1 });

/** A camera (scene3d/maths.js) that sees only what the look shows of its picture. */
export function cropped(view, { x, y, zoom }, width, height) {
    const matrix = Float32Array.from(view.matrix), aside = (2 * x) / width - 1, up = 1 - (2 * y) / height;
    for (let i = 0; i < 16; i += 4) {
        matrix[i] = zoom * (view.matrix[i] - aside * view.matrix[i + 3]);
        matrix[i + 1] = zoom * (view.matrix[i + 1] - up * view.matrix[i + 3]);
    }
    return { ...view, matrix };
}
/** The same for what the page has laid over the picture at rest. */
export const shiftOf = ({ x, y, zoom }, width, height) => `translate(${width / 2 - x * zoom}px, ${height / 2 - y * zoom}px) scale(${zoom})`;

/** How far the eye goes aside, for a phone that leans so far; -1 .. 1 */
export const leaning = (span, look, lean) => Math.max(-1, Math.min(1, lean + LEANS * (look ? asideOf(span, look) : 0)));
/** Whether there is so much more to the sides that it is worth telling. */
export const goesOn = ({ size: [wide], middle: [half] }) => wide > half * 2.4;
