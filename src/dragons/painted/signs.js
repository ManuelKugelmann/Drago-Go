// What floats about a dragon of an element: a few small soft things, each on its own slow way. Where they are is told
// by one number that runs from 0 to 1 and round again, so the way has no seam. Pure.
import { SIGNS } from '../../data/dragonSigns.js';

const TAU = Math.PI * 2;
const RUN = 0.05; // when it walks or flies its pictures go round much faster than when it idles: then they only sway so far

/** Where they are in a picture that does not move. */
export const AT_REST = 0.3;

/** at: 0..1 through one round of steps or one beat of the wings. */
export const swayed = (at) => AT_REST + RUN * Math.sin(TAU * at);

// Each way: (at 0..1 along it, the thing's own numbers) -> { x, y, size, turn, light, behind }; x from the middle of the dragon, y up from the floor, both as shares of its height.
const WAYS = {
    rise: (at, [x, y]) => ({ x: x + 0.035 * Math.sin(TAU * (at + y)), y: y + 0.28 * at, size: 1 - 0.4 * at, turn: 0, light: Math.min(1, 5 * at, 2.2 * (1 - at)), behind: false }),
    fall: (at, [x, y]) => ({ x: x + 0.03 * Math.sin(TAU * (at + y)), y: y + 0.26 * (1 - at), size: 1, turn: TAU * at / 3, light: Math.min(1, 4 * at, 3 * (1 - at)), behind: false }),
    stay: (at, [x, y]) => ({ x, y, size: 0.55 + 0.45 * Math.sin(Math.PI * at), turn: 0, light: Math.sin(Math.PI * at) ** 0.7, behind: false }),
    // tilted: high behind its neck, low in front of its legs, never across its face
    round: (at, [wide, y]) => ({ x: wide * Math.cos(TAU * at), y: y + 0.2 * Math.sin(TAU * at) + 0.02 * Math.sin(2 * TAU * at), size: 1 - 0.2 * Math.sin(TAU * at), turn: 0.7 * Math.sin(TAU * at + 1), light: 1, behind: Math.sin(TAU * at) > 0, deep: -0.22 * Math.sin(TAU * at) }),
};

/** What of these things gives light: [{ at: [right, up, towards us], color, strength }], shares of the dragon's height, for a dragon that looks right. high: how high it reaches in its pose, a share too */
export function glowOf(element, things, high = 1) {
    const { glow } = SIGNS[element] ?? {};
    return glow ? things.filter(({ light }) => light > 0).map(({ x, y, size, light, deep = 0.22 }) => ({ at: [x, y * high, deep], color: glow, strength: light * Math.min(1, 3 * size) })) : [];
}

/** -> [{ kind, x, y, size, turn, light: 0..1, behind }] at this moment; size as a share of the dragon's height. */
export function signsAt(element, at) {
    const sign = SIGNS[element];
    if (!sign) return [];
    return sign.places.map((place, i) => {
        const thing = WAYS[sign.way]((((at + i / sign.places.length) % 1) + 1) % 1, place);
        return { ...thing, kind: sign.kind, size: thing.size * sign.size * (place[2] ?? 1) };
    });
}
