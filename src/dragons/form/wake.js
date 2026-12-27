// What a dragon of a land leaves in the air behind the tip of its tail, and what it breathes out (data/dragonAuras.js): each stays where it began and drifts on from there, however the dragon moves. Pure.
import { seeded } from '../random.js';

const EVERY = 0.055, LEAP = 0.6, RESTING = 1.4; // heights the tip goes from one to the next; more than that in one picture is another place; seconds from one to the next while it is still
const TRAIL = { many: 12, lasts: 1.5 }, BREATH = { many: 36, lasts: 1.05 }; // so many at once at the most, seconds they are seen
const RATE = 32, FAST = 1.45, WIDE = 0.34, SLOWS = 3.4, PARTS = 0.07; // of its breath: so many in a second, heights in a second at first, how far they part, how soon they get slow; heights in a second those behind its tail part
const MIST = 2, CLOUD = 0.12; // every second one is a soft cloud, heights
/** So many of them all at the most. */
export const WAKE = TRAIL.many + BREATH.many;
/** What is added to the share of a cloud, so whoever paints it can tell. */
export const CLOUDY = 2;

const hill = (t, up, down) => Math.max(0, Math.min(1, t / up, (1 - t) / down));

/** aura: one of AURAS -> { step(dt: seconds, { tip, wind, mouth, way, blows }): places and ways [x, y, z] in heights, wind: how fast the air goes by, blows: 0..1 how hard it breathes out along `way`,
 * each(show({ at, size, light, turn, share }, i)): all there are now, those that are out have light 0 } */
export function createWake({ size, goes, falls, shape }) {
    const chance = seeded(Math.round(size * 1e5)), slots = Array.from({ length: WAKE }, () => ({ age: Infinity })), next = [0, 0], due = [0, 0];
    let last = null;
    const begin = (kind, at, way) => { // the oldest one makes room
        const { many, lasts } = kind ? BREATH : TRAIL, slot = slots[(kind ? TRAIL.many : 0) + (next[kind]++ % many)], cloud = kind === 1 && next[kind] % MIST === 0;
        Object.assign(slot, { age: 0, lasts: lasts * (0.75 + 0.5 * chance()), at, way, cloud, size: (cloud ? CLOUD : size * (kind ? 1.25 : 1.05)) * (0.6 + 0.6 * chance()), turn: shape === 1 ? chance() * 0.6 - 0.3 : 0 });
    };
    return {
        step(dt, { tip, wind = [0, 0, 0], mouth = tip, way = [1, 0, 0], blows = 0 }) {
            for (const slot of slots) slot.age += dt;
            const before = last && Math.hypot(...tip.map((value, i) => value - last[i])) < LEAP ? last : tip, far = Math.hypot(...tip.map((value, i) => value - before[i] - wind[i] * dt));
            last = [...tip];
            due[0] += dt ? far / EVERY + dt / RESTING : 0;
            due[1] = blows > 0 ? due[1] + blows * RATE * dt : 0;
            for (; due[0] >= 1; due[0]--) { const share = chance(); begin(0, tip.map((value, i) => before[i] + (value - before[i]) * share + (chance() - 0.5) * 0.03), wind.map((value) => value + (chance() - 0.5) * 2 * PARTS)); }
            for (; due[1] >= 1; due[1]--) { const fast = FAST * (0.6 + 0.6 * chance()); begin(1, mouth.map((value) => value + (chance() - 0.5) * 0.02), way.map((value) => (value + (chance() - 0.5) * WIDE) * fast)); }
        },
        each(show) {
            slots.forEach((slot, i) => {
                const share = slot.age / slot.lasts;
                if (!(share < 1)) return show({ at: [0, 0, 0], size: 0, light: 0, turn: 0, share: 0 }, i);
                const breath = i >= TRAIL.many, gone = breath ? (1 - Math.exp(-SLOWS * slot.age)) / SLOWS : slot.age, own = 0.6 * (share * (1 - falls) + share * share * falls);
                show({ at: slot.at.map((value, k) => value + slot.way[k] * gone + goes[k] * own), size: slot.size * (slot.cloud ? 0.35 + 1.1 * Math.sqrt(share) : breath ? 1 - 0.3 * share : 1 - 0.5 * share), light: hill(share, 0.12, 0.6) * (slot.cloud ? 0.7 : 1), turn: slot.turn, share: share + (slot.cloud ? CLOUDY : 0) }, i);
            });
        },
    };
}
