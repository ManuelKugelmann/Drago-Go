// The coarse bodies of things: what stands or moves in a scene takes up room, and that room is one or a few simple solids. Pure.
// Points are [x, y, z] with y up; the unit is the scene's own (the meeting's units, tiles, metres). A solid is data:
//   { kind: 'ball', at, radius }             a sphere round `at`
//   { kind: 'rod', from, to, radius }        everything nearer than `radius` to the line from `from` to `to`: a trunk when it stands, a dragon when it lies
//   { kind: 'box', at, half, turn }          `at` its middle, `half` its half sides [x, y, z], turned by `turn` round the upright axis
//   { kind: 'half', at, normal }             all that lies behind a plane through `at`; `normal` (length 1) points into the free room: a floor, a wall
// A body is a list of solids round its own foot point [0, 0, 0], its snout towards +x; posed() stands it in the scene.

export const ball = (at, radius) => ({ kind: 'ball', at, radius });
export const rod = (from, to, radius) => ({ kind: 'rod', from, to, radius });
/** Stands on its foot point `at`: as tall as `tall`, as thick as twice `radius`. */
export const upright = ([x, y, z], radius, tall) => rod([x, y + radius, z], [x, y + Math.max(radius, tall - radius), z], radius);
/** Lies along x over its foot point `at`: as long as `long` from end to end, as thick and as high as twice `radius`. */
export const lying = ([x, y, z], long, radius) => { const reach = Math.max(0, long / 2 - radius); return rod([x - reach, y + radius, z], [x + reach, y + radius, z], radius); };
/** Stands on its foot point `at` (the middle of its lower side): size [wide, tall, deep]. */
export const box = ([x, y, z], [wide, tall, deep], turn = 0) => ({ kind: 'box', at: [x, y + tall / 2, z], half: [wide / 2, tall / 2, deep / 2], turn });
/** normal points into the free room; it is brought to length 1. */
export const half = (at, normal) => { const long = Math.hypot(...normal); return { kind: 'half', at, normal: normal.map((n) => n / long) }; };

/** A point turned round the upright axis: heading 0 leaves it, a quarter turn brings +x to +z (towards the eye in scene3d). */
export const turned = ([x, y, z], heading) => { const c = Math.cos(heading), s = Math.sin(heading); return [x * c - z * s, y, x * s + z * c]; };

const put = (point, at, heading) => turned(point, heading).map((value, i) => value + at[i]);

/** A body stood in the scene: its foot point at `at`, its snout turned by `heading`. A half space is not moved. */
export function posed(body, at, heading = 0) {
    return body.map((solid) => {
        if (solid.kind === 'ball') return { ...solid, at: put(solid.at, at, heading) };
        if (solid.kind === 'rod') return { ...solid, from: put(solid.from, at, heading), to: put(solid.to, at, heading) };
        if (solid.kind === 'box') return { ...solid, at: put(solid.at, at, heading), turn: solid.turn + heading };
        return solid;
    });
}
