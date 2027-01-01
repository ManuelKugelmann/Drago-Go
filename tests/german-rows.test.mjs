// The rows of the German kinds about sentences, looking up and parting words: what can be worked out a second time is.
import test from 'node:test';
import assert from 'node:assert/strict';
import { FIELD_WORDS, LOOKED_UP, NEIGHBOUR_LETTERS, PARTED } from '../src/data/german-lookup.js';
import { CAPITALS, CAPITALS_WITHIN } from '../src/data/german-primary.js';
import { END_MARKS, JOINS, QUOTE_MARKS, SENTENCE_KINDS } from '../src/data/german-sentences.js';

const NTH = ['erste', 'zweite', 'dritte', 'vierte'], NOT = 'gar nicht';

test('the dictionary: one word before, two behind, and the letter named is the one that decides', () => {
    const { compare } = new Intl.Collator('de');
    for (const { word, forms: [before, ...behind], nth } of LOOKED_UP) {
        const all = [word, before, ...behind], place = NTH.indexOf(nth), letters = (from, to) => new Set(all.map((one) => one.slice(from, to).toLowerCase())).size;
        assert.ok(compare(before, word) < 0 && behind.every((one) => compare(word, one) < 0), `${all}`);
        assert.ok(!/[äöü]/.test(all.map((one) => one.slice(0, place + 1)).join('')) || place === 0, `${all}: how ä is sorted is not asked`);
        assert.deepEqual([letters(0, place), letters(place, place + 1)], [1, 4], `${all}: ${nth}`);
    }
});

test('the alphabet: next door, and what is said about it holds the answer', () => {
    for (const { word, forms: [right, ...wrong], row } of NEIGHBOUR_LETTERS) {
        const [where, letter] = word.split(' '), step = where === 'nach' ? 1 : -1, at = (one) => one.charCodeAt(0);
        assert.equal(at(right), at(letter) + step, word);
        for (const other of wrong) assert.ok(/^[A-Z]$/.test(other) && ![right, letter].includes(other), `${word}: ${other}`);
        assert.ok(row.includes(step > 0 ? `${letter}, ${right}` : `${right}, ${letter}`), `${word}: ${row}`);
    }
});

test('a parted word is still the same word, and nothing right is among the wrong ways', () => {
    const vowels = /[aeiouyäöü]/i;
    /** The rules of the spelling book, for words without a joint. */
    const allowed = (form) => { const [a, b] = form.split('-'); return a.length > 1 && b.length > 1 && [a, b].every((part) => vowels.test(part)) && /^(ch|ck|sch|ph|qu|[^aeiouyäöü])[aeiouyäöü]/i.test(b) && !/(c|s|p)$/.test(/^(h|k|ch)/.test(b) ? a : ''); };
    for (const { word, forms: [right, ...wrong], rule } of PARTED) {
        for (const form of [right, ...wrong]) if (form !== NOT) assert.equal(form.replace('-', '').toLowerCase(), word.toLowerCase(), form);
        if (right !== NOT && rule !== 'breakJoint') assert.ok(allowed(right), right);
        for (const form of wrong) if (form !== NOT && rule !== 'breakJoint') assert.ok(!allowed(form), `${word}: ${form} is right, too`);
    }
});

test('sentences: marks where they belong, gaps once, no word in two fields', () => {
    for (const { text } of END_MARKS) assert.doesNotMatch(text, /[.?!]$/, text);
    const ends = { Aussage: /\.$/, Frage: /\?$/, Aufforderung: /[!.]$/, Ausruf: /!$/ };
    for (const { text, group } of SENTENCE_KINDS) assert.match(text, ends[group], text);
    for (const { text } of [...JOINS, ...QUOTE_MARKS]) assert.equal(text.split('___').length, 2, text);
    for (const { text } of QUOTE_MARKS) assert.equal((text.match(/„/g) ?? []).length, (text.match(/“/g) ?? []).length, text);
    assert.equal(new Set(FIELD_WORDS.map(({ word }) => word)).size, FIELD_WORDS.length);
});

test('which word is written large: three words, no place the noun always has, no other word it could be found in', () => {
    const all = [...CAPITALS, ...CAPITALS_WITHIN], places = [0, 0, 0];
    for (const { text, forms: [noun, ...others] } of all) {
        const words = text.split(' ');
        assert.deepEqual([...words].sort(), [noun, ...others].sort(), text);
        assert.ok(text.indexOf(noun) === 0 || text[text.indexOf(noun) - 1] === ' ', `${text}: ${noun} begins inside another word`);
        places[words.indexOf(noun)]++;
    }
    assert.ok(Math.max(...places) < 0.6 * all.length && Math.min(...places) > 0.15 * all.length, `${places}`);
    assert.equal(new Set(all.map(({ text }) => text)).size, all.length);
});
