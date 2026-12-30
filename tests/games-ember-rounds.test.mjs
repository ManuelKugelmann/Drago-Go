// "Funkenfluss": whole rounds of children who do nothing, move blindly or guess.
import test from 'node:test';
import assert from 'node:assert/strict';
import { GRADES, share, many } from './ember-players.mjs';

// ---- whole rounds ----

test('who does nothing never wins, and the round ends by itself', () => {
    for (const grade of GRADES) {
        for (const result of many('idle', 3, { grade })) {
            assert.deepEqual([result.won, result.ending], [false, 'waited'], `grade ${grade}`);
            assert.ok(result.t < 200 && result.river >= 5, `the sun is never swallowed: ${result.t} s, river ${result.river}`);
        }
    }
});

test('who moves blindly or guesses seldom wins, in every grade', () => {
    for (const [kind, skill, moves] of [['blind'], ['knows', 'guess', 'sweeps'], ['knows', 'guess', 'still']]) {
        const all = GRADES.map((grade) => many(kind, 14, { grade, skill, moves }));
        // what got through to the source stays there, so a child that guesses wins a round now and then: about one in ten
        // (over 300 rounds 0.07 to 0.14 by class); fourteen rounds of one class may have five of them by chance, all classes together may not
        const [most, mostly] = kind === 'blind' ? [0.22, 0.06] : [0.36, 0.12];
        for (const [i, results] of all.entries()) assert.ok(share(results, (each) => each.won) <= most, `${kind} ${moves} grade ${GRADES[i]}: ${share(results, (each) => each.won)}`);
        assert.ok(share(all.flat(), (each) => each.won) <= mostly, `${kind} ${moves}: ${share(all.flat(), (each) => each.won)}`);
    }
});
