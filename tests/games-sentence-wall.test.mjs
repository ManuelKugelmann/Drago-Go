import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { END_MARK, endsFor, plainRows, stoneFor, wallFor } from '../src/games/sentence/wall.js';
import { SENTENCES } from '../src/data/sentences.js';

const WALLS = [236, 288, 351, 511, 620]; // px: 246, 320 and 390 wide phones, a phone held sideways, a desk

test('every sentence fits a wall of three rows at most, with stones at both ends of each row', () => {
    for (const rows of Object.values(SENTENCES)) for (const row of rows) for (const wide of WALLS) {
        const longest = Math.max(...row.tiles.map((tile) => tile.length));
        const wall = wallFor(wide, longest, row.tiles.length);
        assert.ok(wall.rows.length <= 3, `${row.tiles.join(' ')} at ${wide}`);
        if (wide >= 511) assert.ok(wallFor(wide, longest, row.tiles.length, 2).rows.length <= 2, `${row.tiles.join(' ')} at ${wide}, low window`);
        assert.deepEqual(wall.rows.flat(), row.tiles.map((_, index) => index), 'every place once, in reading order');
        wall.rows.forEach((places, index) => {
            const [left, right] = endsFor(wide, places, wall.each, index === wall.rows.length - 1, index);
            assert.ok(left >= 18 && right >= 18, `${row.tiles.join(' ')} at ${wide}: ends ${left} and ${right}`);
            assert.ok(Math.abs(left + right + places.length * wall.each + (index === wall.rows.length - 1 ? END_MARK : 0) - wide) < 1e-6, 'the row fills the wall');
        });
        assert.ok(Math.max(...wall.rows.map((places) => places.length)) - Math.min(...wall.rows.slice(0, -1).map((places) => places.length), wall.rows[0].length) <= 1 || wall.rows.length === 1);
    }
});

test('a place is never wider than its longest word needs, and the same for all places of a sentence', () => {
    assert.equal(wallFor(620, 5, 4).each, 72);
    assert.deepEqual(wallFor(620, 5, 4).rows, [[0, 1, 2, 3]]);
    assert.deepEqual(wallFor(351, 7, 6).rows, [[0, 1], [2, 3], [4, 5]]);
    assert.deepEqual(wallFor(511, 7, 6).rows, [[0, 1, 2], [3, 4, 5]]);
    assert.deepEqual(wallFor(236, 14, 5).rows, [[0, 1], [2, 3], [4]]);
    assert.ok(wallFor(236, 11, 5).each >= 79, 'room for a word of eleven letters on the narrowest wall');
});

test('the wall is as high for every sentence: plain rows fill it, the first one above the words', () => {
    assert.deepEqual(plainRows(5, 3), [1, 1]);
    assert.deepEqual(plainRows(5, 1), [3, 1]);
    assert.deepEqual(plainRows(4, 3), [1, 0]);
    assert.deepEqual(plainRows(3, 3), [0, 0]);
    assert.deepEqual(plainRows(2, 1), [1, 0]);
    assert.deepEqual(plainRows(2, 3), [0, 0]);
    for (let all = 2; all <= 5; all += 1) for (let words = 1; words <= Math.min(all, 3); words += 1) assert.equal(plainRows(all, words).reduce((a, b) => a + b) + words, all);
});

test('the stone nearest in shape is taken, and it is one that exists', () => {
    assert.equal(stoneFor(40, 40), 'wall/stone-96');
    assert.equal(stoneFor(40, 40, true), 'wall/stone-96b');
    assert.equal(stoneFor(100, 40), 'wall/stone-260');
    assert.equal(stoneFor(100, 40, true), 'wall/stone-260');
    assert.equal(stoneFor(400, 40), 'wall/stone-320');
    for (const wide of [20, 40, 55, 70, 85, 105, 130, 300]) for (const other of [false, true]) assert.ok(existsSync(new URL(`../public/art/${stoneFor(wide, 40, other)}.webp`, import.meta.url)), `${wide}`);
});
