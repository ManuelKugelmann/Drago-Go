import test from 'node:test';
import { checkWins } from './gems-players.mjs';

test('Drachensteine, classes 2 of 5: who knows what belongs together wins every run; blind swapping and leaning on the hints do not', () => {
    checkWins([['math', 4], ['english', 3]]);
});
