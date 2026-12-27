// Where the lights of a place shine back from the wet round of a dragon's eyes (shade.js, EYE). Pure.
import { LIDS } from './eyeballs.js';

const FAR = 0.44, HIGH = 0.13; // halves of an eye: no farther from the middle, or a lid would hide it; the sun no lower, or it would look up out of the ground
const HIGHEST = 0.55, LOWEST = 0.15, NOON = [1, 0.985, 0.955], EVENING = [1, 0.8, 0.5]; // how high it stands, 0..1; the night lies over the whole dragon by itself
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a) => { const long = Math.hypot(...a) || 1; return a.map((value) => value / long); };

/**
 * view: to who looks at it, light: to the light, both in the world; sun: whether it is the one of the sky.
 * -> [towards the left of who looks, up], halves of an eye from its middle. A ball shines where it faces halfway between the two, and it does so at the same place in both eyes.
 */
export function glintOf(view, light, sun = false) {
    const to = unit(view), right = unit([to[2], 0, -to[0]]), up = [to[1] * right[2] - to[2] * right[1], to[2] * right[0] - to[0] * right[2], to[0] * right[1] - to[1] * right[0]], faces = unit(unit(light).map((value, k) => value + to[k]));
    const [x, y] = [-dot(faces, right) * LIDS, dot(faces, up) * LIDS], much = Math.min(1, FAR / Math.max(1e-6, Math.hypot(x, y)));
    return [x * much, sun ? Math.max(HIGH, y * much) : y * much];
}

/** How the world stands in the picture beside its head: view: to who looks at it, up: what is up in the world, both as the head stands -> [aside, up], of length 1: that way is up, however it nods or lies */
export function uprightOf(view, up) {
    const to = unit(view), right = unit([to[2], 0, -to[0]]), over = [to[1] * right[2] - to[2] * right[1], to[2] * right[0] - to[0] * right[2], to[0] * right[1] - to[1] * right[0]], [aside, high] = [-dot(up, right), dot(up, over)], long = Math.hypot(aside, high);
    return long < 1e-6 ? [0, 1] : [aside / long, high / long];
}

/** A place of glintOf(), beside a head for which the world stands like that. */
export const besideHead = ([x, y], [aside, high]) => [x * high + y * aside, y * high - x * aside];

/** The colour of the sun in its eyes: white from high up, golden when it is low. sun: the way to it, up in the middle */
export function sunToneOf(sun) {
    const share = Math.min(1, Math.max(0, (unit(sun)[1] - LOWEST) / (HIGHEST - LOWEST)));
    return EVENING.map((value, k) => value + (NOON[k] - value) * share);
}
