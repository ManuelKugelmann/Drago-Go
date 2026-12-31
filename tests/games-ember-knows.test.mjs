// "Funkenfluss": whole rounds of children who know most answers.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ASKED } from '../src/games/ember/sim.js';
import { GRADES, share, middle, many } from './ember-players.mjs';

test('a round has enough to work out: who knows most is asked nine or ten sets of gates, and who knows seven in ten still wins more often than not', () => {
    for (const grade of [1, 2, 3, 4, 7, 9, 13]) {
        const knows = many('knows', 24, { grade, skill: 0.88 }), learns = many('knows', 24, { grade, skill: 0.7 });
        assert.ok(middle(knows.map((each) => each.asked)) >= 9, `grade ${grade}: ${middle(knows.map((each) => each.asked))} sets`);
        assert.ok(share(learns, (each) => each.won) > 0.5, `grade ${grade}: seven in ten win ${share(learns, (each) => each.won)}`);
    }
});

test('who answers most tasks rightly wins nearly always, in one to a little over two minutes, with ups and downs', () => {
    // A round has nine or ten sets of gates, so its length has two peaks: 24 rounds of one class only say it roughly, all classes of a subject together say it well.
    const all = [], average = (results) => results.reduce((sum, each) => sum + each.t, 0) / results.length;
    for (const subject of ['math', 'german', 'english', 'italian']) {
        const before = all.length;
        for (const grade of GRADES.filter((each) => each >= (['math', 'german'].includes(subject) ? 1 : 3))) {
            const results = many('knows', 24, { subject, grade, skill: 0.88 }), label = `${subject} ${grade}`, seconds = average(results);
            all.push(...results);
            assert.ok(share(results, (each) => each.won) >= 0.75, `${label}: ${share(results, (each) => each.won)}`);
            assert.ok(seconds >= 55 && seconds <= 135, `${label}: ${seconds} s`); // long questions take their time to read
            assert.ok(Math.max(...results.map((each) => each.asked)) <= ASKED, label);
        }
        const seconds = average(all.slice(before));
        assert.ok(seconds >= 70 && seconds <= 122, `${subject}, all classes: ${seconds} s`);
    }
    assert.ok(share(all, (each) => each.won) >= 0.93, `${share(all, (each) => each.won)}`);
    assert.ok(middle(all.map((each) => each.drop)) >= 0.15, `the line falls back by ${middle(all.map((each) => each.drop))}`);
});

test('a child that only taps the gates and never leads the river wins as well; its sun gets tired, and the gates help it up again', () => {
    const all = GRADES.flatMap((grade) => many('knows', 10, { grade, skill: 0.88, moves: 'still' }));
    assert.ok(share(all, (each) => each.won) >= 0.85, `${share(all, (each) => each.won)}`);
    assert.ok(share(all, (each) => each.tired > 0.05) >= 0.4, `the fluff reaches the sun when nobody looks after the lanes: ${share(all, (each) => each.tired > 0.05)}`);
});
