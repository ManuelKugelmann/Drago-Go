import { test } from 'node:test';
import assert from 'node:assert/strict';
import { downTo } from '../src/games/come-down.js';

const WORDS = [80, 10, 340, 90], head = (top, x = 100) => ({ x, top, size: 50 });

test('the words come down to just over the head of whoever speaks under them', () => {
    assert.equal(downTo(WORDS, head(300), []), 196);
    assert.equal(downTo(WORDS, head(300.7), []), 196, 'a whole number of px');
});

test('they stay where the head is as near as it can be, or not under them', () => {
    assert.equal(downTo(WORDS, head(100), []), 0);
    assert.equal(downTo(WORDS, head(60), []), 0, 'the head is higher than their lower edge');
    assert.equal(downTo(WORDS, head(300, 20), []), 0, 'it stands far to the left of them');
    assert.equal(downTo(WORDS, head(300, 40), []), 196, 'a head beside their end is near enough');
    assert.equal(downTo(WORDS, head(300, 420), []), 0);
});

test('they never lie on what is read or tapped', () => {
    assert.equal(downTo(WORDS, head(300), [[150, 270, 230, 310]]), 174, 'a stone beside the head, higher than it');
    assert.equal(downTo(WORDS, head(300), [[150, 290, 230, 330]]), 194, 'a little air over a stone that begins where they would end');
    assert.equal(downTo(WORDS, head(300), [[150, 320, 230, 360]]), 196, 'one that lies lower takes nothing');
    assert.equal(downTo(WORDS, head(300), [[350, 120, 380, 160]]), 196, 'nor one beside them');
    assert.equal(downTo(WORDS, head(300), [[150, 20, 230, 60]]), 196, 'nor one that lies higher than they do');
});

test('they stay at the top where they would still hang more than a head away', () => {
    assert.equal(downTo(WORDS, head(300), [[150, 242, 230, 280]]), 146, 'just a head away');
    assert.equal(downTo(WORDS, head(300), [[150, 200, 230, 240]]), 0);
    assert.equal(downTo(WORDS, head(300), [[150, 80, 230, 120]]), 0, 'a board that lies under them already');
});
