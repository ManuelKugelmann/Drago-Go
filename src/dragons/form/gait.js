// A dragon goes, or it runs: what changes in its steps the faster it is moved. Pure. run: 0 it walks .. 1 it runs as fast as it can.
const mix = (a, b, t) => a + (b - a) * t, smooth = (t) => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); };

/** ground: for how much of a round a paw stands; reach: how long a step is, times; lift: how high its paws go, times */
const WALKS = { ground: 0.64, reach: 1, lift: 1 }, RUNS = { ground: 0.2, reach: 1.75, lift: 1.3 };
const RISES = 0.05, ROUNDS = [2, 3.6]; // heights its body goes up between two steps when all of its paws are in the air; rounds of steps a second, at which it begins to run, and when it runs as fast as it can

export const gaitAt = (run = 0) => Object.fromEntries(Object.keys(WALKS).map((key) => [key, mix(WALKS[key], RUNS[key], run)]));
/** How much farther than walking it gets in one round of its steps. */
export const fartherAt = (run) => { const { ground, reach } = gaitAt(run); return (reach / ground) * WALKS.ground; };

/** When each paw begins its step: walking one after the other, running on four legs two of them at a time, those across from each other. */
export const feetAt = (run = 0) => ({ hindL: 0, foreL: 0.25 + 0.25 * run, hindR: 0.5, foreR: 0.75 + 0.25 * run });

/** So far its body is up just now, heights: it springs back on its legs, and flies between two steps. time: rounds */
export function risesAt(time, run) {
    const { ground } = gaitAt(run), free = 0.5 - ground, share = (((time * 2) % 1) + 1) % 1 / 2;
    if (free <= 0) return 0;
    const high = RISES * smooth(free / (0.5 - RUNS.ground));
    return share < ground ? -high * (ground / free) * 0.6 * Math.sin((Math.PI * share) / ground) : high * Math.sin((Math.PI * (share - ground)) / free);
}

/** How much it runs that would walk so many rounds of steps a second to get there. */
export function runFor(rounds) {
    if (rounds <= ROUNDS[0]) return 0;
    let [least, most] = [0, 1];
    for (let i = 0; i < 12; i++) { const run = (least + most) / 2; if (fartherAt(run) * mix(...ROUNDS, run) < rounds) least = run; else most = run; }
    return (least + most) / 2;
}
