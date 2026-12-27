// The ways of what comes off a dragon (data/dragonAuras.js), without a seam from round to round. Pure.
import { seeded } from '../random.js';

const TAU = Math.PI * 2, PAIRED = /^(wing|fore|hind)/;
const hill = (t, up, down) => Math.min(1, t / up, (1 - t) / down);

/** -> [{ bone, at: [x, y, z] from there, late: 0..1 when its way begins, size: against the others, turn }] */
export function startsOf({ from, many, around, size }) {
    const chance = seeded(Math.round(size * 1e5) + many), off = () => (chance() - 0.5) * 2 * around;
    return Array.from({ length: many }, (_, i) => {
        const [bone, [x, y, z]] = from[i % from.length], side = (i + Math.floor(i / from.length)) % 2 ? -1 : 1;
        return { bone: PAIRED.test(bone) ? `${bone}${side > 0 ? 'L' : 'R'}` : bone, at: [x + off(), y + off(), z * side + off()], late: (i * 0.618034 + Math.floor(i / from.length) * 0.37 + 0.1 * chance()) % 1, size: size * (0.7 + 0.6 * chance()), turn: chance() * 0.5 - 0.25 };
    });
}

/** at: 0..1 round and round -> { off: [x, y, z] from where it began, heights, share: 0..1 of its way, size, light: 0..1, turn } */
export function driftOf({ goes, falls, sways, rounds, shape }, { late, size, turn }, at) {
    const share = (((at * rounds + late) % 1) + 1) % 1, way = share * (1 - falls) + share * share * falls, sway = sways * Math.sin(TAU * (share + late * 3)), still = !goes.some(Boolean);
    return {
        off: [goes[0] * share + sway, goes[1] * way, goes[2] * share + sways * Math.sin(TAU * (share * 0.7 + late))], share,
        size: size * (still ? 0.4 + 0.6 * Math.sin(Math.PI * share) : falls ? 1 : 1 - 0.45 * share), light: still ? Math.max(0, Math.sin(Math.PI * share) * 2 - 1) ** 0.8 : Math.max(0, hill(share, 0.15, 0.4)), turn: shape === 1 ? turn : 0,
    };
}
