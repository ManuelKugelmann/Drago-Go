// Players for the tests of the dragon flight (games-race.test.mjs, race-wins-*.test.mjs): the many races are spread over
// several files, which run side by side. Every race has its own seed, so it does not matter which file it is in.
import assert from 'node:assert/strict';
import { createGates, isWon } from '../src/games/race/rules.js';
import { laneX, HALF } from '../src/games/race/track.js';
import { createRun, advance, steer, board } from '../src/games/race/sim.js';
import { seeded } from '../src/dragons/random.js';

export function race(seed, subject, grade, play) {
    const run = createRun({ gates: createGates({ subject, grade, random: seeded(seed) }), grade, random: seeded(seed + 500) });
    const hands = seeded(seed + 9000);
    const shown = []; // seconds each question stood before its gate
    let since = 0, index = -1;
    for (let frame = 0; frame < 60 * 200 && !run.done; frame++) {
        const now = board(run);
        if (now && !now.result && now.index !== index) { index = now.index; since = run.t; }
        play?.(run, hands, index >= 0 && !now?.result ? run.t - since : 0);
        const before = run.passed;
        advance(run, 1 / 60);
        if (run.passed > before) shown.push(run.t - since);
        for (const value of [run.x, run.z, run.speed, run.height, run.lean]) assert.ok(Number.isFinite(value));
        run.notes.length = 0;
    }
    assert.ok(run.done, `${subject} ${grade} arrives`);
    assert.equal(run.good + run.bad, run.gates.length);
    return { run, shown, won: isWon(run.good, grade) };
}

export const lane = (which) => (run) => steer(run, laneX(which));
export const fidget = (run, hands) => { if (hands() < 0.03) steer(run, hands() < 0.2 ? null : (hands() * 2 - 1) * HALF); };
// Knows `share` of the answers; decides after 1.5 to 4 seconds, points a little beside the middle of the arch (the narrower it is, the less), lifts the finger now and then.
export const child = (share) => {
    let index = -1, goal = 0, after = 0;
    return (run, hands, waited) => {
        if (run.passed !== index) { index = run.passed; after = 1.5 + 2.5 * hands(); const gate = run.gates[index], count = gate?.choices.length; goal = !gate ? 0 : laneX(hands() < share ? gate.right : (gate.right + 1 + Math.floor(hands() * (count - 1))) % count, count) + (hands() - 0.5) * 0.6 * ((2 * HALF) / count); }
        if (waited > after) steer(run, goal);
        else if (hands() < 0.02) steer(run, hands() < 0.5 ? null : (hands() * 2 - 1) * HALF);
    };
};

function wins(play, grade, races = 300) {
    let won = 0;
    for (let seed = 1; seed <= races; seed++) if (race(seed, 'math', grade, play?.make ? play.make() : play).won) won += 1;
    return won / races;
}

/** Who does not look does not win; who knows most answers does. */
export function checkWins(grade) {
    for (const blind of [undefined, lane(0), lane(1), lane(2), fidget]) {
        const share = wins(blind, grade);
        assert.ok(share <= 0.06, `grade ${grade}: a blind hand wins ${share}`);
    }
    assert.ok(wins({ make: () => child(0.9) }, grade) >= 0.88);
    assert.equal(wins({ make: () => child(1) }, grade), 1);
}
