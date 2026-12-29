// How the scenery answers a tap, as numbers: for about a second something small moves where the finger was. Pure.
// All in squares of the place, from the tapped spot; up is positive.
import { speck } from '../look.js';

// seconds a tap is answered, a glint that says "here is something", embers rise for joy; at most so many small pictures at once, and so many where less is shown
export const STIR = { lasts: 1.1, hint: 0.9, embers: 1.3, most: 16, few: 7 };

const within = (value) => Math.min(1, Math.max(0, value));
const comes = (part, soon = 0.15, late = 0.3) => within(part / soon) * within((1 - part) / late); // there at once, gone softly
const begun = (part, n, seed) => { const late = EARLY * speck(n, seed, 4); return within((part - late) / (1 - late)); }; // every drop and crumb at its own time in the first quarter
const EARLY = 0.25;
const VEIL = { wide: 0.7, gone: 0.5 }; // a soft pale veil under the drops: squares, and gone after so much of the time
const CRUMBS = 11;

// What each way of answering shows at a part (0..1) of its time. picture: a kind of src/ambient/kinds.js or a name of stirred.js; cell: which of its pictures.
const WAYS = {
    // water splashes out of a pale veil and falls: many small drops, each at its own time, most of them low and a few high
    spray: (part, seed) => [
        { picture: 'veil', cell: 0, right: 0, up: -0.2 + 0.1 * part, size: VEIL.wide * (0.75 + 0.5 * part), show: comes(part / VEIL.gone, 0.2, 0.6) },
        ...Array.from({ length: 13 }, (_, n) => {
            const t = begun(part, n, seed), high = n % 4 === 3 ? 0.65 + 0.3 * speck(n, seed, 2) : 0.12 + 0.3 * speck(n, seed, 2);
            return { picture: 'flake', cell: 0, right: (speck(n, seed, 1) - 0.5) * 1.1 * t, up: high * 4 * t * (1 - t) - 0.55 * t * t, size: 0.04 + 0.06 * speck(n, seed, 3), show: comes(t, 0.1, 0.45) };
        }),
    ],
    // some leaves come down, turning
    leaves: (part, seed) => Array.from({ length: 4 }, (_, n) => {
        const late = n * 0.09, t = within((part - late) / (1 - late));
        return { picture: 'leaf', cell: Math.floor(t * 9 + n * 2) % 6, right: (speck(n, seed, 1) - 0.5) * 0.9 + Math.sin(t * 5 + n) * 0.14, up: 0.55 + 0.25 * speck(n, seed, 2) - t * 0.95, size: 0.38 + 0.12 * speck(n, seed, 3), show: comes(t) };
    }),
    // some snow comes off and falls: crumbs side by side, every third a larger one, and a veil of fine snow that sinks with them
    snow: (part, seed) => [
        { picture: 'veil', cell: 0, right: 0, up: 0.3 - 0.7 * part, size: VEIL.wide * (0.8 + 0.4 * part), show: comes(part / (VEIL.gone + 0.15), 0.2, 0.6) },
        ...Array.from({ length: CRUMBS }, (_, n) => {
            const t = begun(part, n, seed), large = n % 3 === 1;
            return { picture: 'flake', cell: 0, right: ((n + 0.5) / CRUMBS - 0.5) * 1.1 + (speck(n, seed, 1) - 0.5) * 0.04 + Math.sin(t * 4 + n) * 0.02, up: 0.5 + 0.2 * speck(n, seed, 2) - t * t * 1.1, size: large ? 0.1 + 0.02 * speck(n, seed, 3) : 0.05 + 0.03 * speck(n, seed, 3), show: comes(t, 0.1, 0.4) };
        }),
    ],
    // one drop falls, and a ring runs out from where it fell
    drop: (part) => (part < 0.35
        ? [{ picture: 'drop', cell: 0, right: 0, up: 0.9 * (1 - (part / 0.35) ** 2), size: 0.8, show: within(part / 0.08) }]
        : [{ picture: 'drop', cell: 1, right: 0, up: 0, size: 0.6 + 1.1 * ((part - 0.35) / 0.65), show: within((1 - part) / 0.5) }]),
    // it sparkles, and once more beside it
    glint: (part, seed) => [[0, 0, 0, 1], [0.32 * (speck(seed, 1, 1) - 0.5) + 0.2, 0.18, 0.3, 0.6]].map(([right, up, late, large]) => {
        const t = within((part - late) / (1 - late));
        return { picture: 'glint', cell: 0, right, up, size: large * (0.35 + 0.5 * Math.sin(t * Math.PI)), show: Math.sin(t * Math.PI) };
    }),
    // the wind takes some sand along
    sand: (part, seed) => Array.from({ length: 7 }, (_, n) => {
        const late = n * 0.05, t = within((part - late) / (1 - late));
        return { picture: 'grain', cell: 0, right: -0.5 + 1.5 * t + 0.25 * speck(n, seed, 1), up: 0.05 + 0.5 * speck(n, seed, 2) + Math.sin(t * 6 + n * 2) * 0.08 + 0.2 * t, size: 0.16 + 0.12 * speck(n, seed, 3), show: comes(t, 0.2, 0.5) };
    }),
    // motes of light rise
    air: (part, seed) => Array.from({ length: 6 }, (_, n) => {
        const late = n * 0.07, t = within((part - late) / (1 - late));
        return { picture: 'mote', cell: 0, right: (speck(n, seed, 1) - 0.5) * 0.9 + Math.sin(t * 3 + n) * 0.1, up: -0.15 + 0.9 * t + 0.4 * speck(n, seed, 2), size: 0.2 + 0.14 * speck(n, seed, 3), show: Math.sin(t * Math.PI) };
    }),
    // not an answer to a tap: embers rise, for joy, as from a fire that is stirred: each on its own winding way, small ones among larger ones
    embers: (part, seed) => Array.from({ length: 9 }, (_, n) => {
        const late = 0.4 * ((n * 0.618) % 1), t = within((part - late) / (1 - late)), aside = (speck(n, seed, 1) - 0.5) * 0.9;
        return { picture: 'ember', cell: 0, right: aside * (0.5 + 0.8 * t) + Math.sin(t * 7 + n * 2) * 0.09, up: 0.1 + (0.9 + 0.5 * speck(n, seed, 2)) * t, size: (n % 3 ? 0.17 : 0.3) + 0.08 * speck(n, seed, 3), show: comes(t, 0.12, 0.6) };
    }),
    // not an answer: a tiny glint that says "here is something"
    hint: (part) => [{ picture: 'glint', cell: 0, right: 0, up: 0, size: 0.3 + 0.35 * Math.sin(part * Math.PI), show: Math.sin(part * Math.PI) * 0.85 }],
};

/** How long a way of answering lasts, seconds. */
export const lastsFor = (way) => (way === 'hint' ? STIR.hint : way === 'embers' ? STIR.embers : STIR.lasts);

/**
 * way: one of data/sights.js STIRS, or 'hint'; seconds: since it began; seed: any number, so that two taps do not look the same; most: only its first
 * so many small pictures.
 * -> [{ picture, cell, right, up, size: squares, show: 0..1 }], none when it is over or before it began
 */
export function stirAt(way, seconds, seed = 0, most = STIR.most) {
    const part = seconds / lastsFor(way);
    return part < 0 || part >= 1 || !WAYS[way] ? [] : WAYS[way](part, seed).slice(0, most).filter((one) => one.show > 0.01);
}
