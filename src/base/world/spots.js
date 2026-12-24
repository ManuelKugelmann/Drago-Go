// Points of a painted cavern as points of its world. In the painting a place is easily seen: x and y as shares of the picture (0 left, top .. 1 right, bottom);
// how far away it is, the numbers of the painting's depth say (public/art/deep/, scene3d/relief.js). Pure.
import { unpackLayer } from '../../scene3d/relief.js';

/** How tall a grown dragon is, in world units. */
export const TALL = 2;
/** The shape of every painted world, width / height. */
export const PAINTED = 768 / 1344;

/** So many world units high is what the painter sees, a unit away from the eye. */
export const reach = ({ fov }) => 2 * Math.tan((fov * Math.PI) / 360);

/** picture: { eye, fov, horizon } of data/worlds.js -> the point of the world that is seen at x, y, so far away along the way of the eye */
export function pointIn(picture, x, y, away) {
    const { eye, horizon } = picture, seen = reach(picture) * away;
    return [eye[0] + (x - 0.5) * PAINTED * seen, eye[1] - (y - horizon) * seen, eye[2] - away];
}

/** numbers: a painting's depth as its file has it -> (x, y) => how far away what is painted there is; x as a share of the upright painting */
export function depthIn({ slope, columns, rows, near, behind }, picture) {
    const [far, front] = [behind, near].map((layer) => layer && unpackLayer(layer)), high = reach(picture), across = PAINTED / (columns / rows); // a wide painting has the upright one in its middle
    return (x, y) => {
        const knot = Math.round(y * rows) * (columns + 1) + Math.round((0.5 + (x - 0.5) * across) * columns);
        return (slope * picture.eye[1]) / (((front?.[knot] || far[knot]) / 255) * high);
    };
}
