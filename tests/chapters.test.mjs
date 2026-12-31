// Chapters of the school year: tasks of just one, how full they are, which words are open (src/tasks/chapters.js, units.js, src/storage/chapters-value.js, src/lessons/lines.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from './seeded.mjs';
import { MORE_WORDS } from '../src/data/english.js';
import { THEMES_ITALIAN } from '../src/data/italianThemes.js';
import { GAME_CHAPTERS, LESSONS } from '../src/data/lessons.js';
import { KIND_NAMES } from '../src/data/topics.js';
import { UNITS } from '../src/data/units.js';
import { ADJECTIVES, NOUNS, VERBS } from '../src/data/words.js';
import { KITCHEN_BY_GRADE, orderChapter } from '../src/data/kitchen.js';
import { TRIO_BY_GRADE } from '../src/data/trio.js';
import { GAMES } from '../src/games/games.js';
import { newRound as newPairs } from '../src/games/compare/rules.js';
import { RUN, newBoard } from '../src/games/gems/stones.js';
import { chapterOf as chapterOfTunnel, newRound as newTunnels } from '../src/games/maze/rules.js';
import { chapterOf as chapterOfSum, newRound as newSudokus } from '../src/games/sudoku/rules.js';
import { SAYS, examplesOf, linesOf, stepsOf, wordsOf } from '../src/lessons/lines.js';
import { chaptersState, withRight, wordsForTasks } from '../src/storage/chapters-value.js';
import { FULL, LAMPS, chapterOf, chaptersOf, everySecond, lampsOf, openUnits } from '../src/tasks/chapters.js';
import { newTask } from '../src/tasks/tasks.js';
import { isWords, unitsOf } from '../src/tasks/units.js';

const SUBJECTS = ['math', 'german', 'english', 'italian'], GRADES = Array.from({ length: 13 }, (_, i) => i + 1);
const everyChapter = SUBJECTS.flatMap((subject) => GRADES.flatMap((grade) => chaptersOf(subject, grade).map((chapter) => ({ grade, chapter }))));

test('a chapter asks its own tasks and nothing else, whatever the dragon likes', () => {
    for (const { grade, chapter } of everyChapter) {
        const random = seeded(grade * 7 + chapter.id.length);
        for (let n = 0; n < 12; n++) assert.equal(newTask({ subject: SUBJECTS[n % 4], grade, random, closed: wordsForTasks({ grade, right: {} }, 0), only: chapter, shown: () => true }).chapter, chapter.id, `grade ${grade}`);
    }
});

test('every task says which chapter it belongs to', () => {
    for (const subject of SUBJECTS) for (const grade of GRADES) {
        const random = seeded(grade + 100);
        for (let n = 0; n < 150; n++) assert.match(newTask({ subject, grade, random }).chapter, /^(math|german|english|italian):(unit:)?[\w-]+$/, `${subject} ${grade}`);
    }
});

test('the chapters of a grade have names of their own and something to teach', () => {
    for (const { grade, chapter } of everyChapter) {
        assert.ok(chapter.name, `${chapter.id} in grade ${grade}`);
        if (chapter.words) assert.ok(wordsOf(chapter).length >= 3 && wordsOf(chapter).every(({ de, other }) => de && other), chapter.id);
        else assert.ok(stepsOf(chapter).length, chapter.id);
    }
    for (const subject of SUBJECTS) for (const grade of GRADES) { const ids = chaptersOf(subject, grade).map(({ id }) => id); assert.equal(new Set(ids).size, ids.length); }
});

test('there are lessons for every kind of task, in short steps', () => {
    const kinds = Object.keys(KIND_NAMES).filter((kind) => !isWords(kind));
    assert.deepEqual(Object.keys(LESSONS).sort(), kinds.sort());
    for (const [kind, steps] of Object.entries(LESSONS)) assert.ok(steps.length >= 1 && steps.length <= 3 && steps.every((step) => step.length <= 120), kind);
});

test('every word is in exactly one chapter', () => {
    const first = UNITS.flatMap(({ words }) => words), later = GRADES.filter((grade) => grade >= 5).flatMap((grade) => unitsOf('english', grade)).flatMap(({ words }) => words);
    assert.deepEqual([...first].sort(), [...NOUNS, ...VERBS, ...ADJECTIVES].map(({ de }) => de).sort());
    assert.deepEqual([...later].sort(), MORE_WORDS.flat().map(({ de }) => de).sort());
    const italian = unitsOf('italian', 13).flatMap(({ words }) => words), themes = THEMES_ITALIAN.flatMap(({ words }) => words.map(({ de }) => de));
    assert.deepEqual([...italian].sort(), [...first, ...themes].sort());
    assert.equal(new Set(italian).size, italian.length);
});

test('lamps light up with right answers, the last one when the chapter is full', () => {
    assert.deepEqual([0, 1, FULL - 1, FULL].map(lampsOf), [0, 1, LAMPS - 1, LAMPS]);
    let state = chaptersState(null, 3);
    for (let n = 0; n < FULL + 5; n++) state = withRight(state, 'math:times');
    assert.equal(state.right['math:times'], FULL);
    assert.deepEqual(chaptersState(state, 3), state);
    assert.deepEqual(chaptersState(state, 4), { grade: 4, right: {}, weak: {}, facts: {}, known: [] }, 'a new school year begins with empty lamps');
    assert.deepEqual(chaptersState({ grade: 3, right: { a: 'x', b: 2 } }, 3).right, { b: 2 });
});

test('chapters of words open with the school year, and when those before are full', () => {
    const units = unitsOf('english', 3);
    assert.equal(openUnits(units, {}, 0), 1);
    assert.equal(openUnits(units, {}, 1), units.length);
    assert.equal(openUnits(units, { [units[0].id]: FULL }, 0), 2);
    const told = wordsForTasks({ grade: 3, right: {} }, 0);
    assert.ok(!told.includes(units[0].id) && told.includes(`+${units[0].id}`) && told.includes(units[1].id));
    assert.ok(!told.some((id) => id.startsWith('italian')), 'all words of Italian are open');
});

test('closed words are not asked, and those the child is at come often', () => {
    const random = seeded(5), closed = wordsForTasks({ grade: 3, right: {} }, 0), shut = new Set(closed), count = {};
    for (let n = 0; n < 600; n++) { const { chapter } = newTask({ subject: 'english', grade: 3, random, closed }); count[chapter] = (count[chapter] ?? 0) + 1; assert.ok(!shut.has(chapter), chapter); }
    const [first] = unitsOf('english', 4), at = wordsForTasks({ grade: 4, right: {} }, 0), words = [];
    for (let n = 0; n < 600; n++) { const { chapter } = newTask({ subject: 'english', grade: 4, random, closed: at }); if (chapter.includes(':unit:')) words.push(chapter); }
    const share = words.filter((id) => id === first.id).length / words.length;
    assert.ok(share > 0.4 && share < 0.65, `${share}`);
});

test('the lines of the exercise book say how far a chapter is', () => {
    const right = { 'math:times': FULL }, grade = 3, closed = wordsForTasks({ grade, right }, 0);
    const lines = (subject) => linesOf(subject, grade, { rightIn: (id) => right[id] ?? 0, stageOf: () => 'now', closed, isWeak: () => false });
    for (const subject of SUBJECTS) for (const { state } of lines(subject)) assert.ok(state in SAYS, state);
    assert.equal(lines('math').find(({ chapter }) => chapter.id === 'math:times').state, 'full');
    const words = lines('english').filter(({ chapter }) => chapter.words);
    assert.deepEqual([words[0].state, words[1].state], ['now', 'not']);
});

test('what the class has not come to yet stands at the end of the book, all else in the order of the year', () => {
    for (const grade of GRADES) {
        const ids = chaptersOf('math', grade).map(({ id }) => id), later = ids.filter((id, i) => i % 3 === 0), topicOf = new Map(chaptersOf('math', grade).map(({ id, topic }) => [topic, id]));
        const lines = linesOf('math', grade, { rightIn: () => 0, stageOf: (topic) => (later.includes(topicOf.get(topic)) ? 'not' : 'now'), closed: [], isWeak: () => false });
        const open = lines.filter(({ state }) => state !== 'not').map(({ chapter }) => chapter.id), rest = lines.filter(({ state }) => state === 'not').map(({ chapter }) => chapter.id);
        assert.deepEqual(lines.map(({ chapter }) => chapter.id), [...open, ...rest]);
        for (const list of [open, rest]) assert.deepEqual(list, ids.filter((id) => list.includes(id)));
    }
});

test('examples are worked out, two different ones', () => {
    for (const { grade, chapter } of everyChapter.filter(({ chapter: { words } }) => !words)) {
        const random = seeded(grade * 3), examples = examplesOf(() => newTask({ grade, random, only: chapter }));
        assert.ok(examples.length >= 1 && new Set(examples.map(({ text, answer }) => text + answer)).size === examples.length, chapter.id);
        for (const { text, answer, why } of examples) assert.ok(why && (answer || !/(^|\s)\?|\?$/.test(text)), `${text} ${answer}`); // no gap is left; a question in words keeps its mark, with the answer behind it
    }
});

test('games that practise a chapter are there', () => {
    const all = new Set([...everyChapter.map(({ chapter }) => chapter.id), ...chaptersOf('nature', 3).map(({ id }) => id)]);
    for (const [game, id] of Object.entries(GAME_CHAPTERS)) assert.ok(GAMES.some((one) => one.id === game) && all.has(id), game);
});

test('what counts from outside the tasks belongs to a chapter of the year', () => {
    assert.equal(chapterOf('math:money', 3).id, 'math:money');
    assert.equal(chapterOf('math:money', 1), null);
    assert.equal(chapterOf('nature:stones', 2).id, 'nature:stones');
    assert.equal(chapterOf(null, 3), null);
    const all = new Set(everyChapter.map(({ chapter }) => chapter.id));
    for (const { from, ...steps } of KITCHEN_BY_GRADE) for (const kind of Object.values(steps).flatMap(Object.keys)) {
        const id = orderChapter(kind);
        assert.ok(id === null || all.has(id), kind);
        if (from <= 4 && kind !== 'pieces') assert.ok(chapterOf(id, 4) || chapterOf(id, from), kind); // in primary school nearly every order counts
    }
});

test('the boards of Drachensteine and Rechen-Trio count in a chapter', () => {
    const chapterAt = (subject, grade, index, closed) => newBoard({ subject, grade, random: seeded(grade * 7 + index), index, closed }).chapter, all = new Set(everyChapter.map(({ chapter }) => chapter.id));
    for (const subject of ['maths', 'german', 'english', 'italian']) for (let grade = 1; grade <= 7; grade++) for (let index = 0; index < RUN; index++) {
        const id = chapterAt(subject, grade, index);
        assert.ok(id === null ? subject === 'italian' : all.has(id), `${subject} ${grade} ${index} ${id}`);
        if (subject === 'maths' && grade > 1 && grade < 6) assert.ok(chapterOf(id, grade) || id === 'math:numberPairs', `${grade} ${id}`);
    }
    assert.equal(chapterAt('german', 3, 1), 'german:article');
    assert.equal(chapterAt('german', 3, 0), 'german:wordKind');
    for (let index = 0; index < RUN; index++) assert.notEqual(chapterAt('maths', 3, index, ['math:times', 'math:divide']), 'math:times');
    for (const { boards } of TRIO_BY_GRADE) for (const { kind } of boards) assert.ok(all.has(`math:${kind}`), kind);
});

test('Rechenhöhle, Sudoku and "Was ist mehr?" count in chapters', () => {
    const all = new Set(everyChapter.map(({ chapter }) => chapter.id));
    for (let grade = 1; grade <= 10; grade++) for (let seed = 1; seed <= 4; seed++) {
        const round = () => ({ grade, random: seeded(grade * 10 + seed) });
        const games = { maze: newTunnels(round()).map((tunnel) => chapterOfTunnel(tunnel)), sudoku: newSudokus(round()).flatMap(({ sums }) => sums.filter(Boolean).map(chapterOfSum)), compare: newPairs(round()).map(({ chapter }) => chapter).filter(Boolean) };
        for (const [game, ids] of Object.entries(games)) {
            for (const id of ids) assert.ok(all.has(id), `${game} ${grade} ${id}`);
            if (grade < 6) assert.ok(ids.some((id) => chapterOf(id, grade)), `${game} counts nothing in grade ${grade}`);
        }
    }
    const counts = everySecond();
    assert.deepEqual(['a', 'b', 'a', 'a', 'a', 'b'].map(counts), [false, false, true, false, true, true]);
});
