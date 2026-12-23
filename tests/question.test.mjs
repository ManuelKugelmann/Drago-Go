// Questions as they are shown (src/tasks/question.js).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { questionText } from '../src/tasks/question.js';

test('a gap stays with the word behind it, a sum with its question mark', () => {
    assert.equal(questionText({ input: 'choice', question: 'der, die oder das? ___ Eis' }), 'der, die oder das? ___\u00a0Eis');
    assert.equal(questionText({ input: 'choice', question: 'Wie heißt das Wort: Ha___' }), 'Wie heißt das Wort: Ha___');
    assert.equal(questionText({ input: 'number', question: '7 · 8' }), '7 · 8 =\u00a0?');
});
