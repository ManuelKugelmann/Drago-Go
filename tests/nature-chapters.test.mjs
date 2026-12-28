import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { NATURE } from '../src/data/nature.js';
import { NATURE_CHAPTERS, NATURE_SUBJECT } from '../src/data/natureLessons.js';
import { SAYS, examplesOf, linesOf, natureName, stepsOf } from '../src/lessons/lines.js';
import { chaptersOf } from '../src/tasks/chapters.js';
import { drawable, natureChapter, natureQuestion } from '../src/tasks/nature.js';
import { NATURE_THINGS, ROOMS } from '../src/data/base.js';
import { check, newTask, remembered } from '../src/tasks/tasks.js';
import { seeded } from './seeded.mjs';

const GRADES = Array.from({ length: 13 }, (_, index) => index + 1);

test('every list of questions about nature belongs to exactly one chapter', () => {
    assert.deepEqual(Object.values(NATURE_CHAPTERS).flatMap(({ works }) => works).sort(), Object.keys(NATURE).sort());
});

test('a chapter has a short name and is explained in short steps, for younger and for older children', () => {
    for (const grade of GRADES) for (const chapter of chaptersOf(NATURE_SUBJECT, grade)) {
        assert.ok(chapter.name.length <= 32, chapter.name);
        const steps = stepsOf(chapter, grade);
        assert.ok(steps.length >= 1 && steps.length <= 3 && steps.every((step) => step.length <= 120 && /[.!?]$/.test(step)), `${chapter.id} ${steps.map((step) => step.length)}`);
    }
    assert.notDeepEqual(stepsOf(chaptersOf(NATURE_SUBJECT, 4)[0], 4), stepsOf(chaptersOf(NATURE_SUBJECT, 5)[0], 5));
    assert.deepEqual([natureName(4), natureName(5)], ['Sachkunde', 'Natur und Technik']);
});

test('its tasks are of its own lists, with the right answer among two to four, and not the same again at once', () => {
    for (const grade of GRADES) for (const chapter of chaptersOf(NATURE_SUBJECT, grade)) {
        const random = seeded(grade * 7 + chapter.id.length), only = drawable(chapter), own = NATURE_CHAPTERS[chapter.kind].works.flatMap((work) => Object.values(NATURE[work]).flat().map(([question]) => question));
        let recent = [];
        for (let n = 0; n < 6; n++) {
            const task = newTask({ grade, random, only, recent });
            recent = remembered(recent, task);
            assert.ok(own.includes(task.question), task.question);
            assert.equal(task.chapter, chapter.id);
            assert.ok(task.choices.length >= 2 && task.choices.length <= 4 && check(task, task.answer) && task.why);
        }
        assert.ok(new Set(recent).size >= 5, chapter.id);
        assert.equal(examplesOf(() => newTask({ grade, random, only })).length, 2);
    }
});

test('a question asked at a bed or beside the egg says which chapter it is of', () => {
    assert.equal(natureQuestion({ work: 'minerals', grade: 3, random: seeded(1) }).chapter, 'nature:stones');
    assert.equal(natureQuestion({ work: 'clear', grade: 3, random: seeded(1) }).chapter, 'nature:soil');
});

test('chapters of the other subjects are as they were', () => {
    const chapter = chaptersOf('math', 3)[0];
    assert.equal(drawable(chapter), chapter);
});

test('the lines of the book about nature say how far a chapter is', () => {
    const lines = linesOf(NATURE_SUBJECT, 3, { rightIn: (id) => (id === 'nature:water' ? 20 : 0), stageOf: () => 'now', closed: [], isWeak: (id) => id === 'nature:bees' });
    assert.deepEqual(['nature:water', 'nature:bees', 'nature:pond'].map((id) => SAYS[lines.find(({ chapter }) => chapter.id === id).state]), ['geschafft', 'nochmal üben', 'zum Üben']);
});

test('what stands in a cavern out of nature makes a dragon ask about just that', () => {
    const there = ROOMS.map(({ nature }) => nature).filter(Boolean);
    assert.ok(there.length >= 8);
    for (const kind of [...there, 'water']) for (const grade of [1, 4, 7]) {
        const random = seeded(grade), own = NATURE_CHAPTERS[kind].works.flatMap((work) => Object.values(NATURE[work]).flat().map(([question]) => question));
        for (let i = 0; i < 20; i++) assert.ok(own.includes(newTask({ subject: 'math', grade, random, only: natureChapter(kind) }).question), kind);
    }
    for (const kind of there) assert.ok(existsSync(new URL(`../public/art/${NATURE_THINGS[kind]}.webp`, import.meta.url)), kind);
});
