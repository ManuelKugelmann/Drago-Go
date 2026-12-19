// Encounter rules: the dragon joins after enough right answers; wrong answers cost nothing.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NEEDED, TRIES_PER_TASK, applyAnswer, startProgress } from '../src/encounter/progress.js';

test('the dragon joins after NEEDED right answers', () => {
    let progress = startProgress();
    for (let i = 1; i <= NEEDED; i++) {
        const result = applyAnswer(progress, true);
        progress = result.progress;
        assert.equal(result.step, i === NEEDED ? 'joined' : 'next');
    }
    assert.equal(progress.solved, NEEDED);
});

test('a wrong answer keeps what was solved and asks again', () => {
    const { progress } = applyAnswer(startProgress(), true);
    const result = applyAnswer(progress, false);
    assert.equal(result.step, 'again');
    assert.equal(result.progress.solved, 1);
});

test('after TRIES_PER_TASK misses the task is swapped, nothing is lost', () => {
    let progress = applyAnswer(startProgress(), true).progress;
    let step;
    for (let i = 0; i < TRIES_PER_TASK; i++) ({ progress, step } = applyAnswer(progress, false));
    assert.equal(step, 'swap');
    assert.deepEqual(progress, { solved: 1, tries: 0 });
});

test('a right answer resets the miss counter', () => {
    let progress = applyAnswer(startProgress(), false).progress;
    progress = applyAnswer(progress, true).progress;
    assert.equal(applyAnswer(progress, false).step, 'again');
});
