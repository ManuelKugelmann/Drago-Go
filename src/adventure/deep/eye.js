// The eye that looks down on a level at a slant, and the way from the screen back to a tile. Pure.
// It goes along with the dragon, so near things pass far ones, and a little to the side and up with the phone's tilt.
import { camera, project, rayThrough } from '../../scene3d/maths.js';
import { lookOf } from '../look.js';
import { passable, thingAt } from '../rules.js';

/** down: how steeply it looks, in degrees below level. far: tiles from the eye to the dragon. low: where the dragon stands, 0 middle .. 1 lower edge. */
const EYE = { down: 40, far: 11, low: 0.16 };
/** When it looks up to the sky it comes down behind the dragon, and the horizon lies so far above the middle (1: the upper edge). */
const SKY = { down: 13, horizon: 0.5 };
const MARGIN = { side: 3, back: 3, front: 1.5 }; // tiles from the rim at which the eye stops following
const ROOM = 1.2; // tiles that are always seen beside the dragon, in the smallest window too
export const DRAGON_HALF = 0.85; // tiles from the middle of the dragon to the end of its picture
const FINGER = 48; // CSS px

const between = (value, low, high) => (low > high ? (low + high) / 2 : Math.max(low, Math.min(high, value)));

/** How steeply it looks at the dragon, in radians. up: 0..1, how far it has looked up to the sky. */
export const slantOf = (up = 0) => (EYE.down + (SKY.down - EYE.down) * up) * Math.PI / 180;

/**
 * dragon: { x, z } of the middle of its tile. width, height: of the picture, tile: size of a tile where the dragon stands, all CSS px.
 * sway: [to the side, up], tiles the eye went from its place because the child tilts the phone: it goes on looking at the same spot
 * by the dragon, so that stays where it is and near things pass far ones.
 */
export function eyeOn(island, dragon, { width, height, tile }, up = 0, sway = [0, 0]) {
    const slant = slantOf(up), half = height / 2 / tile / EYE.far; // tangent of half the opening
    const room = Math.max(0, width / 2 / tile - ROOM), x = between(between(dragon.x, MARGIN.side, island.width - MARGIN.side), dragon.x - room, dragon.x + room), z = between(dragon.z, MARGIN.back, island.height - MARGIN.front);
    // the dragon stands a little below the middle: the way ahead is worth more than the way back
    const ahead = z - EYE.low * (1 - up) * half * EYE.far / Math.sin(slant), gaze = slant + (Math.atan(SKY.horizon * half) - slant) * up;
    const high = Math.sin(slant) * EYE.far, back = ahead + Math.cos(slant) * EYE.far;
    const from = (middle, [aside, higher]) => camera({
        eye: [middle + aside, high + higher, back], target: [middle, high - Math.sin(gaze) * EYE.far, back - Math.cos(gaze) * EYE.far],
        fovY: 2 * Math.atan(half), aspect: width / height, near: 0.5, far: 120,
    });
    // The dragon stands below the middle, nearer to the eye than `tile` is measured for: a tile is larger there. Measured where it stands,
    // it keeps its room at the rim of a level too, where the eye would stop following.
    const seen = screenOf(from(x, [0, 0]), [dragon.x, 0, dragon.z], { width, height }), needs = ROOM * seen.unit;
    const off = needs * 2 > width ? seen.x - width / 2 : Math.max(0, seen.x + needs - width) - Math.max(0, needs - seen.x);
    return from(x + off / seen.unit, sway);
}

/** Where a point of the level is in the picture: { x, y, unit: CSS px a tile has there }. */
export function screenOf(view, [x, y, z], { width, height }) {
    const seen = project(view, [x, y, z]);
    return { x: (seen.x + 1) / 2 * width, y: (1 - seen.y) / 2 * height, unit: height / 2 / Math.tan(view.fovY / 2) / seen.depth };
}

/** How much of a step to the side (wish, tiles) the dragon takes, so that all of its picture stays in the window. at: where the middle of its tile is drawn. */
export function asideIn(view, size, at, wish) {
    if (!wish) return 0;
    const seen = screenOf(view, at, size), half = DRAGON_HALF * seen.unit;
    const free = Math.max(0, (wish > 0 ? size.width - seen.x - half : seen.x - half) / seen.unit);
    return Math.sign(wish) * Math.min(Math.abs(wish), free);
}

const STRETCH = 3; // an upright picture is never made taller than this many times its height

/**
 * How tall (in tiles) an upright picture with its foot at `foot` has to be made, so that it shows `tall` tiles high there and
 * keeps its shape. Seen from above everything that stands looks shorter, and the more so the nearer it stands to the lower edge:
 * there the eye looks almost straight down on it. Pictures further back need less.
 */
export function uprightTall(view, foot, tall) {
    const from = [0, 1, 2].map((i) => foot[i] - view.eye[i]), along = (axis) => from[0] * axis[0] + from[1] * axis[1] + from[2] * axis[2];
    const depth = along(view.forward), under = view.up[1] * depth - view.forward[1] * (along(view.up) + tall);
    return under * STRETCH > depth ? tall * depth / under : tall * STRETCH;
}

/** How far a point has to be lifted to be seen as high in the picture as the point `as`: something that keeps its place can seem to stand further back. */
export function liftTo(view, [x, y, z], as) {
    const m = view.matrix, high = project(view, as).y;
    return (m[1] * x + m[5] * y + m[9] * z + m[13] - high * (m[3] * x + m[7] * y + m[11] * z + m[15])) / (high * m[7] - m[5]);
}

/** How far down in the picture the horizon lies, CSS px; above it (less than 0) while the eye looks down. */
export const horizonOf = (view, size) => screenOf(view, [view.eye[0], view.eye[1], view.eye[2] - 1e4], size).y;

const ASIDE = { free: 0.7, tight: 0.25 }; // tiles: onto the free tile beside it; towards water, as far as its feet stay on its own tile

/**
 * How far to the side (in tiles, left is less than 0) the dragon stands on a tile, so that what it stops in front of is not hidden behind it.
 * It goes only where there is room for all of it: its tail would lie on what stands beside it, and a wall would cut it off.
 */
export function asideFrom(island, state, { x, y }) {
    if (!thingAt(island, x, y - 1) || passable(island, state, x, y - 1)) return 0;
    const sides = [-1, 1], water = lookOf(island).closed ? ['river'] : ['river', 'sea'];
    const wet = (side) => !thingAt(island, x + side, y) && water.includes(island.tiles[y]?.[x + side] ?? 'sea');
    const free = sides.find((side) => passable(island, state, x + side, y)), tight = sides.find(wet);
    return free ? free * ASIDE.free : tight ? tight * ASIDE.tight : 0;
}

// The tile whose ground is seen at a point of the picture; null above the horizon.
function groundTile(view, px, py, { width, height }, { heightOf, bend }) {
    const ray = rayThrough(view, px / width * 2 - 1, 1 - py / height * 2);
    if (ray[1] > -1e-3) return null;
    let y = 0, tile = null;
    for (let n = 0; n < 3; n++) { // the ground is not level: look again at the height that was found
        const far = (y - view.eye[1]) / ray[1];
        const [x, z] = bend.from(view.eye[0] + ray[0] * far, view.eye[2] + ray[2] * far);
        tile = { x: Math.floor(x), y: Math.floor(z) };
        y = heightOf(tile.x, tile.y);
    }
    return tile;
}

// The thing whose upright picture is seen at a point, the nearest one first, or null. At least as large as a finger.
function thingUnder(view, px, py, size, things, { heightOf, footOf, bend }) {
    let found = null;
    for (const thing of things) {
        const [x, z] = bend.to(thing.x + 0.5, footOf(thing.x, thing.y)), foot = screenOf(view, [x, heightOf(thing.x, thing.y), z], size);
        const wide = Math.max(FINGER, foot.unit * 0.96) / 2, tall = Math.max(FINGER, foot.unit * 0.9);
        const inside = Math.abs(px - foot.x) <= wide && py <= foot.y + foot.unit * 0.08 && py >= foot.y - tall;
        if (inside && (!found || thing.y > found.y)) found = thing;
    }
    return found;
}

/**
 * What a tap at a point of the picture means: the tile { x, y } of the thing seen there, else the tile of the ground, else null.
 * What the dragon can walk through is no obstacle for a finger either. ground: of groundOf (land.js)
 */
export const tileUnder = (view, px, py, size, island, state, ground) => {
    const closed = island.things.filter((thing) => !passable(island, state, thing.x, thing.y));
    const { x, y } = thingUnder(view, px, py, size, closed, ground) ?? groundTile(view, px, py, size, ground) ?? {};
    return x === undefined ? null : { x, y };
};
