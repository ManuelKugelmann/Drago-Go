// How the feet of a dragon as a 3D form go over the ground while its place moves it: a foot that is down stays where it is, however its body goes and turns over it; then it goes up and comes down
// ahead of it. It sets off with a foot that stands behind, and when it is moved no more each foot takes one last step home. So none slides, neither when it sets off nor when it stops. Pure.
// Lengths in steps of a walk, as it sees them: [ahead, to its left]; angles in radians, counted as its heading.
import { feetAt, gaitAt } from './gait.js';

const TICK = 1 / 60; // seconds: however seldom it is asked, its feet go the same way
const FARTHEST = 0.62, ROUND = 0.5, TURNED = 0.75; // so far off, and so far round against its body, a foot stays down, steps and radians; farther round no leg goes
const HOMES = 0.17, AT_HOME = 0.02; // seconds the last step takes; what is nearer than that needs none
const NEARLY = 1e-9; // so near to the end of a round the next one has begun
const ROLLS = [0.25, 1.6]; // from so far behind it a foot goes over its toes, and how far
const ACROSS = { hindL: 'foreR', foreR: 'hindL', hindR: 'foreL', foreL: 'hindR' };
const FEET = Object.keys(ACROSS);

const mix = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * (3 - 2 * t), within = (value, most) => Math.max(-most, Math.min(most, value));
const rolled = (ahead) => within(Math.max(0, -ahead - ROLLS[0]) * ROLLS[1], 0.4);

/** feet: { at, turned: against its body, up: how high, steps, roll: over its toes, own: 1 it stands as it does by itself .. 0 as in a walk, step: where its step began, or null while it is down } */
export const createTread = () => ({ phase: null, way: 0, feet: Object.fromEntries(FEET.map((key) => [key, { at: [0, 0], turned: 0, up: 0, roll: 0, own: 1, step: null }])) });

/** Every foot is at home. */
export const atHome = ({ phase, feet }) => phase === null && FEET.every((key) => isHome(feet[key]));
const isHome = ({ at, turned, own, step }) => !step && own === 1 && Math.hypot(...at) < AT_HOME && Math.abs(turned) < AT_HOME;

/** walks: its place moves it; rounds: of its steps since the last picture, run: 0..1 (gait.js); way: where it goes, against its heading; turned: how far its body has turned since; near: 1 its left side is seen .. -1 its right; fours: it goes on four legs */
export function stepTread(tread, { walks, rounds = 0, run = 0, way = 0, turned = 0, near = 1, fours = false }, dt) {
    if (rounds) tread.way = way;
    if (!walks && atHome(tread)) return;
    if (walks && tread.phase === null) { // what stands behind goes first
        const first = tread.feet.hindL.step ? 'hindL' : tread.feet.hindR.step ? 'hindR' : near < 0 ? 'hindR' : 'hindL';
        tread.phase = feetAt(run)[first] + (1 + gaitAt(run).ground) / 2;
        for (const key of FEET) if (tread.feet[key].step) tread.feet[key].step = began(tread.feet[key], shareOf(tread.phase, key, run));
    }
    if (!walks) tread.phase = null;
    const ticks = Math.max(1, Math.round(dt / TICK));
    for (let i = 0; i < ticks; i++) {
        for (const key of FEET) turnedBy(tread.feet[key], turned / ticks);
        if (walks) goes(tread, rounds / ticks, run); else goesHome(tread.feet, dt / ticks, fours);
    }
}

const shareOf = (phase, key, run) => { const share = phase - feetAt(run)[key]; return share - Math.floor(share + NEARLY); };
/** share: of its round at which it goes up, or null: by the clock */
const began = ({ at, turned, up, own }, share) => ({ at: [...at], turned, up, own, share, t: 0 });

/** Its body has turned so far over it. */
function turnedBy(foot, angle) {
    if (!angle) return;
    const c = Math.cos(angle), s = Math.sin(angle), about = ([a, b]) => [a * c - b * s, b * c + a * s];
    foot.at = about(foot.at);
    foot.turned = within(foot.turned - angle, TURNED);
    if (foot.step) Object.assign(foot.step, { at: about(foot.step.at), turned: within(foot.step.turned - angle, TURNED) });
}

/** On its way from where it went up to `to`, t: 0..1 */
function swings(foot, to, own, t, high) {
    const { at, turned, up, own: was } = foot.step, e = ease(t), rises = high * Math.min(1, Math.hypot(to[0] - at[0], to[1] - at[1]) * 2 + Math.abs(turned) + Math.abs(own - was) * 0.3);
    foot.at = [mix(at[0], to[0], e), mix(at[1], to[1], e)];
    Object.assign(foot, { turned: turned * (1 - e), own: mix(was, own, e), up: up * (1 - e) + Math.max(0, rises - up) * Math.sin(Math.PI * t), roll: rolled(at[0]) * (1 - t) });
    if (t >= 1 - NEARLY) Object.assign(foot, { step: null, up: 0, roll: 0, turned: 0, own });
}

function goes(tread, rounds, run) {
    const { ground, reach, lift } = gaitAt(run), c = Math.cos(tread.way), s = -Math.sin(tread.way), far = (rounds * reach) / ground;
    for (const key of FEET) {
        const foot = tread.feet[key], before = shareOf(tread.phase, key, run), share = before + rounds;
        if (!foot.step) {
            foot.at = [foot.at[0] - far * c, foot.at[1] - far * s];
            foot.roll = rolled(foot.at[0] / reach);
            const ahead = foot.at[0] * c + foot.at[1] * s; // one that has just come down stays, even if its round begins a little later now that it runs more or less
            if ((share >= ground && ahead < 0.3 * reach) || Math.hypot(...foot.at) > FARTHEST * reach || Math.abs(foot.turned) > ROUND) foot.step = began(foot, Math.min(before, 0.95));
        }
        if (foot.step) {
            const { step } = foot, t = (share - step.share) / (1 - step.share);
            step.t = t < step.t - 0.5 ? 1 : Math.min(1, Math.max(step.t, t)); // its round is over
            swings(foot, [0.5 * reach * c, 0.5 * reach * s], 0, step.t, lift * reach);
        }
    }
    tread.phase += rounds;
}

function goesHome(feet, dt, fours) {
    const off = (key) => !feet[key].step && !isHome(feet[key]), keys = fours ? FEET : ['hindL', 'hindR'], far = (key) => Math.hypot(...feet[key].at) + Math.abs(feet[key].turned) * 0.5;
    if (!fours) for (const key of ['foreL', 'foreR']) Object.assign(feet[key], { at: [0, 0], turned: 0, up: 0, roll: 0, own: 1, step: null });
    for (const key of keys) if (feet[key].step && feet[key].step.share !== null) feet[key].step = began(feet[key], null);
    if (keys.every((key) => !feet[key].step)) {
        const next = keys.filter(off).sort((a, b) => far(b) - far(a))[0];
        for (const key of next ? [next, ACROSS[next]] : []) if (keys.includes(key) && off(key)) feet[key].step = began(feet[key], null);
    }
    for (const key of keys) {
        const foot = feet[key];
        if (!foot.step) continue;
        foot.step.t = Math.min(1, foot.step.t + dt / HOMES);
        swings(foot, [0, 0], 1, foot.step.t, 1);
    }
}

/** -> { hindL: { at, turned, up, roll, own }, ... } of each foot, or null: all of them are at home */
export const treadIn = (tread) => (atHome(tread) ? null : Object.fromEntries(FEET.map((key) => { const { at, turned, up, roll, own } = tread.feet[key]; return [key, { at, turned, up, roll, own }]; })));
