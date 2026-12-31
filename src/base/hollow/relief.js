// What is seen through the openings of the main cavern and what shuts them, as pieces of its painting (kit/net.js) in the room it was worked out in. Pure.
import { farAt, knotAt, knotsRound, placeOf } from '../../kit/net.js';
import { LEDGE, LEDGES } from '../../data/heaps.js';
import { WALKED_TO } from '../../scene3d/maths.js';
import { GROUND, NEAR } from './heap.js';
import { WALKED } from './window.js';

/** Where what lies behind an opening may reach to the left and right: so far past its box (a share of its width), but not into the opening next door. -> [left, right], shares of the picture */
function roomOf(world, id, past, boxOf = (one) => world.doors[one].box) {
    const [left, top, right, bottom] = boxOf(id), over = past * (right - left), room = [left - over, right + over];
    for (const other of Object.keys(world.doors)) {
        const box = boxOf(other);
        if (other === id || box[1] > bottom || box[3] < top) continue;
        if (box[0] + box[2] > left + right) room[1] = Math.min(room[1], Math.max((right + box[0]) / 2, right - over)); else room[0] = Math.max(room[0], Math.min((left + box[2]) / 2, left + over));
    }
    return room;
}

const BEYOND = 2600, ROOM = 0.2; // units from the eye: farther than any rock, so that a cavern is seen through openings only; and so much larger to every side than its opening
const LAGS = 1 - 1 / WALKED_TO, SPARE = 4, UNDER = 10; // of the way the eye walks: so far a cavern behind an opening lags at most; units more than that; units it goes on under the foot of its opening
const OPENS = { 'cave-forest': [0.07, 0.253], nook: [0.2888, 0.3808] }; // the rock between these two was painted after their boxes were measured: from where to where they are open
/** The box of an opening as it is open now, shares of the picture */
export const openOf = (world) => (id) => { const [left, top, right, bottom] = world.doors[id].box, [from, to] = OPENS[id] ?? [left, right]; return [from, top, to, bottom]; };
/** The piece of a cavern's world that is seen through its opening, a place far away from here. aspect: of its picture. -> { corners, uv, to } for stage.panel: the lower edge of the picture lies a little below that of the opening. Past the opening
 * it reaches as far as it can lag behind while the eye walks along the wall; where the next opening is too near for that it lags less (to), so what is seen through an opening is always its own cavern */
export function vistaBehind(world, id, aspect) {
    const { box: [left, top, right, bottom] } = world.doors[id], [wide, high] = world.unit, open = openOf(world), [first, , last] = open(id), [from, to] = roomOf(world, id, Math.max(ROOM, (LAGS * WALKED[0] + SPARE) / wide / (last - first)), open), across = (right - left) * (1 + 2 * ROOM), down = (bottom - top) * (1 + 1.4 * ROOM);
    const x = (left + right) / 2, foot = bottom + (bottom - top) * 0.2 * ROOM, corner = (u, v) => placeOf(world, u, v, BEYOND);
    const shape = (across * wide) / (down * high), part = Math.min(1, shape / aspect), tall = Math.min(1, aspect / shape), more = UNDER / high, at = (u) => 0.5 + ((u - x) / across) * part; // of the picture, so that it is not drawn out
    const lags = Math.min(LAGS, Math.max(0, (Math.min(first - from, to - last) * wide) / WALKED[0]));
    return { corners: [corner(from, foot + more), corner(to, foot + more), corner(from, foot - down), corner(to, foot - down)], uv: [at(from), 1 - tall, at(to), 1 + (more / down) * tall], to: 1 / (1 - lags) };
}

/** A piece of that picture once more, right before it, as the light of the sun in it: laid over it and under all the rock. piece: { left, top, width, height } in shares of the picture (parallax/valleySun.js);
 * much: 0 .. 1, how much of it is seen. -> a mesh for stage.mesh, soft */
export function pieceBehind(world, id, aspect, piece, much) {
    const { corners: [foot, , , top], uv: [u0, v0, u1, v1] } = vistaBehind(world, id, aspect), sides = [Math.max(u0, piece.left), Math.min(u1, piece.left + piece.width)], ends = [Math.max(v0, piece.top), Math.min(v1, piece.top + piece.height)];
    const spots = [[0, 1], [1, 1], [0, 0], [1, 0]].map(([i, j]) => [sides[i], ends[j]]), order = [0, 1, 2, 2, 1, 3], nearer = (BEYOND - 1) / BEYOND;
    const at = ([u, v]) => [foot[0] + ((u - u0) / (u1 - u0)) * (top[0] - foot[0]), top[1] + ((v - v0) / (v1 - v0)) * (foot[1] - top[1])];
    return {
        positions: order.flatMap((i) => { const [x, y] = at(spots[i]), z = foot[2]; return [x * nearer, y * nearer, world.away - (world.away - z) * nearer]; }),
        uvs: order.flatMap((i) => [(spots[i][0] - piece.left) / piece.width, (spots[i][1] - piece.top) / piece.height]),
        colors: order.flatMap(() => [much, much, much, much]),
    };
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

const WIDER = 1.24, HIGHER = 1.3; // the heap that shuts an opening: larger than it, from the feet of its near stones to the top of the arch
/** Where the picture of the heap lies in the painting: { from, to, top, down, part(u): which share of the picture is there, within: from where to where the opening is, shares of the picture }; it is cut to the opening, never squeezed. aspect: of the picture */
export function heapBox(world, id, aspect) {
    const [wide, high] = world.unit, { box: [left, top, right, bottom] } = world.doors[id], [from, to] = roomOf(world, id, (WIDER - 1) / 2), across = (right - left) * WIDER, x = (left + right) / 2, { out = LEDGE, from: first = left, to: last = right } = LEDGES[id] ?? {};
    const down = Math.max((bottom - top + Math.max(0, out)) * HIGHER, (across * wide) / aspect / high), foot = bottom + out + down * (1 - GROUND), whole = (down * high * aspect) / wide; // whole: as wide as all of the picture is at this height
    const part = (share) => 0.5 + (share - x) / whole;
    return { from, to, top: foot - down, foot, down, part, within: [part(first), part(last)] };
}
/** The far stones: just behind all the rock round about, so they are seen through the opening only. relief: a net of kit/net.js; id: of the door -> { corners, uv } for stage.panel */
export function heapInside(world, relief, id, aspect) {
    const { from, to, top, foot, part } = heapBox(world, id, aspect), deep = deepest(relief, [from, to], [top, foot]), corner = (u, v) => placeOf(world, u, v, deep + 8);
    return { corners: [corner(from, foot), corner(to, foot), corner(from, top), corner(to, top)], uv: [part(from), 0, part(to), 1] };
}
const ACROSS = 24, DOWN = 8, MELTS = 26, COMES_OUT = 0.25, ENDS = 0.08; // cells of the near stones; over so many units they vanish in rock that stands before them; over so much of its height what lies there comes out of the dark (a log), and over so much of its width it goes away where the picture is cut
const BELOW = 0.012; // where the feet are still over the opening the ledge begins a little below them, a share of the painting's height
const CELL = [[0, 0], [0, 1], [1, 0], [1, 0], [0, 1], [1, 1]];
/**
 * Stones before the rock, or their shadow: upright on the ledge, as far away as the ground is at their feet; where the rock comes nearer than that they sink into it.
 * lies: { from, to, top, foot: the part of the painting their picture covers, stand: where their feet are, shares; part(u): which share of the picture is there; cut: whether the picture goes on beyond that part }.
 * before: so many units nearer; thin: how much sooner it vanishes. -> a mesh for stage.mesh
 */
function upright(world, relief, { from, to, top, foot, stand, part, cut = false }, before, thin) {
    const positions = [], uvs = [], colors = [];
    const spot = (i, j) => {
        const u = from + ((to - from) * i) / ACROSS, v = top + ((foot - top) * j) / DOWN, ground = Math.min(farAt(relief, u, stand), farAt(relief, u, stand + BELOW)), rock = farAt(relief, u, v), sunk = 1 - (thin * (ground - rock)) / MELTS;
        const much = Math.min(1, Math.max(0, sunk), ...(cut ? [j / DOWN / COMES_OUT, Math.min(i, ACROSS - i) / ACROSS / ENDS] : []));
        return { place: placeOf(world, u, v, Math.min(ground, rock + MELTS) - before), uv: [part(u), j / DOWN], much };
    };
    for (let j = 0; j < DOWN; j++) for (let i = 0; i < ACROSS; i++) for (const [right, lower] of CELL) {
        const { place, uv, much } = spot(i + right, j + lower);
        positions.push(...place);
        uvs.push(...uv);
        colors.push(much, much, much, much);
    }
    return { positions, uvs, colors };
}
/** The near stones of the heap that shuts an opening, for its picture from NEAR on. */
export function heapBefore(world, relief, id, aspect, before, thin) {
    const { from, to, top, down, part } = heapBox(world, id, aspect);
    return upright(world, relief, { from, to, top: top + down * NEAR, foot: top + down, stand: top + down * GROUND, part, cut: true }, before, thin);
}
/** Stones that lie alone at the foot of an arch. middle, wide: shares of the painting's width; high, stand: of groupPictures(). */
export function stonesAt(world, relief, id, [middle, wide], { high, stand }, before, thin) {
    const [across, down] = world.unit, tall = (wide * across * high) / down, ground = world.doors[id].box[3] + (LEDGES[id]?.out ?? LEDGE), from = middle - wide / 2, top = ground - tall * stand;
    return upright(world, relief, { from, to: from + wide, top, foot: top + tall, stand: ground, part: (u) => (u - from) / wide }, before, thin);
}
