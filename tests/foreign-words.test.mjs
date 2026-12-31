// The foreign words of classes 8 to 13: each stands once, each meaning leads back to one word, and what may be mistaken for it never stands beside it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { FOREIGN_MORE } from '../src/data/foreignWords.js';
import { FOREIGN_WORDS, FOREIGN_ALIKE } from '../src/data/german-secondary.js';

const FORTH = [...FOREIGN_WORDS, ...FOREIGN_MORE.filter(({ set }) => !set)], BACK = FOREIGN_MORE.filter(({ set }) => set === 'back');

test('every foreign word stands once and has a meaning of its own', () => {
    assert.equal(new Set(FORTH.map(({ word }) => word)).size, FORTH.length);
    assert.equal(new Set(FORTH.map(({ forms }) => forms[0])).size, FORTH.length);
    assert.equal(BACK.length, FORTH.length);
});

test('the way back: three different words of the same sort, none of them for an older class or close in meaning', () => {
    const known = new Map(FORTH.map((row) => [row.word, row])), large = (word) => /^[A-ZÄÖÜ]/.test(word), isVerb = (word) => !large(word) && word.endsWith('ieren');
    for (const { word, from, forms } of BACK) {
        assert.equal(known.get(forms[0]).forms[0], word);
        assert.equal(new Set(forms).size, 3, word);
        for (const other of forms.slice(1)) {
            assert.ok((known.get(other).from ?? 1) <= (from ?? 1), `${word}: ${other} is for older ones`);
            assert.ok(large(other) === large(forms[0]) && isVerb(other) === isVerb(forms[0]), `${word}: ${other}`);
            assert.ok(!FOREIGN_ALIKE.some((names) => names.includes(other) && names.includes(forms[0])), `${word}: ${other}`);
        }
    }
});
