import test from 'node:test';
import assert from 'node:assert/strict';
import { boardRoom, FINGER, EDGE } from '../src/games/gems/room.js';

test('Drachensteine: on every phone from 320 px a stone is large enough for a finger, and the board stays on the screen', () => {
    for (const size of [5, 6]) {
        for (let width = 320; width <= 440; width++) {
            const { stone, gap, board } = boardRoom(size, width, 900);
            assert.ok(stone >= FINGER, `${size} stones on ${width} px: ${stone} px`);
            assert.ok(gap >= 2 && gap <= 4);
            assert.equal(board, stone * size + gap * (size - 1));
            assert.ok(board <= width - 2 * EDGE, `${size} stones on ${width} px: board ${board} px`);
            assert.ok(board <= 372, 'no wider than a thumb reaches');
        }
    }
    assert.deepEqual(boardRoom(6, 320, 900), { stone: 48, gap: 4, board: 308 });
    assert.deepEqual(boardRoom(5, 320, 900), { stone: 59, gap: 4, board: 311 });
    assert.deepEqual(boardRoom(6, 412, 900), { stone: 58, gap: 4, board: 368 });
});

test('Drachensteine: a low screen makes the board smaller instead of pushing it off the screen; gaps give way first', () => {
    for (const size of [5, 6]) {
        for (let height = 150; height <= 420; height += 7) {
            const { stone, board } = boardRoom(size, 360, height);
            assert.ok(board <= height, `${size} stones in ${height} px: board ${board}`);
            assert.ok(board > Math.min(height, 360 - 2 * EDGE) - size, 'the room is used');
            assert.ok(stone >= 1);
        }
    }
    assert.deepEqual(boardRoom(6, 360, 303), { stone: 48, gap: 3, board: 303 }, 'narrower gaps keep the stone at 48');
    assert.deepEqual(boardRoom(6, 360, 298), { stone: 48, gap: 2, board: 298 });
    assert.equal(boardRoom(6, 360, 297).stone, 47, 'only then the stone gives way');
    // the phone at 130 % counts 277 px: 43 of them are 56 on the glass
    assert.ok(boardRoom(6, 277, 900).stone * 1.3 >= FINGER);
    assert.ok(boardRoom(6, 277, 246).stone * 1.3 >= FINGER);
    // more room never makes a stone smaller
    for (const size of [5, 6]) for (let room = 200; room < 440; room++) {
        assert.ok(boardRoom(size, room + 1, 900).stone >= boardRoom(size, room, 900).stone);
        assert.ok(boardRoom(size, 440, room + 1).stone >= boardRoom(size, 440, room).stone);
    }
});
