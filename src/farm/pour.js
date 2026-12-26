// Water out of the can and seed out of the hand, as places over the seconds since it began: whoever draws them puts them into the scene. Pure.
// x, z: from the middle of the bed; y: over its earth; all in units of the hill. way: 1 or -1, to which side the can goes.
const CAN = { seconds: 1.7, grows: 0.24, from: -0.34, to: 0.36, tip: 0.72, behind: 0.4, foot: 0.35 }; // from, to: shares of the bed; how high the rose of the can is, and from there to the middle and the foot of the picture
const WATER = { drops: 30, from: 0.3, seconds: 1.05, falls: 0.34, under: 0.14 }; // under: so far under the middle of the rose they come out, and spread while they fall
const SEED = { many: 14, apart: 0.045, high: 0.95, falls: 0.42, lies: 0.3 };

const within = (value) => Math.min(1, Math.max(0, value));
const eased = (t) => t * t * (3 - 2 * t);

function water(seconds, { wide, deep }, way) {
    if (seconds >= CAN.seconds) return [];
    const tipAt = (when) => way * wide * (CAN.from + (CAN.to - CAN.from) * eased(within((when - WATER.from) / WATER.seconds)));
    const size = eased(within(Math.min(seconds, CAN.seconds - seconds) / CAN.grows));
    const drops = Array.from({ length: WATER.drops }, (_, i) => {
        const left = WATER.from + (i / WATER.drops) * WATER.seconds, t = (seconds - left) / WATER.falls;
        return t < 0 || t > 1 ? null : { what: 'drop', x: tipAt(left) + Math.sin(i * 2.4) * 0.09 * (1 + t) + way * 0.1 * t, y: (CAN.tip - WATER.under) * (1 - t * t), z: 0.02 + Math.sin(i * 5.3) * 0.26 * deep * t, size: 1 };
    });
    return [{ what: 'can', x: tipAt(seconds) - way * CAN.behind * size, y: CAN.tip - CAN.foot * size, z: 0, size }, ...drops.filter(Boolean)];
}

function seeds(seconds, { wide, deep }) {
    return Array.from({ length: SEED.many }, (_, i) => {
        const since = seconds - i * SEED.apart, t = since / SEED.falls;
        return t < 0 || since > SEED.falls + SEED.lies ? null : { what: 'seed', x: wide * 0.76 * ((i + 0.5) / SEED.many - 0.5), y: SEED.high * (1 - within(t) ** 2), z: Math.sin(i * 5.3) * 0.28 * deep, size: 1 };
    }).filter(Boolean);
}

const WORKS = { water, sow: seeds };
/** So many seconds, then nothing of it is seen any more. */
export const POURED = Math.max(CAN.seconds, SEED.many * SEED.apart + SEED.falls + SEED.lies);

/** work: 'water' | 'sow'; bed: { wide, deep }. -> [{ what: 'can' | 'drop' | 'seed', x, y, z, size: 0..1 }] */
export const pouring = (work, seconds, bed, way = 1) => WORKS[work](seconds, bed, way);
