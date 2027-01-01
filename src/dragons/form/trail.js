// What hangs on a dragon as a 3D form comes after it: its tail, its mane, its feathers and fronds lag behind when it turns round or leaps, and go on a little when it stops. Springs: one at the root
// of its tail, a softer one at the tip, one for up and down. Worked out exactly for any time between two pictures, so they are the same on a slow device and never run away.
// Pure: seconds are handed in, angles in radians.
const SPRINGS = [{ swings: 11, damped: 0.5 }, { swings: 7.5, damped: 0.38 }, { swings: 12, damped: 0.42 }]; // radians a second it would swing by itself, and how soon that is over (1: without swinging)
const SHARES = [[0.34, 0], [0.3, 0.04], [0.2, 0.12], [0.1, 0.22], [0.04, 0.3], [0.02, 0.32]]; // what each bone of its tail does of the two
const LIFTED = [1.7, 1.2, 0.9, 0.7, 0.5, 0.3], GIVES = 0.45; // and of up and down, radians for a height; so much of a leap they feel
const HAIR = [0.15, 0.35]; // what the tips of its mane and its feathers do of the first two
const MOST = [0.5, 0.75, 0.07], OVER = { off: 0.006, speed: 0.06 }; // so far each of them goes, and when it is at rest

export const createTrail = () => ({ rates: [0, 0], springs: SPRINGS.map(() => ({ off: 0, speed: 0 })) });

/** rates: radians a second its body turns just now, and heights a second it goes up; free: it hangs free, else it is at rest */
export function stepTrail(trail, [round, up], free, dt) {
    if (!free) { Object.assign(trail, createTrail()); return; }
    const rates = [round, up * GIVES], jolts = rates.map((rate, i) => trail.rates[i] - rate);
    trail.rates = rates;
    trail.springs = trail.springs.map(({ off, speed }, i) => {
        const { swings, damped } = SPRINGS[i], along = i === 2 ? 1 : 0, jolt = jolts[along], turns = swings * Math.sqrt(1 - damped ** 2), fades = Math.exp(-damped * swings * dt), c = Math.cos(turns * dt), s = Math.sin(turns * dt), from = speed + jolt, b = (from + damped * swings * off) / turns;
        const next = fades * (off * c + b * s), fast = fades * (from * c - ((swings ** 2 * off + damped * swings * from) / turns) * s), most = MOST[i];
        if (!rates[along] && Math.abs(next) < OVER.off * (along ? 0.3 : 1) && Math.abs(fast) < OVER.speed * (along ? 0.3 : 1)) return { off: 0, speed: 0 };
        return Math.abs(next) > most ? { off: Math.sign(next) * most, speed: 0 } : { off: next, speed: fast };
    });
}

/** -> { tail: [to the side, up] for each of its bones, radians, hair: [radians round its body, heights up] the tips of all that hangs on its skin are behind it }, or null: all is at rest */
export const trailIn = ({ springs: [root, tip, high] }) => (root.off || tip.off || high.off ? { tail: SHARES.map(([a, b], i) => [a * root.off + b * tip.off, -LIFTED[i] * high.off]), hair: [HAIR[0] * root.off + HAIR[1] * tip.off, high.off] } : null);
