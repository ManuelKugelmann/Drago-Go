// The eye over the free field: it looks down at a slant, always the same way, and is moved and brought nearer by hand. Pure. Metres; x to the right, z towards the child.
// Where it looks: { x, z: the place of the ground in the middle of the window, far: metres from there to the eye }
import { FIELD } from '../../care/plots.js';
import { camera, project, rayThrough } from '../../scene3d/maths.js';

export const DOWN = 0.66; // radians
const FOV = 0.52, NEAREST = 6.5, FARTHEST = 34, ROUND_IT = 3; // the window's height as an angle; metres; so much of what lies round the field is seen with it
const EDGE = { beside: 2.4, behind: 4, before: 1.5 }; // metres beside the field that may be seen with it, and how far behind it and before it the middle of the window may come

const held = (value, least, most) => Math.max(least, Math.min(most, value));
/** So far away the whole width of the field is in the window, where that is not farther than plants can still be told apart. */
export const farthest = (aspect) => held((FIELD.wide + ROUND_IT) / (2 * Math.tan(FOV / 2) * aspect), NEAREST * 2, FARTHEST);

/** From far away the field stays in the middle; from near the eye comes to every corner of it. */
export function heldView({ x, z, far: wished }, aspect) {
    const far = held(wished, NEAREST, farthest(aspect)), half = far * Math.tan(FOV / 2), aside = Math.max(0.4, FIELD.wide / 2 + EDGE.beside - half * aspect), ahead = Math.min(FIELD.deep / 2, half);
    return { x: held(x, -aside, aside), z: held(z, -FIELD.deep / 2 - EDGE.behind, FIELD.deep / 2 + EDGE.before - ahead * 0.6), far };
}

/** -> a camera for the stage (scene3d/maths.js) */
export const eyeOver = ({ x, z, far }, aspect) => camera({ eye: [x, far * Math.sin(DOWN), z + far * Math.cos(DOWN)], target: [x, 0, z], fovY: FOV, aspect, near: 0.5, far: 160 });

/** The place of the ground under a point of the window. px: [x, y]; size: [width, height]; height(x, z): how high the ground is there. -> [x, z] */
export function groundUnder(view, [px, py], [width, high], height = () => 0) {
    const ray = rayThrough(view, (px / width) * 2 - 1, 1 - (py / high) * 2);
    if (ray[1] > -0.02) ray[1] = -0.02;
    let at = [view.target[0], view.target[2]];
    for (let i = 0; i < 4; i++) { const steps = (height(...at) - view.eye[1]) / ray[1]; at = [view.eye[0] + ray[0] * steps, view.eye[2] + ray[2] * steps]; }
    return at;
}

/** Where a place is in the window. -> { x, y, unit: px of a metre there } */
export function pointOf(view, at, [width, high]) {
    const { x, y, depth } = project(view, at);
    return { x: ((x + 1) / 2) * width, y: ((1 - y) / 2) * high, unit: high / (2 * Math.tan(FOV / 2) * depth) };
}

/** What lay under the fingers stays under them. from, to: px; times: so much farther apart they are. -> where it looks then */
export function gripped(look, from, to, times, size) {
    const aspect = size[0] / size[1], nearer = heldView({ ...look, far: look.far / times }, aspect), [ax, az] = groundUnder(eyeOver(look, aspect), from, size), [bx, bz] = groundUnder(eyeOver(nearer, aspect), to, size);
    return heldView({ ...nearer, x: nearer.x + ax - bx, z: nearer.z + az - bz }, aspect);
}

/** A place of the ground comes to a point of the window. -> where it looks then */
export const broughtTo = (look, at, to, size) => { const aspect = size[0] / size[1], [x, z] = groundUnder(eyeOver(look, aspect), to, size); return heldView({ ...look, x: look.x + at[0] - x, z: look.z + at[1] - z }, aspect); };
