// What comes off a dragon of a land, in front of its body and behind it (src/dragons/form/aura.js): few, small and slow, nothing flashes. The dragon itself stays natural.
import { MANE_COLOURS } from './dragonManes.js';
import { SIGNS } from './dragonSigns.js';
import { SPECIES } from './dragons.js';

// Where it begins: [bone, [ahead, up, aside] from there], heights of the dragon; every other one on its other side.
const BACK = [['tail5', [0, 0.06, 0.03]], ['wing2', [-0.05, 0.03, 0.05]], ['tail3', [-0.02, 0.09, 0.05]], ['head', [-0.06, 0.2, 0.1]], ['wing1', [-0.1, 0.05, 0.08]], ['tail1', [-0.02, 0.1, 0.08]]];
const WINGS = [['wing2', [0, 0.02, 0.04]], ['wing2', [-0.12, -0.06, 0.12]], ['wing1', [-0.12, 0.02, 0.1]], ['tail5', [0, 0.04, 0.02]], ['head', [0.02, 0.2, 0.09]]];
const EDGES = [['jaw', [0.11, -0.07, 0.03]], ['fore3', [0.02, -0.04, 0]], ['wing2', [-0.12, -0.1, 0.1]], ['tail2', [0, -0.08, 0.03]], ['tail4', [0, -0.05, 0.02]]];
const HIDE = [['chest', [0.04, 0.06, 0.16]], ['hip', [-0.05, 0.06, 0.17]], ['tail2', [0, 0.05, 0.13]], ['neck2', [-0.02, 0.04, 0.13]], ['head', [0, 0.16, 0.14]], ['tail4', [0, 0.02, 0.09]]];

/**
 * shape: 0 a soft round one, 1 a star with four fine points, 2 a drop, 3 a grain; many, size: heights; tone: its colour, last: that at the end of its way; from: where they begin, around: how far off that at the most;
 * goes: heights ahead, up and aside on its way, falls: how much of a fall it is, sways: heights; rounds: so many ways in six seconds; own: 1 it gives light itself, 0 it is lit by the place
 */
export const AURAS = {
    embers: { shape: 0, many: 14, size: 0.042, tone: [1, 0.72, 0.32], last: [0.75, 0.2, 0.08], from: BACK, around: 0.05, goes: [-0.05, 0.24, 0], falls: 0, sways: 0.02, rounds: 2, own: 1 },
    frost: { shape: 1, many: 10, size: 0.052, tone: [0.96, 0.99, 1], last: [0.75, 0.88, 1], from: WINGS, around: 0.07, goes: [-0.02, -0.13, 0], falls: 0, sways: 0.02, rounds: 1, own: 0.5 },
    drops: { shape: 2, many: 8, size: 0.03, tone: [0.7, 0.9, 0.95], last: [0.55, 0.8, 0.9], from: EDGES, around: 0.02, goes: [0, -0.3, 0], falls: 1, sways: 0, rounds: 4, own: 0.2 },
    dust: { shape: 3, many: 20, size: 0.013, tone: [0.93, 0.78, 0.5], last: [0.86, 0.68, 0.42], from: EDGES, around: 0.045, goes: [-0.05, -0.24, 0], falls: 0.8, sways: 0.01, rounds: 3, own: 0 },
    pollen: { shape: 0, many: 9, size: 0.027, tone: [0.97, 0.94, 0.62], last: [0.8, 0.88, 0.5], from: BACK, around: 0.08, goes: [0.04, 0.15, 0], falls: 0, sways: 0.045, rounds: 1, own: 0.3 },
    glints: { shape: 1, many: 7, size: 0.06, tone: [1, 0.98, 0.9], last: [1, 0.98, 0.9], from: HIDE, around: 0.03, goes: [0, 0, 0], falls: 0, sways: 0, rounds: 1, own: 0.5 },
};
/** What each land gives its dragons. Those of the sky have something of their own about them (dragonSigns.js). */
const OF_LAND = { fire: 'embers', ice: 'frost', water: 'drops', desert: 'dust', forest: 'pollen', mountain: 'glints' };
const LANDS = Object.fromEntries(SPECIES.map(({ id, category }) => [id, category]));

/** -> one of AURAS or null. look.aura: a name or 'none'; a dragon of an element has that about it, not this besides; the colours of a mane are no element. category: its own land, if its body is that of a kind of another. */
export function auraOf({ species, look, category = LANDS[species] }) {
    const name = look?.aura ?? (look?.element && !Object.hasOwn(MANE_COLOURS, look.element) ? 'none' : OF_LAND[category]);
    return Object.hasOwn(AURAS, name ?? '') ? AURAS[name] : null;
}

const OF_ELEMENT = { fire: 'embers', ice: 'frost', earth: 'dust', light: 'glints', lightning: 'glints', poison: 'drops', metal: 'glints', wood: 'pollen', plasma: 'embers', night: 'glints', rainbow: 'pollen' };
const RAINBOW = { tone: [1, 0.84, 0.92], last: [0.74, 0.82, 1] };
const WAFTS = { fire: [0, 0.16, 0], light: [0, 0.05, 0] }; // what else would only shine up in its place rises a little

/** What stays in the air behind its tail and comes with its breath (src/dragons/form/wake.js) -> as one of AURAS or null */
export function wakeOf(dragon) {
    const aura = auraOf(dragon), element = dragon.look?.element, of = OF_ELEMENT[element];
    if (aura || !of) return aura;
    const { glow } = SIGNS[element];
    return { ...AURAS[of], goes: WAFTS[element] ?? AURAS[of].goes, ...(element === 'rainbow' ? RAINBOW : glow ? { tone: glow.map((value) => 0.35 + 0.65 * value), last: glow, own: 1 } : {}) };
}
