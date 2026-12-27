// How a dragon eats, as numbers over time: what it gets flies to it, it takes a few bites, chews each of them and swallows. Pure.
const FLIES = 0.45, BITES = [0.74, 1.2, 1.66]; // seconds: how long it is on its way; when it snaps, the last time it takes all that is left
const OPENS = 0.24, SHUTS = 0.08, WIDE = 0.85, LAST = 1; // its mouth, before and at a bite; for the last one wider
const ROUND = 0.26, CHEWED = 0.3, FROM = 0.07, TWICE = 2; // chewing: seconds from bite to bite of its jaw, how far its mouth opens, when it begins; the last piece is chewed so often
const GULP = 2.24, GULPS = 0.16, LOW = 0.5, RISES = 0.3; // when and for how long it swallows; how low its head stays between two bites; how long it takes to get up again
const FALLS = 0.72; // seconds a crumb is seen
/** So long it takes. */
export const EAT_SECONDS = 2.4;

const smooth = (t) => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k); };
const hill = (t) => (t <= 0 || t >= 1 ? 0 : Math.sin(Math.PI * t));

/**
 * gone: seconds since it began -> { way: 0..1 of its food from the ground to it, size: 1 .. 0 what is left of that, mouth: 0..1, holds: 0..1 how far its hands are at its food, dips: 0..1 how far its head is down at it,
 * gulp: 0..1, chews: -1..1 its head goes along with its jaw, crumbs: [[number of the bite, seconds since], ...] }
 */
export function eatingAt(gone) {
    const bitten = BITES.filter((at) => at <= gone).length, next = BITES[bitten], since = bitten ? gone - BITES[bitten - 1] : 0, end = BITES.at(-1), last = bitten === BITES.length;
    const opens = next === undefined ? 0 : (bitten === BITES.length - 1 ? LAST : WIDE) * smooth((gone - next + OPENS) / (OPENS * 0.8)), shuts = bitten ? (last ? LAST : WIDE) * (1 - smooth(since / SHUTS)) : 0;
    const round = (since - FROM) / ROUND, chewing = bitten > 0 && round > 0 && round < (last ? TWICE : 1), down = Math.max(LOW, next === undefined ? 0 : smooth((gone - next + 0.2) / 0.18), bitten ? 1 - smooth(since / 0.2) : 0);
    return {
        way: Math.min(1, gone / FLIES), size: 1 - bitten / BITES.length, mouth: Math.max(opens, shuts, chewing ? CHEWED * Math.sin(Math.PI * round) ** 2 : 0), chews: chewing ? Math.sin(Math.PI * round) : 0, gulp: hill((gone - GULP) / GULPS),
        holds: smooth(gone / (FLIES * 0.8)) * (1 - smooth((gone - end - 0.08) / RISES)), dips: smooth(gone / FLIES) * down * (1 - smooth((gone - end - 0.12) / RISES)),
        crumbs: BITES.map((at, i) => [i, gone - at]).filter(([, past]) => past >= 0 && past < FALLS),
    };
}
