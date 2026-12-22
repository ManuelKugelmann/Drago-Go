import test from 'node:test';
import assert from 'node:assert/strict';
import { GAMES, gamesFor } from '../src/games/games.js';
import { SUBJECTS } from '../src/data/dragons.js';
import { combosOf, firstGrade } from '../src/dev/combos.js';

test('the lineup offers a game exactly where the home would offer it', () => {
    for (const game of GAMES) {
        for (const { subject, from } of combosOf(game)) {
            assert.ok(gamesFor({ subject }, from).some((one) => one.id === game.id), `${game.id} ${subject} in class ${from}`);
            if (from > 1) assert.ok(!gamesFor({ subject }, from - 1).some((one) => one.id === game.id && one.subjects.includes(subject) && subject !== 'math'), `${game.id} ${subject} before class ${from}`);
        }
    }
});

test('every subject has a class in which its games start', () => {
    for (const subject of Object.keys(SUBJECTS)) assert.ok(firstGrade(subject) >= 1 && firstGrade(subject) <= 13, subject);
});
