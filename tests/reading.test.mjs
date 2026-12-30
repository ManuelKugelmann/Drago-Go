// The chapter "Texte verstehen" (src/data/reading.js, src/lessons/scripts/reading.js): where there are stories for it, and what its short texts say.
import test from 'node:test';
import assert from 'node:assert/strict';
import { BETWEEN, FOUND, READING_FROM, READING_STEPS } from '../src/data/reading.js';
import { GAMES } from '../src/games/games.js';
import { storiesFor } from '../src/games/story/rules.js';
import { isReading, linesOf, readExamples, stepsOf } from '../src/lessons/lines.js';
import { chapterOf, readingChapter } from '../src/tasks/chapters.js';
import { seeded } from './seeded.mjs';

const GRADES = Array.from({ length: 13 }, (_, i) => i + 1), LANGUAGES = Object.keys(READING_FROM), told = { rightIn: () => 0, stageOf: () => 'can', closed: [], isWeak: () => false };

test('every class that has the chapter has stories to practise it with, as the game itself says', () => {
    const { fromGrade, fromGradeFor } = GAMES.find(({ id }) => id === 'story');
    for (const subject of LANGUAGES) for (const grade of GRADES) {
        const chapter = readingChapter(subject, grade);
        assert.equal(Boolean(chapter), grade >= (fromGradeFor[subject] ?? fromGrade), `${subject} ${grade}`);
        if (chapter) assert.ok(storiesFor(subject, grade).length >= 3 && chapterOf(chapter.id, grade), `${subject} ${grade}`);
    }
    assert.equal(readingChapter('math', 5), null);
});

test('it is the first line of a language, once, and maths has none', () => {
    for (const subject of LANGUAGES) for (const grade of GRADES) {
        const lines = linesOf(subject, grade, told), reading = lines.filter(({ chapter }) => isReading(chapter));
        assert.equal(reading.length, lines.length && grade >= READING_FROM[subject] ? 1 : 0, `${subject} ${grade}`);
        if (reading.length) assert.equal(lines[0], reading[0]);
    }
    assert.ok(!linesOf('math', 4, told).some(({ chapter }) => isReading(chapter)));
});

test('its page explains it in short steps and shows two texts', () => {
    for (const steps of Object.values(READING_STEPS)) for (const step of steps) assert.ok(step.length <= 120, step);
    for (const subject of LANGUAGES) for (const grade of [3, 9]) {
        const chapter = readingChapter(subject, grade), examples = readExamples(chapter, grade, seeded(grade));
        assert.ok(stepsOf(chapter, grade).length >= 3);
        assert.equal(new Set(examples.map(({ text }) => text)).size, 2);
        for (const { answer, why } of examples) assert.ok(answer && !/undefined/.test(why));
    }
});

test('the small word stands in the second sentence, and every text is short', () => {
    for (const { text, ask, word, others, means, answer, wrong } of Object.values(FOUND).flat()) {
        const [, second, more] = text.split(/(?<=\.) /);
        assert.ok(second && !more && text.length <= 60, text);
        assert.ok(second.split(/[ .]/).includes(word), `${text}: ${word}`);
        assert.ok(new Set([means, ...others]).size === 3 && new Set([answer, ...wrong]).size === 3 && ask.endsWith('?'), text);
    }
    for (const { text, does, answer, wrong } of BETWEEN) {
        assert.ok(text.length <= 60, text);
        for (const choices of [[answer, ...wrong], [does.answer, ...does.wrong]]) assert.ok(new Set(choices).size === 3 && choices.every((one) => one.length <= 20), choices.join());
    }
});
