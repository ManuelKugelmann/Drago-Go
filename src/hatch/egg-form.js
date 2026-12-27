// The egg as a body, and how its shell breaks: as real ones do, from the hole the egg tooth has made, along crooked cracks, into pieces of every size. Pure.
// Lengths are shares of the egg's height; it stands on 0, y goes up, z to who looks at it. A direction is that from the egg's middle, as if it were a ball.
import { seeded } from '../dragons/random.js';

const HALF = 0.385, FULLER = 0.14; // half its width; so much wider it is below than above
const RINGS = 44, SIDES = 72; // of its net
/** The hole of the egg tooth: before the snout of who sits in it. */
const PIP = [-0.3, 0.5, 0.81];
const SMALL = { many: 5, from: 0.15, to: 0.25 }, LARGE = { many: 21, off: 0.34, crooked: 0.2 }; // pieces round the hole and all others: radians from it, how far each strays
const OPENS = { over: 0.16, uneven: 0.2, round: 0.62 }; // what falls: all that lies so high (as the height of its direction), more or less, and what is so near the hole
const WAVES = [[3, 0.1], [7, 0.05], [16, 0.024]]; // the cracks are crooked: waves round the egg, how far
const REACH = 0.2; // so near its edge a triangle is kept for both neighbours: the shader cuts it (egg-body.js)

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a) => { const long = Math.hypot(...a) || 1; return a.map((value) => value / long); };
export const angle = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot(a, b))));

/** Where a direction meets the shell, and which way the shell looks there. */
export function shellAt([x, y, z]) {
    const flat = Math.hypot(x, z) || 1e-6, wide = HALF * flat * (1 - FULLER * y), slope = HALF * (y - FULLER * (2 * y * y - 1)), out = 0.5 * flat, long = Math.hypot(slope, out);
    return { at: [(x / flat) * wide, (1 + y) / 2, (z / flat) * wide], looks: [(x / flat) * (out / long), slope / long, (z / flat) * (out / long)] };
}

/** The direction as the cracks see it: bent, so that no crack is straight. phases: nine numbers */
export function bend(direction, phases) {
    const [x, y, z] = direction, by = [0, 0, 0];
    WAVES.forEach(([times, far], n) => {
        const [a, b, c] = phases.slice(n * 3, n * 3 + 3);
        by[0] += far * Math.sin(times * (y + 0.6 * z) + a);
        by[1] += far * Math.sin(times * (z + 0.6 * x) + b);
        by[2] += far * Math.sin(times * (x + 0.6 * y) + c);
    });
    return unit([x + by[0], y + by[1], z + by[2]]);
}

/** seed: the egg's own, so that no two break alike. -> { pip, phases, pieces: [{ middle: a direction, loose: it falls, order: 0.. of those that fall, way: numbers for its fall }] }, those that fall first */
export function breakage(seed) {
    const random = seeded((seed ^ 0x5e77) >>> 0), stray = (by) => (random() - 0.5) * 2 * by, phases = Array.from({ length: 9 }, () => random() * Math.PI * 2);
    const pip = unit(PIP.map((value) => value + stray(0.08))), aside = unit([pip[2], 0, -pip[0]]), up = [pip[1] * aside[2], pip[2] * aside[0] - pip[0] * aside[2], -pip[1] * aside[0]];
    const middles = [pip];
    for (let i = 0; i < SMALL.many; i++) {
        const turn = ((i + stray(0.3)) / SMALL.many) * Math.PI * 2, far = SMALL.from + random() * (SMALL.to - SMALL.from);
        middles.push(unit(pip.map((value, k) => value + Math.tan(far) * (Math.cos(turn) * aside[k] + Math.sin(turn) * up[k]))));
    }
    for (let i = 0; i < LARGE.many; i++) {
        const y = 1 - (2 * (i + 0.5)) / LARGE.many, flat = Math.sqrt(1 - y * y), turn = i * 2.39996 + phases[0], one = unit([flat * Math.cos(turn) + stray(LARGE.crooked), y + stray(LARGE.crooked), flat * Math.sin(turn) + stray(LARGE.crooked)]);
        if (angle(one, pip) > LARGE.off) middles.push(one);
    }
    const falls = middles.map((middle) => middle[1] > OPENS.over + stray(OPENS.uneven) || angle(middle, pip) < OPENS.round);
    const loose = middles.filter((_, i) => falls[i]).map((middle) => ({ middle, late: angle(middle, pip) * (0.8 + 0.4 * random()) })).sort((a, b) => a.late - b.late).map(({ middle }) => middle);
    return { pip, phases, pieces: [...loose, ...middles.filter((_, i) => !falls[i])].map((middle, i) => ({ middle, loose: i < loose.length, order: i, way: Array.from({ length: 5 }, random) })) };
}

/** Which piece a (bent) direction belongs to, and how far it is from there to the next one. */
export function pieceOf(bent, pieces) {
    let best = 0, next = 1, most = -2, more = -2;
    pieces.forEach(({ middle }, i) => { const near = dot(bent, middle); if (near > most) { [next, more] = [best, most]; [best, most] = [i, near]; } else if (near > more) [next, more] = [i, near]; });
    return { piece: best, next, edge: (most - more) / Math.hypot(...pieces[best].middle.map((value, k) => value - pieces[next].middle[k])) };
}

/** The net of the whole shell: every triangle once for each loose piece it may belong to, and once (-1) for all that stay. -> { at, looks, bent: Float32Array of threes, piece: Float32Array } */
export function shellNet({ phases, pieces }) {
    const points = [];
    for (let ring = 0; ring <= RINGS; ring++) for (let side = 0; side <= SIDES; side++) {
        const polar = (ring / RINGS) * Math.PI, turn = ((side % SIDES) / SIDES) * Math.PI * 2 + (ring % 2) * (Math.PI / SIDES), direction = [Math.sin(polar) * Math.cos(turn), Math.cos(polar), Math.sin(polar) * Math.sin(turn)];
        const bent = bend(direction, phases), near = pieces.map(({ middle, loose }, i) => ({ of: loose ? i : -1, near: dot(bent, middle) })), most = Math.max(...near.map((one) => one.near));
        points.push({ ...shellAt(direction), bent, of: new Set(near.filter((one) => one.near > most - REACH).map((one) => one.of)) });
    }
    const net = { at: [], looks: [], bent: [], piece: [] };
    const triangle = (...corners) => {
        for (const piece of new Set(corners.flatMap((one) => [...one.of]))) for (const { at, looks, bent } of corners) { net.at.push(...at); net.looks.push(...looks); net.bent.push(...bent); net.piece.push(piece); }
    };
    for (let ring = 0; ring < RINGS; ring++) for (let side = 0; side < SIDES; side++) {
        const [a, b] = [0, 1].map((more) => points[ring * (SIDES + 1) + side + more]), [c, d] = [0, 1].map((more) => points[(ring + 1) * (SIDES + 1) + side + more]);
        if (ring) triangle(a, b, c);
        if (ring < RINGS - 1) triangle(b, d, c);
    }
    return Object.fromEntries(Object.entries(net).map(([name, values]) => [name, new Float32Array(values)]));
}

const HEAVY = 7.5, LIES = 0.035; // how fast it falls, egg heights a second and second; so high over the ground its middle comes to rest
/** Where a loose piece is, so many seconds after it came off: it tips outward, falls, and lies. -> { off: [x, y, z], turn: a quaternion } */
export function fallen({ middle, way }, seconds) {
    const { at } = shellAt(middle), [out, , ahead] = unit([middle[0] + (way[0] - 0.5) * 0.5, 0, middle[2] + 0.25 + (way[1] - 0.5) * 0.4]), hop = 0.25 + way[2] * 0.45, rest = LIES * (0.6 + way[3]);
    const lands = (hop + Math.sqrt(hop * hop + 2 * HEAVY * Math.max(0, at[1] - rest))) / HEAVY, t = Math.max(0, Math.min(seconds, lands)), far = (0.16 + 0.24 * way[4]) * t;
    const turned = (t / lands) * (1.1 + way[3] * 1.6) + (way[1] - 0.5) * 0.3 * (t / lands), half = Math.sin(turned / 2);
    return { off: [out * far, hop * t - (HEAVY * t * t) / 2, ahead * far], turn: [ahead * half, 0, -out * half, Math.cos(turned / 2)] };
}
