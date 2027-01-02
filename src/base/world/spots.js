// Points of a painted cavern as points of its world. In the painting a place is easily seen: x and y as shares of the picture (0 left, top .. 1 right, bottom);
// how far away it is, the numbers of the painting's depth say (public/art/deep/, scene3d/relief.js). Pure.
import { unpackLayer } from '../../scene3d/relief.js';

/** How tall a grown dragon is, in world units. */
export const TALL = 2;
/** The shape of the middle of every painted world, width / height: x of a place is a share of its width. The painting goes on to both sides, and the shape of all of it. */
export const PAINTED = 768 / 1344, PAINTED_WIDE = 128 / 84;

const BEHIND = 0.96, THICK = 0.15; // what is painted nearer than this share of its way hides its feet, but not the ground under them; half of how thick its body is, a share of its height: over its feet it needs that much room before a rock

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
const NEARER = 0.97; // so much nearer than the rim is painted: it stands before the dragon (BEFORE in room.js), and from where the eye rests it lies exactly on itself
const ASIDE = 0.05, DOWN = 0.06; // it goes on so far past the opening to both sides, and down below it, as shares of the painting's width and height
const WIDER = 1.24, BENT = 0.25; // the rim goes on so far beyond the opening, in halves of its width: past it stands who stands beside the nest; how flat the opening is seen: from its middle to its front edge, in halves of its width
/** The front rim of a nest, { x, lip, half }, as a layer of its own (rim.js). -> { away, box: [left, top, right, bottom], middle: [x, y], hole: its halves, whole: those of its outer edge } in shares of the painting */
export function rimOf(depth, nest) {
    const { x, lip, half } = nest, down = DOWN * (half / 0.1), middle = [x, lip - BENT * half];
    return { away: nestAway(depth, nest) * NEARER, box: [Math.max(0, x - half - ASIDE), middle[1] - 0.004, Math.min(1, x + half + ASIDE), lip + down], middle, hole: [half, BENT * half], whole: [half * WIDER, lip + down - middle[1]] };
}
/** How far away what is seen there is, with the front rims of the nests. */
export function withRims(depth, nests) {
    const rims = nests.map((nest) => rimOf(depth, nest)), within = ([a, b], [x, y], [wide, high]) => ((x - a) / wide) ** 2 + ((y - b) / high) ** 2 < 1;
    return (x, y) => rims.reduce((least, { away, middle, hole, whole }) => (y > middle[1] && within(middle, [x, y], whole) && !within(middle, [x, y], hole) ? Math.min(least, away) : least), depth(x, y));
}
/** On the ground, body: { x, y, half, up }: near a wall the painting's depth is no sharp edge, the wall reaches a little over what is beside it. */
export const groundAway = (depth, body, most) => clearOf(depth, body, Math.min(most, depth(body.x, body.y)), 0.89);

/** How much of one that is seen there stands beside the window, 0 .. 1. { x: of its middle, height }: px; wide: its length by its height; window: px. */
export function beside({ x, height }, wide, window) {
    const long = height * wide;
    return Math.min(1, Math.max(0, long / 2 - x, x + long / 2 - window) / long);
}

/** How much of the smaller one of two who are seen, { x: its middle, y: its feet, height } px, is where the other one is, 0 .. 1. wide: their width, share of the height */
export function sharedBy(a, b, wide) {
    const across = Math.min(a.x + (a.height * wide) / 2, b.x + (b.height * wide) / 2) - Math.max(a.x - (a.height * wide) / 2, b.x - (b.height * wide) / 2), up = Math.min(a.y, b.y) - Math.max(a.y - a.height, b.y - b.height);
    return (Math.max(0, across) * Math.max(0, up)) / (wide * Math.min(a.height, b.height) ** 2);
}

/** How much of who is seen there is behind things that stand before it, 0 .. 1, as in sharedBy. wide, slim: how wide it is, and such a thing without a `wide` of its own, as a share of the height */
export function coveredBy(who, things, wide, slim) {
    const box = ({ x, y, height }, share) => [x - (height * share) / 2, y - height, x + (height * share) / 2, y], [left, top, right, foot] = box(who, wide);
    return Math.max(0, ...things.map((thing) => box(thing, thing.wide ?? slim)).map(([l, t, r, f]) => Math.max(0, Math.min(right, r) - Math.max(left, l)) * Math.max(0, Math.min(foot, f) - Math.max(top, t)))) / (wide * who.height ** 2);
}

/** How much of somebody who stands at that point of the world is behind what is painted there, 0 .. 1: of its body and its head, wings do not count. long, tall: in world units. */
export function hiddenShare({ eye, fov, horizon }, depth, [x, y, z], long, tall) {
    const away = eye[2] - z, seen = reach({ fov }) * away;
    let hidden = 0, all = 0;
    for (let u = -4; u <= 4; u++) for (let v = 0; v <= 4; v++) {
        if (v > 2 && Math.abs(u) > 2) continue;
        const [px, py] = [0.5 + (x + (u / 8) * long - eye[0]) / (PAINTED * seen), horizon + (eye[1] - y - (v / 4) * tall) / seen];
        all += 1;
        if (py < 1 && depth(px, py) < (v ? away + THICK * tall : away * BEHIND)) hidden += 1;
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
