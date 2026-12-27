import test from 'node:test';
import assert from 'node:assert/strict';
import { sumParts } from '../src/games/sum-parts.js';

test('a sum is broken before its signs only; words are no sum', () => {
    assert.deepEqual(sumParts('750 + 168'), ['750', '+ 168']);
    assert.deepEqual(sumParts('12 : 3'), ['12', ': 3']);
    assert.deepEqual(sumParts('3 · ? = 9'), ['3', '· ?', '= 9']);
    assert.deepEqual(sumParts('1 m − 30 cm = ?'), ['1 m', '− 30 cm', '= ?']);
    assert.deepEqual(sumParts('− 5 + 3'), ['− 5', '+ 3']);
    assert.equal(sumParts('918'), null, 'a number alone');
    assert.equal(sumParts('Gespräch zu zweit'), null);
    assert.equal(sumParts('Wort und Artikel: der, die, das'), null, 'a colon at a word is no sign');
    assert.equal(sumParts('ja - nein'), null, 'a dash between words');
    assert.equal(sumParts('7²'), null);
    assert.equal(sumParts('Wie viel ist 3 · 4?'), null, 'a sentence with a sum in it is written as words');
    assert.deepEqual(sumParts('2 h − 30 min'), ['2 h', '− 30 min']);
});
