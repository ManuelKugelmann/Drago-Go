// "Funkenfluss": the dragon's power does not win a round for a child that guesses.
import test from 'node:test';
import assert from 'node:assert/strict';
import { GRADES, share, many, KINDS, mean } from './ember-players.mjs';

test('right answers go on deciding: who guesses or moves blindly and taps the power at once wins as seldom as before, who does nothing never', () => {
    const won = (results) => share(results, (each) => each.won);
    const guessed = {}, blind = [];
    for (const kind of KINDS) {
        guessed[kind] = GRADES.flatMap((grade) => many('knows', 5, { grade, skill: 'guess', moves: grade % 2 ? 'still' : 'sweeps', power: kind }));
        blind.push(...GRADES.flatMap((grade) => many('blind', 2, { grade, power: kind })));
        assert.ok(won(guessed[kind]) <= 0.2, `${kind}: ${won(guessed[kind])}`);
        for (const result of many('idle', 2, { grade: 4, power: kind })) assert.deepEqual([result.won, result.used], [false, 0], kind);
    }
    const all = Object.values(guessed).flat();
    assert.ok(won(all) <= 0.13, `guessing with a power: ${won(all)}`);
    assert.ok(mean(all, (each) => each.used) > 0.3, 'they did use it');
    assert.ok(won(blind) <= 0.06, `blind with a power: ${won(blind)}`);
});
