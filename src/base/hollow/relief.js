// What is seen through the openings of the main cavern and what shuts them, as pieces of its painting (kit/net.js) in the room it was worked out in. Pure.
import { knotAt, knotsRound, placeOf } from '../../kit/net.js';

/** Where what lies behind an opening may reach to the left and right: so far past its box (a share of its width), but not into the opening next door. -> [left, right], shares of the picture */
function roomOf(world, id, past) {
    const { box: [left, top, right, bottom] } = world.doors[id], over = past * (right - left), room = [left - over, right + over];
    for (const [other, { box }] of Object.entries(world.doors)) {
        if (other === id || box[1] > bottom || box[3] < top) continue;
        if (box[0] + box[2] > left + right) room[1] = Math.min(room[1], Math.max((right + box[0]) / 2, right - over)); else room[0] = Math.max(room[0], Math.min((left + box[2]) / 2, left + over));
    }
    return room;
}

const BEYOND = 2600, ROOM = 0.2; // units from the eye: farther than any rock, so that a cavern is seen through openings only; and so much larger to every side than its opening
/** The piece of a cavern's world that is seen through its opening, a place far away from here. aspect: of its picture. -> { corners, uv } for stage.panel: the lower edge of the picture lies a little below that of the opening */
export function vistaBehind(world, id, aspect) {
    const { box: [left, top, right, bottom] } = world.doors[id], [from, to] = roomOf(world, id, ROOM), [wide, high] = world.unit, across = (right - left) * (1 + 2 * ROOM), down = (bottom - top) * (1 + 1.4 * ROOM);
    const x = (left + right) / 2, foot = bottom + (bottom - top) * 0.2 * ROOM, corner = (u, v) => placeOf(world, u, v, BEYOND);
    const shape = (across * wide) / (down * high), part = Math.min(1, shape / aspect), tall = Math.min(1, aspect / shape), at = (u) => 0.5 + ((u - x) / across) * part; // of the picture, so that it is not drawn out
    return { corners: [corner(from, foot), corner(to, foot), corner(from, foot - down), corner(to, foot - down)], uv: [at(from), 1 - tall, at(to), 1] };
}

/** How far away the farthest rock is round about a piece of the painting. */
function deepest(relief, across, down) {
    const [c0, c1, r0, r1] = knotsRound(relief, across, down);
    let deep = 0;
    for (let row = r0; row <= r1; row++) for (let column = c0; column <= c1; column++) deep = Math.max(deep, knotAt(relief, column, row));
    return deep;
}

/** The light that hangs in a cavern: laid over what is seen through its opening and under all the rock, so that the painted arch covers it as it covers the rest.
 * size: units at the opening; much: 0 .. 1, how bright. -> a mesh for stage.mesh, soft and a glow */
export function lampInside(world, id, size, much) {
    const { box: [left, top, right, bottom], at: [x, , z] } = world.doors[id], near = 1 - z / world.away, seen = size / 2 / near;
    const u = ((left + right) / 2 + 0.5 + x / near / world.unit[0]) / 2, v = (top + bottom) / 2; // where most is seen of the cavern: between the middle of the hole, that runs out in shadow to one side, and that of its foot
    const spots = [[-1, 1], [1, 1], [-1, -1], [1, -1]], order = [0, 1, 2, 2, 1, 3];
    return {
        positions: order.flatMap((i) => placeOf(world, u + (spots[i][0] * seen) / world.unit[0], v + (spots[i][1] * seen) / world.unit[1], BEYOND - 1)),
        uvs: order.flatMap((i) => spots[i].map((way) => (way + 1) / 2)),
        colors: order.flatMap(() => [much, much, much, much]),
    };
}

const OVER = 0.06; // of its size: the shade goes on a little behind the edges of the opening
/** The sheet of shade in an opening: before what shuts it and before what is seen through it, behind all the rock round about. -> { at, width, height } for stage.sheet */
export function shadeInside(world, relief, id) {
    const { box: [left, top, right, bottom] } = world.doors[id], [wide, high] = [right - left, bottom - top], sides = [left - wide * OVER, right + wide * OVER], ends = [top - high * OVER, bottom + high * OVER];
    const far = deepest(relief, sides, ends) + 4, [x0, y0, z] = placeOf(world, sides[0], ends[1], far), [x1, y1] = placeOf(world, sides[1], ends[0], far);
    return { at: [(x0 + x1) / 2, y0, z], width: x1 - x0, height: y1 - y0 };
}

const WIDER = 1.24, HIGHER = 1.16, SUNK = 0.04, CLEARED = 0.75; // the heap that shuts an opening: larger than it, its foot a little below its lower edge; and how far it sinks when nearly all is cleared away
/**
 * What shuts an opening: it lies just behind all the rock round about, so it is seen through the opening only, and what has been cleared away sinks below its edge.
 * relief: a net of kit/net.js; id: of the door; left: 0 .. 1, how much still lies there; aspect: of the picture, which is cut to the opening, never squeezed.
 * -> { corners, uv } for stage.panel
 */
export function heapInside(world, relief, id, left, aspect) {
    const [wide, high] = world.unit, { box: [left0, top, right0, bottom] } = world.doors[id], [from, to] = roomOf(world, id, (WIDER - 1) / 2), across = (right0 - left0) * WIDER, x = (left0 + right0) / 2;
    const down = Math.max((bottom - top) * HIGHER, (across * wide) / aspect / high), whole = (down * high * aspect) / wide; // whole: as wide as all of the picture is at this height
    const foot = bottom + down * (SUNK + CLEARED * (1 - left)), deep = deepest(relief, [from, to], [foot - down, foot]);
    const corner = (u, v) => placeOf(world, u, v, deep + 8), part = (u) => 0.5 + (u - x) / whole;
    return { corners: [corner(from, foot), corner(to, foot), corner(from, foot - down), corner(to, foot - down)], uv: [part(from), 0, part(to), 1] };
}
