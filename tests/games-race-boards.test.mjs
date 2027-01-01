import test from 'node:test';
import assert from 'node:assert/strict';
import { boardAt } from '../src/games/race/boards.js';

// four boards over a gate that lies left of the middle of a picture 390 px wide, as the eye sees it on a bend
const seen = [42, 114, 186, 258].map((x) => ({ x, y: 248, wide: 70, tall: 38 }));

test('a finger on a board means its arch, wherever the gate is seen', () => {
    assert.deepEqual([42, 114, 186, 258].map((x) => boardAt(seen, x, 248)), [0, 1, 2, 3]);
    assert.equal(boardAt(seen, 170, 250), 2); // by the share of the width this would be the second arch
    assert.equal(boardAt(seen, 149, 248), 1); // where two boards meet: the nearer one
    assert.equal(boardAt(seen, 151, 248), 2);
});

test('a small board far away is still a finger high', () => {
    assert.equal(boardAt(seen, 258, 248 - 23), 3);
    assert.equal(boardAt(seen, 258, 248 + 23), 3);
    assert.equal(boardAt(seen, 258, 248 + 26), -1);
});

test('beside the boards, or without any, the finger steers as before', () => {
    assert.equal(boardAt(seen, 330, 248), -1);
    assert.equal(boardAt(seen, 195, 600), -1);
    assert.equal(boardAt(null, 195, 248), -1);
    assert.equal(boardAt([], 195, 248), -1);
});
