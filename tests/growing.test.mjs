import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { GROWING, HELP, OPENING_WORKS } from '../src/data/growing.js';
import { NATURE, bandsOf } from '../src/data/nature.js';
import { NATURE_SUBJECT } from '../src/data/natureLessons.js';
import { SAYS, isQuiet, linesOf, nextNew, openingQuestion, quietLines, quietQuestions, stepsOf } from '../src/lessons/lines.js';
import { chaptersOf } from '../src/tasks/chapters.js';
import { setSchool } from '../src/tasks/school.js';
import { seeded } from './seeded.mjs';

const PARTS = Object.entries(GROWING).flatMap(([kind, { primary, older }]) => [[`${kind} primary`, primary], [`${kind} older`, older]]).filter(([, part]) => part);

test('every chapter on growing up is there in short steps and ends with where to get help', () => {
    for (let grade = 1; grade <= 13; grade++) for (const { chapter, state, lamps } of quietLines(grade)) {
        assert.ok(isQuiet(chapter) && SAYS[state] && lamps === null);
        const steps = stepsOf(chapter, grade);
        assert.deepEqual(steps.slice(-2), HELP);
        assert.ok(steps.every((step) => step.length <= 120 && /[.!?]$/.test(step)), steps.map((step) => step.length).join());
    }
    assert.match(HELP.join(' '), /116\u00a0111/);
});

test('the one that protects children is open for all of them, the others open with a question, for good; adults read them all', () => {
    const at = (grade, opened) => quietLines(grade, opened).map(({ chapter, state }) => `${chapter.kind} ${state}`);
    assert.deepEqual(at(1), ['mine read', 'taller shut', 'baby shut']);
    assert.deepEqual(at(8), ['mine read', 'taller shut', 'baby shut', 'grown shut']);
    assert.deepEqual(at(8, ['baby']), ['mine read', 'taller shut', 'baby read', 'grown shut']);
    setSchool('adult');
    assert.deepEqual(at(9), ['taller read', 'baby read', 'grown read']);
    setSchool(null);
});

test('what opens one is a question about nature of the class the chapter is for, or of a higher one the child is in, with four answers', () => {
    const chapter = (kind) => quietLines(13).find((line) => line.chapter.kind === kind).chapter;
    const from = (band) => new Set(OPENING_WORKS.flatMap((work) => Object.entries(bandsOf(work)).filter(([, [first, last]]) => band >= first && band <= last).flatMap(([name]) => NATURE[work][name].map(([question]) => question))));
    for (const [kind, grade, asked] of [['taller', 1, 3], ['baby', 4, 4], ['baby', 5, 5], ['grown', 5, 8], ['grown', 12, 12]]) {
        const random = seeded(grade), seen = [], pool = from(asked), all = Array.from({ length: 12 }, () => openingQuestion(chapter(kind), grade, random, seen));
        assert.ok(all.every(({ question, answer, choices }) => pool.has(question) && choices.length === 4 && choices.includes(answer)), `${kind} ${grade}`);
        assert.equal(new Set(all.map(({ question }) => question)).size, 12, 'another one every time');
    }
});

test('a question has one right answer, three other ones and a reason, all of them short', () => {
    for (const [name, { asks }] of PARTS) {
        assert.ok(asks.length >= 5, name);
        assert.equal(new Set(asks.map(([question]) => question)).size, asks.length, name);
        for (const [question, right, wrong, why] of asks) {
            assert.ok(question.length <= 70 && question.endsWith('?'), question);
            assert.equal(new Set([right, ...wrong]).size, 4, question);
            assert.ok([right, ...wrong].every((one) => one.length <= 30), question);
            assert.ok(why.length <= 90 && why.endsWith('.'), why);
        }
    }
});

test('they come in another order every time, with all their answers', () => {
    const [{ chapter }] = quietLines(13), one = quietQuestions(chapter, 3, seeded(1)), other = quietQuestions(chapter, 3, seeded(2));
    assert.equal(one.length, GROWING.mine.primary.asks.length);
    assert.notDeepEqual(one, other);
    assert.ok(one.every(({ answer, choices }) => choices.length === 4 && choices.includes(answer)));
});

test('nobody offers them, and no dragon, garden or game asks one of them', () => {
    assert.equal(nextNew(quietLines(13)), null);
    assert.ok(!chaptersOf(NATURE_SUBJECT, 3).some(isQuiet));
    assert.ok(!linesOf(NATURE_SUBJECT, 3, { rightIn: () => 0, stageOf: () => 'now', closed: [], isWeak: () => false }).some(({ chapter }) => isQuiet(chapter)));
    const asked = new Set(Object.values(NATURE).flatMap((bands) => Object.values(bands).flat()).map(([question]) => question));
    for (const [, { asks }] of PARTS) for (const [question] of asks) assert.ok(!asked.has(question), question);
    const src = new URL('../src/', import.meta.url), users = readdirSync(src, { recursive: true }).filter((name) => name.endsWith('.js') && /from '[^']*growing\.js'/.test(readFileSync(new URL(name.replaceAll('\\', '/'), src), 'utf8')));
    assert.deepEqual(users.map((name) => name.replaceAll('\\', '/')).sort(), ['dev/question-lists.js', 'lessons/lessons.js', 'lessons/lines.js']);
    assert.doesNotMatch(readFileSync(new URL('lessons/quiet.js', src), 'utf8'), /emit\(|save\(|storage\//);
});
