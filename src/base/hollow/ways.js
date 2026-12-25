// How a dragon gets from one opening of the main cavern to another: on foot over the painted ledges and stairs, or through the air. Pure.
// Its place is found in the painting and brought before all the rock it is seen on, as much smaller as it comes nearer: seen from where the eye rests that is the same.
import { JOINTS, PATHS } from '../../data/hollowPaths.js';
import { placeOf } from '../../kit/net.js';

const BEFORE = 5; // units before the rock
const WALKS = 88, FLIES = 330, HOPS = 0.42, STARTS = 0.9; // units a second; seconds a hop takes; seconds a flight takes besides
const STEEP = 22; // units: a higher step is hopped
const ARC = { least: 0.012, more: 0.25 }; // of a hop: shares of the picture, and of its height
const FLIGHT = { lift: 0.035, more: 0.16, nearer: 210, round: [0.24, 0.13] }; // over the straight way, shares of the picture and of the way; units nearer to the child; how wide and high a round through the air is

const mix = (a, b, t) => a + (b - a) * t, smooth = (t) => t * t * (3 - 2 * t);

/** Where a place [x, y, z] is seen in the painting: [u, v, how far away] */
export const seenIn = ({ unit: [wide, high], away }, [x, y, z]) => [0.5 + (x * away) / (away - z) / wide, 0.5 - (y * away) / (away - z) / high, away - z];

/** The painted way on foot. -> the spots between the two openings, or null: only through the air. No more than `most` openings are passed. */
export function pathBetween(from, to, most = 2) {
    const reached = [{ end: from, by: [], passed: [from] }];
    for (const one of reached) {
        for (const { between, by } of PATHS) {
            const side = between.indexOf(one.end);
            if (side < 0) continue;
            const next = between[1 - side], spots = [...one.by, ...(side ? [...by].reverse() : by)];
            if (next === to) return spots;
            if (one.passed.includes(next) || one.passed.length > most) continue;
            reached.push({ end: next, by: JOINTS[next] ? [...spots, JOINTS[next]] : spots, passed: [...one.passed, next] });
        }
    }
    return null;
}

/** How far away the rock is at the nearest where somebody so wide and high (shares of the picture) stands at a spot of it. relief: { columns, rows, far } */
function rockAt({ columns, rows, far }, u, v, wide, high) {
    const cells = (from, to, count) => [Math.max(0, Math.floor(from * count)), Math.min(count, Math.ceil(to * count))], [c0, c1] = cells(u - wide / 2, u + wide / 2, columns), [r0, r1] = cells(v - high, v, rows);
    let near = Infinity;
    for (let row = r0; row <= r1; row++) for (let column = c0; column <= c1; column++) near = Math.min(near, far[row * (columns + 1) + column]);
    return near;
}

/** So far away is a spot meant, its size there `tall` units: before the rock, and as large as it was. -> { at, tall } */
function clear(world, relief, u, v, far, tall) {
    const high = (tall * world.away) / far / world.unit[1], near = Math.min(far, rockAt(relief, u, v, high * 0.8, high) - BEFORE);
    return { at: placeOf(world, u, v, near), tall: (tall * near) / far };
}

/**
 * from, to: { at, tall } where it stands and how high it is there; by: the spots between (pathBetween), null: it flies; round: it flies a round and comes back to where it was.
 * -> { how: 'walk' | 'fly', seconds, place(second) -> { at, tall, left: it goes to the left, gone: units it has walked, grounded } }
 */
export function wayOf(world, relief, { from, to, by, round = false }) {
    const [u0, v0, f0] = seenIn(world, from.at), [u1, v1, f1] = seenIn(world, to.at), [wide, high] = world.unit;
    if (!by) {
        const across = Math.hypot((u1 - u0) * wide, (v1 - v0) * high), seconds = round ? 5.2 : STARTS + across / FLIES, side = u0 > 0.5 ? -1 : 1, lift = FLIGHT.lift + (FLIGHT.more * across) / high;
        const spot = (t) => {
            const s = smooth(t), up = Math.sin(Math.PI * s);
            if (round) return [u0 + (side * FLIGHT.round[0] * (1 - Math.cos(2 * Math.PI * s))) / 2, v0 - FLIGHT.round[1] * (0.6 * up + 0.4 * Math.sin(2 * Math.PI * s)), up]; // out in a high bow, back in a lower one
            return [mix(u0, u1, s), mix(v0, v1, s) - lift * up, up];
        };
        return {
            how: 'fly',
            seconds,
            place(second) {
                const t = Math.min(1, Math.max(0, second / seconds)), [u, v, up] = spot(t), [later] = spot(Math.min(1, t + 0.02)), [before] = spot(Math.max(0, t - 0.02));
                return { ...clear(world, relief, u, v, mix(f0, f1, smooth(t)) - FLIGHT.nearer * up, mix(from.tall, to.tall, t)), left: later < before, gone: 0, grounded: false };
            },
        };
    }
    const spots = [[u0, v0], ...by, [u1, v1]], legs = [];
    let seconds = 0, gone = 0;
    for (let i = 1; i < spots.length; i++) {
        const [a, b] = [spots[i - 1], spots[i]], up = (a[1] - b[1]) * high, long = Math.hypot((b[0] - a[0]) * wide, up), hops = Math.abs(up) > STEEP && Math.abs(up) > 0.3 * long, takes = hops ? HOPS + long / 420 : long / WALKS;
        legs.push({ a, b, begins: seconds, takes, hops, gone, long: hops ? 0 : long });
        seconds += takes;
        gone += hops ? 0 : long;
    }
    const farAt = (u, v) => rockAt(relief, u, v, 0, 0);
    return {
        how: 'walk',
        seconds,
        place(second) {
            const now = Math.min(seconds, Math.max(0, second)), index = Math.max(0, legs.findLastIndex((leg) => leg.begins <= now)), { a, b, begins, takes, hops, gone: before, long } = legs[index], t = takes ? Math.min(1, (now - begins) / takes) : 1;
            const arc = hops ? Math.sin(Math.PI * t) * (ARC.least + ARC.more * Math.abs(b[1] - a[1])) : 0, u = mix(a[0], b[0], t), v = mix(a[1], b[1], t), whole = now / seconds;
            const far = mix(index ? farAt(...a) : f0, index < legs.length - 1 ? farAt(...b) : f1, t);
            return { ...clear(world, relief, u, v - arc, far, mix(from.tall, to.tall, whole)), left: b[0] < a[0], gone: before + long * t, grounded: !hops };
        },
    };
}
