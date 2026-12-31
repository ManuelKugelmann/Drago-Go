// Tasks about a picture ("Was ist das?"): what may be asked, and that nobody gets one who cannot show it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { PICTURES, PICTURES_ENGLISH, PICTURES_ITALIAN, PICTURE_SENTENCES, SENTENCES_ENGLISH, SENTENCES_ITALIAN } from '../src/data/pictures.js';
import { picturesFor } from '../src/tasks/language.js';
import { NOUNS } from '../src/data/words.js';
import { newTask, taskKey } from '../src/tasks/tasks.js';
import { seeded } from './seeded.mjs';

const CHAPTER = 'german:pictureWord', only = { id: CHAPTER, subject: 'german', kind: 'pictureWord' };
const alike = (one, other) => [...one].some((each) => other.includes(each)); // groups
const byWord = new Map(PICTURES.map((one) => [one.word, one]));

test('every picture is a file, every word stands for one of them, and looks like the words beside it', () => {
    assert.equal(byWord.size, PICTURES.length);
    assert.equal(new Set(PICTURES.map(({ picture }) => picture)).size, PICTURES.length);
    for (const { picture, word, forms: [, ...like], says } of PICTURES) {
        assert.ok(existsSync(new URL(`../public/art/${picture}.webp`, import.meta.url)), picture);
        assert.match(says, new RegExp(`^Das (ist|sind) (ein |eine )?${word}\\.$`));
        for (const other of like) {
            assert.ok(!alike(byWord.get(other)?.group ?? '', byWord.get(word).group), `${word}, ${other}: could be taken for each other`);
            const letters = [...other.toLowerCase()].filter((letter) => word.toLowerCase().includes(letter)).length;
            assert.ok(letters >= 2 || other[0] === word[0], `${other} looks nothing like ${word}`);
        }
    }
});

test('a task about a picture is only drawn where it can be shown, and only about a picture that is there', () => {
    const random = seeded(3), there = ['goods/apple', 'things/pot'];
    for (let draw = 0; draw < 3000; draw++) assert.ok(!('picture' in newTask({ subject: 'german', grade: 1 + (draw % 2), random })));
    const shown = new Set(Array.from({ length: 800 }, () => newTask({ subject: 'german', grade: 1, random, shown: (art) => there.includes(art) }).picture));
    assert.deepEqual([...shown].filter(Boolean).sort(), there);
    for (let draw = 0; draw < 60; draw++) assert.match(newTask({ subject: 'german', grade: 1, random, only }).chapter, /^german:(?!picture)/); // another task of the subject
});

test('three words: the right one, and never one that could be said of the picture, too', () => {
    const random = seeded(5), seen = new Set();
    let near = 0;
    for (let draw = 0; draw < 6000; draw++) {
        const task = newTask({ subject: 'german', grade: 2, random, only, shown: () => true }), { word, forms, group } = PICTURES.find(({ picture }) => picture === task.picture);
        assert.deepEqual([task.question, task.answer, task.chapter, task.input], ['Was ist das?', word, CHAPTER, 'choice']);
        assert.equal(new Set(task.choices).size, 3);
        const others = task.choices.filter((one) => !forms.includes(one)).map((one) => byWord.get(one));
        for (const other of others) assert.ok(other.beside && !alike(group, other.group), `${word}: ${other.word}`);
        near += others.length ? 0 : 1;
        seen.add(taskKey(task));
    }
    assert.equal(seen.size, PICTURES.length);
    assert.ok(near > 1500 && near < 2500, 'a third of them with two words that look like it');
});

test('class 1 meets no word that is for class 2, neither as the answer nor beside it', () => {
    const random = seeded(11), later = new Set(PICTURES.filter(({ from }) => from > 1).map(({ word }) => word)), seen = new Set();
    assert.ok(later.size > 9);
    for (let draw = 0; draw < 4000; draw++) {
        const task = newTask({ subject: 'german', grade: 1, random, only, shown: () => true });
        for (const word of task.choices) assert.ok(!later.has(word), word);
        seen.add(task.answer);
    }
    assert.equal(seen.size, PICTURES.length - later.size);
});

test('sentences about a picture: one word makes it true, and the whole sentence is said after a miss', () => {
    const random = seeded(6), about = { id: 'german:pictureSentence', subject: 'german', kind: 'pictureSentence' }, seen = [new Set(), new Set()];
    for (let draw = 0; draw < 4000; draw++) {
        const task = newTask({ subject: 'german', grade: 1 + (draw % 2), random, only: about, shown: () => true }), { text, forms } = PICTURE_SENTENCES.find((one) => task.question === `Was stimmt?  ${one.text}`);
        assert.deepEqual([task.answer, [...task.choices].sort()], [forms[0], [...forms].sort()]);
        assert.ok(task.why.includes(`„${text.replace('___', forms[0])}“`), task.why);
        assert.ok(text.length <= 28, `short enough for class 1: ${text}`);
        seen[draw % 2].add(task.question);
    }
    assert.deepEqual(seen.map(({ size }) => size), [PICTURE_SENTENCES.filter(({ from }) => !from).length, PICTURE_SENTENCES.length]);
});

test('English and Italian: a word of its own for every picture, with what it means after a miss', () => {
    for (const [subject, kind, list, question] of [['english', 'englishPicture', PICTURES_ENGLISH, 'What is this?'], ['italian', 'italianPicture', PICTURES_ITALIAN, 'Che cos’è?']]) {
        const random = seeded(9), about = { id: `${subject}:${kind}`, subject, kind }, seen = [new Set(), new Set()];
        assert.equal(new Set(list.map(({ word }) => word)).size, list.length);
        for (const { word, german } of list) assert.ok(byWord.has(german) && word.toLowerCase() !== german.toLowerCase(), word);
        for (let draw = 0; draw < 3000; draw++) {
            const task = newTask({ subject, grade: 3 + (draw % 2), random, only: about, shown: () => true }), item = list.find(({ picture }) => picture === task.picture), others = task.choices.filter((one) => one !== item.word).map((one) => list.find(({ word }) => word === one));
            assert.deepEqual([task.question, task.answer, others.length], [question, item.word, 2]);
            assert.equal(task.hint, `Auf Deutsch ist das: ${item.german}.`);
            assert.ok(task.why.startsWith(`${item.word} = ${item.german}. Die anderen: `) && task.why.length <= 125, task.why);
            for (const other of others) assert.ok(task.why.includes(`${other.word} = ${other.german}`) && other.beside && !alike(item.group, other.group));
            seen[draw % 2].add(task.answer);
        }
        assert.deepEqual(seen.map(({ size }) => size), [list.filter(({ from }) => !from).length, list.length]);
    }
});

test('every thing that is one has an article that fits what is said of it', () => {
    for (const { word, article, says } of PICTURES) {
        assert.equal(article === null, says.startsWith('Das sind'), word);
        if (/ ein /.test(says)) assert.ok(['der', 'das'].includes(article), word);
        if (/ eine /.test(says)) assert.equal(article, 'die', word);
        const noun = NOUNS.find(({ de }) => de === word);
        if (noun) assert.equal(article, noun.article, word);
    }
});

test('English and Italian sentences: the German one with its gap helps, the whole one comes after a miss', () => {
    for (const [subject, kind, list] of [['english', 'englishSentence', SENTENCES_ENGLISH], ['italian', 'italianSentence', SENTENCES_ITALIAN]]) {
        const random = seeded(2), about = { id: `${subject}:${kind}`, subject, kind }, seen = new Set();
        for (let draw = 0; draw < 1500; draw++) {
            const task = newTask({ subject, grade: 4, random, only: about, shown: () => true }), item = list.find(({ text }) => task.question.endsWith(`?  ${text}`));
            assert.deepEqual([task.answer, [...task.choices].sort(), task.picture], [item.forms[0], [...item.forms].sort(), item.picture]);
            assert.equal(task.hint, `Auf Deutsch: ${item.open}`);
            assert.equal(task.why, `„${item.text.replace('___', item.forms[0])}“ heißt: ${item.german}`);
            seen.add(task.question);
        }
        assert.equal(seen.size, list.length);
    }
});

test('pictures are fetched for the classes that are asked about them', () => {
    for (const grade of [1, 2]) assert.deepEqual([...new Set(picturesFor('german', grade))].sort(), PICTURES.map(({ picture }) => picture).sort());
    assert.equal(picturesFor('english', 3).length, PICTURES_ENGLISH.length);
    for (const [subject, grade] of [['german', 3], ['math', 1], ['english', 5]]) assert.deepEqual(picturesFor(subject, grade), []);
});
