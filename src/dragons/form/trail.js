// The tail of a dragon as a 3D form comes after when it turns round, and goes on a little when it stops: two springs, one at its root and a softer one at its tip. Worked out exactly for any
// time between two pictures, so it is the same on a slow device and never runs away. Pure: seconds are handed in, angles in radians.
const SPRINGS = [{ swings: 11, damped: 0.5 }, { swings: 7.5, damped: 0.38 }]; // radians a second it would swing by itself, and how soon that is over (1: without swinging)
const SHARES = [[0.34, 0], [0.3, 0.04], [0.2, 0.12], [0.1, 0.22], [0.04, 0.3], [0.02, 0.32]]; // what each bone of its tail does of the two
const MOST = [0.5, 0.75], OVER = { off: 0.006, speed: 0.06 }; // so far each of them goes, and when it is at rest

export const createTrail = () => ({ rate: 0, springs: SPRINGS.map(() => ({ off: 0, speed: 0 })) });

/** rate: radians a second its body turns just now; free: its tail hangs free, else it is at rest */
export function stepTrail(trail, rate, free, dt) {
    if (!free) { Object.assign(trail, createTrail()); return; }
    const jolt = trail.rate - rate;
    trail.rate = rate;
    trail.springs = trail.springs.map(({ off, speed }, i) => {
        const { swings, damped } = SPRINGS[i], turns = swings * Math.sqrt(1 - damped ** 2), fades = Math.exp(-damped * swings * dt), c = Math.cos(turns * dt), s = Math.sin(turns * dt), from = speed + jolt, b = (from + damped * swings * off) / turns;
        const next = fades * (off * c + b * s), fast = fades * (from * c - ((swings ** 2 * off + damped * swings * from) / turns) * s), most = MOST[i];
        if (!rate && Math.abs(next) < OVER.off && Math.abs(fast) < OVER.speed) return { off: 0, speed: 0 };
        return Math.abs(next) > most ? { off: Math.sign(next) * most, speed: 0 } : { off: next, speed: fast };
    });
}

/** -> how far each bone of its tail is turned for that, or null: not at all */
export const trailIn = ({ springs: [root, tip] }) => (root.off || tip.off ? SHARES.map(([a, b]) => a * root.off + b * tip.off) : null);
