// How something thrown gets from the hand to its place: it flies in a bow, bounces twice, each time lower, rolls on and lies still. Pure.

/** The parts of its way: until when, in seconds, how much of the way over the ground lies behind it then, and how high the bow is, in metres. */
const WAY = [{ until: 0.62, gone: 0.8, bow: 7 }, { until: 0.92, gone: 0.9, bow: 3.2 }, { until: 1.12, gone: 0.95, bow: 1.1 }, { until: 1.75, gone: 1, bow: 0 }];
export const LIES_AFTER = WAY.at(-1).until;
/** It lies a little askew. */
const LEANS = 0.32;

/**
 * from, to: [x, y, z], metres; z of `from` over the ground at `to`, where 0 is; round: how thick it is, metres. t: seconds since it left the hand.
 * -> { x, y, up: metres over the ground, turn: how far it is turned over, forwards, in radians, there }
 */
export function tossedAt(t, from, to, round) {
    const at = Math.min(LIES_AFTER, Math.max(0, t)), i = WAY.findIndex(({ until }) => at <= until), part = WAY[i], before = WAY[i - 1] ?? { until: 0, gone: 0 };
    const share = (at - before.until) / (part.until - before.until), rolls = i === WAY.length - 1;
    const gone = before.gone + (part.gone - before.gone) * (rolls ? 1 - (1 - share) ** 2 : share);
    const up = (i ? 0 : from[2] * (1 - share ** 1.6)) + part.bow * 4 * share * (1 - share);
    // on the ground it rolls as far as it gets, in the air it turns over once
    const left = (Math.hypot(to[0] - from[0], to[1] - from[1]) * (1 - Math.max(gone, WAY[0].gone))) / (round / 2) + Math.PI * 2 * Math.max(0, 1 - gone / WAY[0].gone);
    return { x: from[0] + (to[0] - from[0]) * gone, y: from[1] + (to[1] - from[1]) * gone, up, turn: LEANS - left, there: t >= LIES_AFTER };
}
