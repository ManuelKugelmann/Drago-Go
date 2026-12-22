import test from 'node:test';
import { checkWins } from './gems-players.mjs';

test('Drachensteine, classes 1 of 5: who knows what belongs together wins every run; blind swapping and leaning on the hints do not', () => {
    checkWins([['math', 2], ['german', 6]]);
});
