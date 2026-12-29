// Points of a painted cavern as points of its world. In the painting a place is easily seen: x and y as shares of the picture (0 left, top .. 1 right, bottom);
// how far away it is, the numbers of the painting's depth say (public/art/deep/, scene3d/relief.js). Pure.
import { unpackLayer } from '../../scene3d/relief.js';

/** How tall a grown dragon is, in world units. */
export const TALL = 2;
/** The shape of the middle of every painted world, width / height: x of a place is a share of its width. The painting goes on to both sides, and the shape of all of it. */
export const PAINTED = 768 / 1344, PAINTED_WIDE = 128 / 84;

const BEHIND = 0.96; // what is painted nearer than this share of its way hides it: the ground under its feet does not

/** So many world units high is what the painter sees, a unit away from the eye. */
export const reach = ({ fov }) => 2 * Math.tan((fov * Math.PI) / 360);

/** picture: { eye, fov, horizon } of data/worlds.js -> the point of the world that is seen at x, y, so far away along the way of the eye */
export function pointIn(picture, x, y, away) {
    const { eye, horizon } = picture, seen = reach(picture) * away;
    return [eye[0] + (x - 0.5) * PAINTED * seen, eye[1] - (y - horizon) * seen, eye[2] - away];
}

/**
 * How far away who is seen in a part of the painting may be, so that nothing painted there cuts through it. half, up: the part reaches so far from x to both sides and up from y, as shares of
 * the width and the height; away: of the spot it stands on; another: what is nearer than this share of that is a thing of its own that stands before it, and may cover it.
 */
function clearOf(depth, { x, y, half, up }, away, another) {
    let least = away;
    for (let u = -8; u <= 8; u++) for (let v = 0; v <= 4; v++) {
        const there = depth(x + (u / 8) * half, y - (v / 4) * up);
        if (there > away * another) least = Math.min(least, there);
    }
    return least;
}
/** In a nest, { x, lip, half } of data/worlds.js: its side at the rock comes nearer than its front edge. depth: depthIn() */
export const nestAway = (depth, { x, lip, half }) => clearOf(depth, { x, y: lip, half, up: half / 2 }, depth(x, lip), 0.8);
/** On the ground, body: { x, y, half, up }: near a wall the painting's depth is no sharp edge, the wall reaches a little over what is beside it. */
export const groundAway = (depth, body, most) => clearOf(depth, body, Math.min(most, depth(body.x, body.y)), 0.89);

/** How much of somebody who stands at that point of the world is behind what is painted there, 0 .. 1. long, tall: in world units. */
export function hiddenShare({ eye, fov, horizon }, depth, [x, y, z], long, tall) {
    const away = eye[2] - z, seen = reach({ fov }) * away;
    let hidden = 0, all = 0;
    for (let u = -4; u <= 4; u++) for (let v = 0; v <= 4; v++) {
        const [px, py] = [0.5 + (x + (u / 8) * long - eye[0]) / (PAINTED * seen), horizon + (eye[1] - y - (v / 4) * tall) / seen];
        all += 1;
        if (py < 1 && depth(px, py) < away * BEHIND) hidden += 1;
    }
    return hidden / all;
}

/** numbers: a painting's depth as its file has it -> (x, y) => how far away what is painted there is; x as a share of the middle; beyond the edges it is as at the edge */
export function depthIn({ slope, columns, rows, near, behind, wings = {} }, picture) {
    const [far, front] = [behind, near].map((layer) => layer && unpackLayer(layer)), high = reach(picture), across = PAINTED / (columns / rows), within = (value, most) => Math.max(0, Math.min(most, Math.round(value)));
    const aside = Object.entries(wings).map(([side, wing]) => ({ ...wing, near: unpackLayer(wing.near), over: (u) => (side === 'left' ? u < wing.to : u > wing.from) }));
    return (x, y) => {
        const u = 0.5 + (x - 0.5) * across, row = within(y * rows, rows), spot = (share, count) => row * (count + 1) + within(share * count, count), knot = spot(u, columns), wing = aside.find((one) => one.over(u));
        const number = (wing && wing.near[spot((u - wing.from) / (wing.to - wing.from), wing.columns)]) || front?.[knot] || far[knot];
        return (slope * picture.eye[1]) / ((number / 255) * high);
    };
}
