// How a piece looks when it is struck and when it comes away, as numbers over the seconds since then: whoever draws it, in a scene or on the page, moves it alike. Pure.
const SHAKE = { seconds: 0.42, far: 0.05, times: 5 };
const BURST = { seconds: 0.95, pull: 5.2, up: [2.1, 3.3], aside: 1.5, crumbs: 7 };
const REST = { seconds: 1.5, sinks: 0.5 }; // the small pile it leaves lies there so long, and sinks away at the end

/** A struck piece trembles: how far aside it is, as a share of its height. */
export function shaken(seconds) {
    if (seconds < 0 || seconds >= SHAKE.seconds) return 0;
    const t = seconds / SHAKE.seconds;
    return SHAKE.far * (1 - t) * Math.sin(t * Math.PI * 2 * SHAKE.times);
}

/**
 * The crumbs that fly off a piece; all: of one that comes away, else only a few of a crack. seed: another one for every piece.
 * -> [{ x, y: from the middle of its foot, turn (radians), size, faded: 0 there .. 1 gone }], shares of its height; none when it is over
 */
export function crumbs(seconds, seed = 0, all = true) {
    if (seconds < 0 || seconds >= BURST.seconds) return [];
    const part = (i, n) => { const value = Math.sin((seed + 1) * 12.9898 + i * 78.233 + n * 37.719) * 43758.5453; return value - Math.floor(value); };
    return Array.from({ length: all ? BURST.crumbs : 3 }, (_, i) => {
        const aside = (part(i, 0) * 2 - 1) * BURST.aside, up = BURST.up[0] + part(i, 1) * (BURST.up[1] - BURST.up[0]), from = 0.25 + part(i, 2) * 0.5;
        const y = from + (up * seconds - BURST.pull * seconds * seconds) * 0.8;
        return { x: aside * seconds, y: Math.max(0, y), turn: (part(i, 3) - 0.5) * 9 * seconds, size: 0.14 + part(i, 4) * 0.14, faded: Math.max(0, (seconds / BURST.seconds - 0.65) / 0.35) };
    });
}

/** What is left of it: how high the pile stands, 1 .. 0; none when it is gone. */
export function pile(seconds) {
    if (seconds < 0 || seconds >= REST.seconds) return 0;
    return Math.min(1, (REST.seconds - seconds) / REST.sinks);
}
export const GONE_AFTER = REST.seconds;
