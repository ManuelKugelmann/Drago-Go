// What classes 1 and 2 hear in words (src/data/tasks/sounds.js): one answer is right, the others are clearly not, and nothing is asked that could be said in two ways.
import test from 'node:test';
import assert from 'node:assert/strict';
import { PICTURES } from '../src/data/pictures.js';
import { SYLLABLES, VOWELS } from '../src/data/german-primary.js';
import { ALSO_CALLED } from '../src/data/lessonWords.js';
import { PICTURE_SOUNDS, syllablesBack, vowelsBack } from '../src/data/tasks/sounds.js';
import { newTask } from '../src/tasks/tasks.js';
import { seeded } from './seeded.mjs';

const ALIKE = ['bp', 'dt', 'gkc', 'fvw', 'sz', 'mn', 'eä']; // sounds a child may take for each other
const taken = (one, other) => ALIKE.some((sounds) => sounds.includes(one.toLowerCase()) && sounds.includes(other.toLowerCase()));
const about = (start) => PICTURE_SOUNDS.filter(({ asks }) => asks.startsWith(start));

test('a sound is only asked where the letter is what one hears, and never beside one that sounds nearly the same', () => {
    for (const [start, item] of [...about('Womit fängt').map((one) => [true, one]), ...about('Womit hört').map((one) => [false, one])]) {
        const { word, forms: [right, ...wrong] } = item;
        assert.equal(right, start ? word[0] : word.at(-1));
        assert.ok(start ? !/^(Sch|St|Sp|Pf|Ei|Eu|Au|Ch|Qu|V)/.test(word) : !/([bdgrz]|ch|ck|ei|ie|h)$/.test(word), word);
        for (const letter of wrong) assert.ok(!(start && taken(right, letter)) && !(!start && right !== 's' && taken(right, letter) && !'mn'.includes(letter)), `${word}: ${letter}`);
        if (start) for (const letter of wrong) assert.ok(!ALSO_CALLED[word]?.includes(letter), `${word} could be called something with ${letter}`);
    }
});

test('syllables: as many as there are vowel sounds; a rhyme ends as the word does, the others do not', () => {
    const vowels = (text) => text.match(/ei|eu|au|äu|aa|ee|ie|[aeiouäöü]/gi).length;
    for (const { word, parts, forms: [right] } of about('Wie viele')) {
        assert.equal(parts.replaceAll('-', '').toLowerCase(), word.toLowerCase());
        assert.equal(Number(right), vowels(word), word);
        for (const part of parts.split('-')) assert.equal(vowels(part), 1, parts);
    }
    const tail = (word) => word.toLowerCase().replace(/^[^aeiouäöü]*/, '');
    const PURE = { Haus: 'aus', Baum: 'aum', Ball: 'all', Brot: 'ot', Butter: 'utter', Ei: 'ei', Saft: 'aft', Zitrone: 'one', Pilz: 'ilz', Pfanne: 'anne', Waage: 'age', Glocke: 'ocke', Nest: 'est', Rad: 'ad', Bank: 'ank', Brücke: 'ücke', Leiter: 'eiter', Zaun: 'aun', Uhr: 'ur', Kartoffel: 'offel', Bücher: 'ücher', Rutsche: 'utsche', Gras: 'as', Pfeil: 'eil' };
    for (const { word, forms: [right, ...wrong] } of about('Was reimt')) {
        assert.ok(right.endsWith(PURE[word]), `${word}: ${right}`);
        for (const other of wrong) assert.ok(!other.toLowerCase().endsWith(PURE[word]) && tail(other) !== tail(word), `${word}: ${other}`);
    }
});

test('only things that have one name for everybody are asked about', () => {
    for (const { word } of PICTURE_SOUNDS) assert.ok(PICTURES.find((one) => one.word === word).clear, word);
});

test('the other way round: one of the three words has that vowel, or so many syllables', () => {
    const vowel = new Map(VOWELS.map(({ word, forms }) => [word, forms[0]])), many = new Map(SYLLABLES.map(({ word, forms }) => [word, forms[0]]));
    for (const { vowel: asked, forms } of vowelsBack(VOWELS)) assert.deepEqual([vowel.get(forms[0]), new Set(forms.map((word) => vowel.get(word))).size], [asked, 3]);
    for (const { many: asked, forms } of syllablesBack(SYLLABLES)) assert.deepEqual([many.get(forms[0]), new Set(forms.map((word) => many.get(word))).size], [asked[0], 3]);
});

test('class 1 gets all four questions about a picture, each with a help that names the thing, but not the answer', () => {
    const random = seeded(4), only = { id: 'german:pictureSound', subject: 'german', kind: 'pictureSound' }, asked = new Set(), all = new Set();
    for (let draw = 0; draw < 2500; draw++) {
        const task = newTask({ subject: 'german', grade: 1 + (draw % 2), random, only, shown: () => true }), item = PICTURE_SOUNDS.find(({ picture, asks }) => picture === task.picture && asks === task.question);
        assert.deepEqual([task.answer, [...task.choices].sort()], [item.forms[0], [...item.forms].sort()]);
        assert.ok(task.hint.startsWith(item.says) && task.why.startsWith(item.says) && !/\{|undefined/.test(task.hint + task.why), task.hint);
        assert.ok(task.why.length <= 110 && task.hint.length <= 85, task.why);
        asked.add(task.question);
        all.add(task.question + task.picture);
    }
    assert.equal(asked.size, 4);
    assert.equal(all.size, PICTURE_SOUNDS.length);
});
