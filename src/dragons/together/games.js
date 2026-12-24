// What two dragons play with each other: who does what when. Pure.

const HALF_WAY = 0.25, CLOSE = 0.4; // shares of the way to the other one
const PAUSE = [6, 8]; // seconds until they play again: at least, and up to so many more

/**
 * Every game: (run, near) -> its beats [{ at: seconds from its start, who: 0 or 1, does }]; run: seconds one of them needs for the whole way to the other;
 * near: the share of that way after which the two would touch, nobody goes farther.
 * does: { act: one of its actions } or { to: how much of the way to the other one it stands at the end, seconds }, both from where it is.
 * The first one begins; both look at each other all the time.
 */
const GAMES = {
    /** One bows and hops, the other does the same. */
    copy: () => [{ at: 0.4, who: 0, does: { act: 'bow' } }, { at: 2.1, who: 1, does: { act: 'bow' } }, { at: 4.1, who: 0, does: { act: 'happy' } }, { at: 4.3, who: 1, does: { act: 'happy' } }],
    /** One leaps, the other jumps and laughs. */
    surprise: () => [{ at: 0.4, who: 0, does: { act: 'pounce' } }, { at: 1.9, who: 1, does: { act: 'startle' } }, { at: 2.9, who: 1, does: { act: 'happy' } }, { at: 3.2, who: 0, does: { act: 'happy' } }],
    /** One goes round and round, then the other. */
    twirl: () => [{ at: 0.4, who: 0, does: { act: 'spin' } }, { at: 1.2, who: 1, does: { act: 'peek' } }, { at: 3.5, who: 1, does: { act: 'spin' } }, { at: 6.5, who: 0, does: { act: 'happy' } }, { at: 6.7, who: 1, does: { act: 'happy' } }],
    /** One runs to the other and taps it, now that one runs after it. */
    tag(run, near) {
        const close = Math.min(CLOSE, near), half = Math.min(HALF_WAY, near), there = 0.4 + close * run, back = there + 0.5, met = back + close * run;
        return [
            { at: 0.4, who: 0, does: { to: close, seconds: close * run } },
            { at: there, who: 1, does: { act: 'startle' } },
            { at: back, who: 0, does: { to: 0, seconds: close * run } },
            { at: back + 0.35, who: 1, does: { to: half, seconds: half * run } },
            { at: met + 0.2, who: 0, does: { act: 'happy' } },
            { at: met + 0.4, who: 1, does: { act: 'happy' } },
            { at: met + 2.1, who: 1, does: { to: 0, seconds: half * run } },
        ];
    },
};
export const GAME_NAMES = Object.keys(GAMES);
const RUNS = { tag: 0.1 }; // a game in which they run needs this much of the way between them at least: nobody trots on the spot

/** How much of the way to the other one is free: reaches: how far each of the two reaches from its middle towards the other, far: from middle to middle, the same measure. */
export const nearOf = (reaches, far) => Math.max(0, 1 - (reaches[0] + reaches[1]) / Math.abs(far));

/** The beats of a game, the first first. near: of nearOf; without it they stand far apart. */
export const beatsOf = (name, run, near = 1) => GAMES[name](run, near).sort((a, b) => a.at - b.at);

/** Seconds until all is over and both stand at their places again. */
export const longOf = (beats) => Math.max(...beats.map(({ at, does }) => at + (does.seconds ?? 2)));

/**
 * What is played next: { game, pair: [who begins, who joins in] }, null: there are not two of them. many: so many stand side by side, only neighbours play.
 * before: the last answer, it is not played twice running. near(left): of nearOf, for the one at `left` and its neighbour to the right.
 */
export function nextGame(many, before, chance, near = () => 1) {
    if (many < 2) return null;
    const left = Math.floor(chance() * (many - 1)), room = near(left), names = GAME_NAMES.filter((name) => name !== before?.game && room >= (RUNS[name] ?? 0));
    return { game: names[Math.floor(chance() * names.length)], pair: chance() < 0.5 ? [left, left + 1] : [left + 1, left] };
}

export const pauseOf = (chance) => PAUSE[0] + PAUSE[1] * chance();

/** Those who could play now: the ones in one room from left to right, of all rooms with at least two. at: [{ id, room, x }]; ready(id): it is well, awake and has nothing else to do. */
export function rowOf(at, ready, chance) {
    const rooms = new Map();
    for (const spot of at) if (ready(spot.id)) rooms.set(spot.room, [...(rooms.get(spot.room) ?? []), spot]);
    const full = [...rooms.values()].filter((row) => row.length > 1);
    return full.length ? full[Math.floor(chance() * full.length)].sort((a, b) => a.x - b.x) : [];
}
