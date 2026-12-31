// Where a small thing of the background is, by the clock. Pure: seconds in, numbers out, so that any renderer can show it – the
// flat pictures of the games (hang.js) or a sheet in a scene in depth. Data in data/ambient.js.

/** ms from one picture to the next: held drawings as in an anime, and few of them, as every one wakes the page. By fidelity(). */
export const BEAT_MS = { full: 150, light: 240 };

/** Pictures in which it was drawn (kinds.js). */
export const CELLS = { lamp: 1, shine: 1, star: 1, firefly: 1, dust: 1, glint: 1, flake: 1, spark: 1, drop: 2, leaf: 6, petal: 6, bird: 4 };

/** 0..1, always the same for the same two numbers. */
const chance = (one, two) => { const x = Math.sin(one * 127.1 + two * 311.7) * 43758.5453; return x - Math.floor(x); };
const soft = (x) => x * x * (3 - 2 * x);
const arc = (share) => Math.sin(Math.PI * share);
/** Comes in and goes out in a tenth of its time. */
const whole = (share) => Math.min(1, share * 10, (1 - share) * 10);

const FALLS = 0.3; // of its time a drop falls, then its ring opens

// share: how much of its time is over, 0..1; time: seconds; own: 0..1, another one each time; way: of the line of AMBIENT. -> what changes
const MOVES = {
    star: (share) => ({ show: 0.75 * arc(share), size: 0.55 + 0.45 * arc(share) }),
    glint: (share) => ({ show: 0.5 * arc(share), size: 0.6 + 0.4 * share }),
    firefly: (share, time, own) => ({ off: [0.02 * Math.sin(time * 1.1 + own * 6), 0.014 * Math.sin(time * 1.7)], show: arc(share) * (0.82 + 0.18 * Math.sin(time * 2.1)) }),
    dust: (share) => ({ show: 0.55 * arc(share) }),
    flake: (share, time, own) => ({ off: [0.012 * Math.sin(time * 1.3 + own * 6), 0], show: 0.9 * whole(share) }),
    // one spark: soon bright, smaller and smaller, gone before it is at its end
    spark: (share, time, own) => ({ off: [0.012 * Math.sin(time * 1.9 + own * 6), 0], size: 1 - 0.55 * share, show: Math.min(1, share * 6) * (1 - share) }),
    // falls faster and faster to the end of its way; there a ring opens on the water
    drop(share, time, own, way) {
        const fallen = Math.min(1, share / FALLS) ** 2, ring = (share - FALLS) / (1 - FALLS), off = way.map((far) => far * (fallen - share));
        return ring < 0 ? { off, size: 0.6, cell: 0, show: Math.min(0.85, share * 6) } : { off, size: 0.3 + 0.7 * Math.sqrt(ring), cell: 1, show: 0.7 * (1 - ring) };
    },
    leaf: (share, time, own) => ({ off: [0.035 * Math.sin(time * 1.5 + own * 6), 0], turn: 0.5 * Math.cos(time * 1.5 + own * 6), cell: Math.floor(time * 3.4), show: 0.9 * whole(share) }),
    petal: (share, time, own) => MOVES.leaf(share, time, own),
    // four beats of the wings, then it glides for as long
    bird: (share, time) => ({ off: [0, 0.006 * Math.sin(time * 1.2)], cell: Math.floor(time * 6.6) % 16 < 8 ? Math.floor(time * 6.6) : 1, show: 0.8 * whole(share) }),
};

/** A lantern is always there; its light swells and sinks a little, slowly, each in its own time. */
function lamp({ at: [place], seed = 0 }, time) {
    const slow = time * 0.6 + place[0] * 17 + place[1] * 11, from = Math.floor(slow), one = chance(from, seed), next = chance(from + 1, seed);
    const light = one + (next - one) * soft(slow - from);
    return { at: place, turn: 0, cell: 0, show: 0.44 + 0.08 * light, size: 0.98 + 0.04 * light };
}

const lateOf = ({ every, seed = 0, at }, time) => time + every * chance(seed, at.length);
/** How many times a line has come by now: another number each time it comes anew. */
export const roundOf = (one, time) => Math.floor(lateOf(one, time) / one.every);

/** one: a line of AMBIENT; time: seconds. -> { at: [x, y] in shares of the painting, size: times its own, turn: radians, cell, show: 0..1 }, or null: not to be seen now */
export function momentOf(one, time) {
    if (one.kind === 'lamp') return lamp(one, time);
    if (one.kind === 'shine') return { at: one.at[0], turn: 0, cell: 0, show: one.much, size: 1 };
    const { kind, at, way = [0, 0], every, takes, seed = 0 } = one;
    const late = lateOf(one, time), round = Math.floor(late / every), share = (late - round * every) / takes;
    if (share >= 1) return null;
    const [x, y] = at[Math.floor(chance(round, seed + 1) * at.length)];
    const { off = [0, 0], size = 1, turn = 0, cell = 0, show } = MOVES[kind](share, time, chance(round, seed + 2), way);
    return { at: [x + way[0] * share + off[0], y + way[1] * share + off[1]], size, turn, cell: cell % CELLS[kind], show };
}

/** The same where nothing moves: a lamp and the light round it are there all the same, all else is not. */
export const whereStill = (one) => (one.kind === 'lamp' || one.kind === 'shine' ? momentOf(one, 0) : null);

/** The places of a line of AMBIENT that are to be seen there: a tall window cuts off the sides of a painting, a wide one its top and foot. A thing on its way counts from halfway. */
export function placesIn({ kind, at, way = [0, 0], size }, [wide, tall], { scale, left, top }, width, height) {
    const reach = kind === 'lamp' || kind === 'shine' ? size * wide * scale * 0.35 : 0; // its light is seen when the lantern is not
    return at.filter(([x, y]) => {
        const px = left + (x + way[0] / 2) * wide * scale, py = top + (y + way[1] / 2) * tall * scale;
        return px > -reach && px < width + reach && py > -reach && py < height + reach;
    });
}

/** The line with those of its places that lie between left and right, shares of the width; null: none does. */
export function inSight(one, [left, right]) {
    const at = one.at.filter(([x]) => x > left && x < right);
    return at.length ? { ...one, at } : null;
}
/** Whether it may begin now: it is not there yet, or has only just come up. In the middle of its time it would pop up. */
export function comesSoftly(one, time) {
    const moment = momentOf(one, time);
    return !moment || moment.show < 0.12;
}

/** What of a painting is to be seen where it fills a window of width x height ("cover"): its scale and where its left upper corner lies.
 *  low: which band of it a wide window shows, 0 its top, 0.5 its middle, 1 its foot; side: which one a high window shows, 0 its left end, 1 its right one. */
export function coverOf([wide, tall], width, height, low = 0.5, side = 0.5) {
    const scale = Math.max(width / wide, height / tall);
    return { scale, left: (width - wide * scale) * side, top: (height - tall * scale) * low };
}
