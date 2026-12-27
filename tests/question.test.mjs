// Questions as they are shown (src/tasks/question.js).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { questionText } from '../src/tasks/question.js';

test('a gap stays with the word behind it, a sum with its question mark', () => {
    assert.equal(questionText({ input: 'choice', question: 'der, die oder das? ___ Eis' }), 'der, die oder das? ___\u00a0Eis');
    assert.equal(questionText({ input: 'choice', question: 'Wie heißt das Wort: Ha___' }), 'Wie heißt das Wort: Ha___');
    assert.equal(questionText({ input: 'number', question: '7 · 8' }), '7 · 8 =\u00a0?');
});

test('what is asked and the sentence it is about have a line each', () => {
    assert.equal(questionText({ input: 'choice', question: 'Was passt?  Mia ___ das Tor. (treffen)' }), 'Was passt?\nMia ___\u00a0das Tor. (treffen)');
    assert.equal(questionText({ input: 'choice', question: 'Welches Wort ist ein Nomen?' }), 'Welches Wort ist ein Nomen?');
});
