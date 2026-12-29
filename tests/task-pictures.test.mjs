// Tasks about a picture ("Was ist das?"): what may be asked, and that nobody gets one who cannot show it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { PICTURES } from '../src/data/pictures.js';
import { picturesFor } from '../src/tasks/language.js';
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
    for (let draw = 0; draw < 60; draw++) assert.match(newTask({ subject: 'german', grade: 1, random, only }).chapter, /^german:(?!pictureWord)/); // another task of the subject
});

test('three words: the right one, and never one that could be said of the picture, too', () => {
    const random = seeded(5), seen = new Set();
    let near = 0;
    for (let draw = 0; draw < 6000; draw++) {
        const task = newTask({ subject: 'german', grade: 2, random, only, shown: () => true }), { word, forms, group } = PICTURES.find(({ picture }) => picture === task.picture);
        assert.deepEqual([task.question, task.answer, task.chapter, task.input], ['Was ist das?', word, CHAPTER, 'choice']);
        assert.equal(new Set(task.choices).size, 3);
        const others = task.choices.filter((one) => !forms.includes(one)).map((one) => byWord.get(one));
        for (const other of others) assert.ok(other.beside && other.word[0] !== word[0] && !alike(group, other.group), `${word}: ${other.word}`);
        near += others.length ? 0 : 1;
        seen.add(taskKey(task));
    }
    assert.equal(seen.size, PICTURES.length);
    assert.ok(near > 1500 && near < 2500, 'a third of them with two words that look like it');
});

test('pictures are fetched for the classes that are asked about them', () => {
    for (const grade of [1, 2]) assert.equal(picturesFor('german', grade).length, PICTURES.length);
    for (const [subject, grade] of [['german', 3], ['math', 1], ['english', 3]]) assert.deepEqual(picturesFor(subject, grade), []);
});
