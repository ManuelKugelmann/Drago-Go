// Camera maths for the 3D scenes. Pure. The world is right-handed: x to the right, y up, the viewer looks along -z;
// the ground is the plane y = 0. Matrices are 16 numbers, column by column, as WebGL takes them.

export function multiply(a, b) {
    const out = new Array(16);
    for (let column = 0; column < 4; column++) {
        for (let row = 0; row < 4; row++) {
            let sum = 0;
            for (let k = 0; k < 4; k++) sum += a[k * 4 + row] * b[column * 4 + k];
            out[column * 4 + row] = sum;
        }
    }
    return out;
}

/** fovY: the opening angle from top to bottom, in radians. aspect: width / height. */
export function perspective(fovY, aspect, near, far) {
    const f = 1 / Math.tan(fovY / 2), span = near - far;
    return [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / span, -1, 0, 0, (2 * far * near) / span, 0];
}

const minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a) => { const length = Math.hypot(a[0], a[1], a[2]); return [a[0] / length, a[1] / length, a[2] / length]; };

/** The view of a camera that stands at `eye` and looks at `target`, head up. */
export function lookAt(eye, target) {
    const back = unit(minus(eye, target)), right = unit(cross([0, 1, 0], back)), up = cross(back, right);
    return [right[0], up[0], back[0], 0, right[1], up[1], back[1], 0, right[2], up[2], back[2], 0, -dot(right, eye), -dot(up, eye), -dot(back, eye), 1];
}

/**
 * A camera: { eye, target, fovY, aspect } -> the same with `matrix` (world to clip space) and the directions
 * `right`, `up`, `forward` it sees along.
 */
export function camera({ eye, target, fovY, aspect, near = 0.1, far = 200 }) {
    const forward = unit(minus(target, eye)), right = unit(cross(forward, [0, 1, 0])), up = cross(right, forward);
    return { eye, target, fovY, aspect, forward, right, up, matrix: multiply(perspective(fovY, aspect, near, far), lookAt(eye, target)) };
}

/** Where a point of the world is on the screen: -> { x, y } from -1 (left, bottom) to 1 (right, top), and its depth along the view. */
export function project(view, [x, y, z]) {
    const m = view.matrix, w = m[3] * x + m[7] * y + m[11] * z + m[15];
    return { x: (m[0] * x + m[4] * y + m[8] * z + m[12]) / w, y: (m[1] * x + m[5] * y + m[9] * z + m[13]) / w, depth: w };
}

/** The way an upright picture lies that faces this camera: the camera's right-hand direction, level with the ground, of length 1. */
export function levelRight(view) {
    const flat = Math.hypot(view.right[0], view.right[2]);
    return [view.right[0] / flat, 0, view.right[2] / flat];
}

/**
 * The way one upright picture lies. Its own facing comes first (across: it stands like a wall); else the one of the camera at rest, so that
 * it is a thing with one place and one facing in the world and does not sway when the eye moves a little; a picture that `turns`, and every
 * picture where no rest is known, faces the camera as it looks now. now, rest: of levelRight.
 */
export const sheetAcross = ({ across, turns }, now, rest) => across ?? (turns ? now : rest ?? now);

/** The ray through a point of the screen (x, y from -1 to 1): -> a direction of length 1. */
export function rayThrough(view, x, y) {
    const half = Math.tan(view.fovY / 2);
    return unit([0, 1, 2].map((i) => view.forward[i] + view.right[i] * x * half * view.aspect + view.up[i] * y * half));
}

/** The point of the ground (y = 0) that is seen at a point of the screen by either kind of camera, or null where the sky is. */
export function groundAt(view, x, y) {
    const { window: seen, eye } = view, mix = (from, to, share) => from + ((to - from) * (share + 1)) / 2;
    const ray = seen ? [mix(seen.left, seen.right, x) - eye[0], mix(seen.bottom, seen.top, y) - eye[1], -eye[2]] : rayThrough(view, x, y);
    if (ray[1] >= -1e-6) return null;
    const steps = -view.eye[1] / ray[1];
    return [view.eye[0] + ray[0] * steps, 0, view.eye[2] + ray[2] * steps];
}

/** How many world units one screen height covers at a point of the world: for sizing a billboard from its size on the screen. */
export function unitsPerScreen(view, point) {
    return 2 * dot(minus(point, view.eye), view.forward) * Math.tan(view.fovY / 2);
}

/**
 * Lays a picture over what the camera sees, so that its line `floor` (0 top .. 1 bottom) lies at screen height
 * `lineY` (-1 .. 1) and the picture covers the screen with `margin` to spare at the top and at both sides. Below it may
 * end before the screen does: there the task card lies over the scene.
 * pictureAspect: width / height of the picture. -> { width, height, floor, lineY, u(x), v(y) }: the size of the picture in
 * screen units and the way from screen to picture coordinates.
 */
export function drape({ floor, lineY, aspect, pictureAspect, margin = 0.08 }) {
    const reach = 1 + margin;
    const height = Math.max((reach - lineY) / floor, (2 * reach * aspect) / pictureAspect);
    const width = (height * pictureAspect) / aspect;
    return { width, height, floor, lineY, u: (x) => 0.5 + x / width, v: (y) => floor - (y - lineY) / height };
}

/**
 * A camera that looks straight along -z through a window in the plane z = 0: whatever lies in that plane is seen
 * exactly where the window puts it, from wherever the eye stands; things behind or in front of the plane shift
 * against it when the eye moves. eye: [x, y, z] with z > 0. window: { left, right, bottom, top } in world units.
 * -> { eye, matrix } for project().
 */
export function windowCamera({ eye, window, near = 1, far = 20000 }) {
    const [ex, ey, ez] = eye, k = near / ez;
    const l = (window.left - ex) * k, r = (window.right - ex) * k, b = (window.bottom - ey) * k, t = (window.top - ey) * k;
    const frustum = [(2 * near) / (r - l), 0, 0, 0, 0, (2 * near) / (t - b), 0, 0, (r + l) / (r - l), (t + b) / (t - b), (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0];
    const move = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -ex, -ey, -ez, 1];
    return { eye, window, right: [1, 0, 0], up: [0, 1, 0], forward: [0, 0, -1], matrix: multiply(frustum, move) };
}
