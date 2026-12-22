import test from 'node:test';
import { checkWins } from './race-players.mjs';

test('Drachenflug, class 2: who does not look does not win; who knows most answers does', () => {
    checkWins(2);
});
