import assert from 'node:assert/strict';
import { elsewhere } from './elsewhere.mjs';
import { test } from 'node:test';
import { LESSONS } from '../src/data/lessons.js';
import { chaptersOf } from '../src/tasks/chapters.js';
import { FITTING_STEPS } from '../src/data/tasks/tips.js';
import { fittingStep } from '../src/tasks/help.js';
import { createPractice, weakOf } from '../src/tasks/practice.js';
import { newTask } from '../src/tasks/tasks.js';
import { seeded } from './seeded.mjs';

const DAY = 20000, any = (closed = []) => ({ random: seeded(5), closed });

test('after a miss the next task is of the same kind, in every subject and grade', () => {
    for (const subject of ['math', 'german', 'english', 'italian']) for (let grade = 1; grade <= 9; grade++) for (const { id } of chaptersOf(subject, grade)) {
        const practice = createPractice(), random = seeded(grade * 31 + id.length);
        practice.missed(id, DAY);
        const only = practice.take(subject, grade, any([id]));
        assert.equal(only.id, id);
        for (let n = 0; n < 5; n++) assert.equal(newTask({ subject, grade, random, only, shown: () => true }).chapter, id);
    }
});

test('another subject or grade does not get it at once', () => {
    const practice = createPractice();
    practice.missed('math:minus', DAY);
    assert.equal(practice.take('english', 3, any()), null);
    assert.equal(practice.missed(null, DAY), null);
    assert.equal(createPractice().take('math', 3, any()), null);
});

test('the second time in a row a step of the lesson comes, then the next one; a right answer starts anew', () => {
    const practice = createPractice(), steps = LESSONS.minus;
    assert.deepEqual([1, 2, 3, 4].map(() => practice.missed('math:minus', DAY)), [null, steps[0], steps[1], steps[2 % steps.length]]);
    practice.right('math:minus', { first: false, day: DAY });
    assert.equal(practice.missed('math:minus', DAY), null);
    assert.equal(practice.missed('math:plus', DAY), null);
});

test('after the third time in a row it rests: other kinds come, then it is practised again', () => {
    for (const [subject, grade, id] of [['math', 5, 'math:angleRead'], ['math', 1, 'math:numberPairs'], ['german', 5, 'german:comma'], ['english', 6, 'english:grammar'], ['italian', 5, 'italian:italianArticle']]) {
        assert.ok(chaptersOf(subject, grade).some((chapter) => chapter.id === id), id);
        const practice = createPractice(), take = (random = seeded(2)) => practice.take(subject, grade, { random, closed: [] });
        for (let many = 1; many <= 7; many++) {
            practice.missed(id, DAY);
            assert.equal(practice.rests(), many % 3 === 0, `${id} ${many}`);
            if (many % 3) { assert.equal(take().id, id); continue; }
            for (let n = 0; n < 3; n++) { const other = take(seeded(n + many)); assert.ok(other && other.id !== id && !practice.isWeak(other.id), `${id} ${n} ${other?.id}`); assert.ok(!practice.rests()); }
            const random = seeded(6);
            assert.ok(Array.from({ length: 40 }, () => take(random)).some((chapter) => chapter?.id === id), 'it comes back');
        }
    }
    const practice = createPractice();
    for (let n = 0; n < 3; n++) practice.missed('math:minus', DAY);
    practice.missed('math:plus', DAY);
    assert.equal(practice.rests(), false);
    assert.equal(practice.take('german', 3, any()), null, 'another subject has nothing to do with it');
    practice.missed('math:plus', DAY);
    assert.equal(practice.take('math', 3, any()).id, 'math:plus', 'what is missed meanwhile comes first');
    assert.notEqual(practice.take('math', 3, any()).id, 'math:minus');
});

test('what was missed is asked more often, but not only that, and not while the class has not had it', () => {
    const practice = createPractice(), random = seeded(9), drawn = (closed) => Array.from({ length: 1000 }, () => practice.take('math', 3, { random, closed })).filter(Boolean);
    practice.missed('math:minus', DAY);
    practice.missed('math:times', DAY);
    practice.take('math', 3, any());
    const all = drawn([]), share = all.length / 1000;
    assert.ok(share > 0.25 && share < 0.35, `${share}`);
    assert.deepEqual([...new Set(all.map(({ id }) => id))].sort(), ['math:minus', 'math:times']);
    const { topic, id } = chaptersOf('math', 3).find((chapter) => chapter.id === 'math:times');
    assert.ok(!drawn([topic ?? id]).some((chapter) => chapter.id === id));
    practice.missed('math:plus', DAY - 1);
    assert.equal(practice.weakIn('math', 3, [])[0].id, 'math:plus', 'the oldest first');
    assert.deepEqual(practice.weakIn('german', 3, []), []);
});

test('it is got over with right answers at the first try, the last one on another day, and that is stored', () => {
    let stored = null;
    const practice = createPractice(), id = 'math:minus', right = (day, first = true) => practice.right(id, { first, day });
    practice.keep({ weak: {}, facts: {} }, ({ weak = stored }) => { stored = weak; });
    practice.missed(id, DAY);
    assert.deepEqual([right(DAY), right(DAY), right(DAY), right(DAY)], [false, false, false, false]);
    assert.ok(practice.isWeak(id));
    const later = createPractice();
    later.keep({ weak: weakOf(JSON.parse(JSON.stringify(stored))), facts: {} }, ({ weak = stored }) => { stored = weak; });
    assert.equal(later.right(id, { first: false, day: DAY + 1 }), false, 'not at the first try');
    assert.equal(later.right(id, { first: true, day: DAY + 1 }), true);
    assert.deepEqual(stored, {});
    assert.equal(later.right(id, { first: true, day: DAY + 1 }), false, 'said once');
});

test('nonsense in the storage is left out', () => {
    assert.deepEqual(weakOf({ a: { left: 2, day: 5 }, b: { left: 9, day: 5 }, c: null, d: { left: 1 } }), { a: { left: 2, day: 5 } });
    assert.deepEqual([weakOf(null), weakOf(undefined), weakOf('x')], [{}, {}, {}]);
});

test('the step that is told fits the question, and every step is told somewhere', () => {
    const practice = createPractice(), told = (question) => practice.missed('math:neighbours', DAY, { question, answer: '1' });
    told('Die Zahl nach 17');
    assert.equal(told('Die Zahl nach 2'), LESSONS.neighbours[0]);
    assert.equal(told('Der Zehner vor 61'), LESSONS.neighbours[1]);
    assert.equal(told('Die Zahl vor 8'), LESSONS.neighbours[0]);
    assert.equal(practice.missed('math:neighbours', DAY), null, 'nothing is to be told');
    assert.equal(practice.missed('math:neighbours', DAY, { question: 'Die Zahl nach 2', answer: '3', why: `So: ${LESSONS.neighbours[0]}` }), null, 'that has just been said');
    const used = new Map(Object.keys(FITTING_STEPS).map((kind) => [kind, new Set()]));
    for (const subject of ['math', 'german', 'english', 'italian']) for (let grade = 1; grade <= 13; grade++) for (const only of [...chaptersOf(subject, grade), ...elsewhere(subject, grade)]) {
        const kind = only.id.split(':')[1], random = seeded(17 * grade); // of its own: a new chapter does not change what the others draw
        if (used.has(kind)) for (let n = 0; n < 100; n++) used.get(kind).add(fittingStep(kind, newTask({ subject, grade, random, only, shown: () => true })));
    }
    for (const [kind, lines] of Object.entries(FITTING_STEPS)) for (const [says, step] of lines) assert.ok(LESSONS[kind][step] && used.get(kind).has(step), `${kind}: ${says} is never asked`);
});

test('the next task has the same rule behind it, or is of the same sort', () => {
    const random = seeded(3), next = (subject, grade, id) => {
        const only = chaptersOf(subject, grade).find((chapter) => chapter.id === id), missed = newTask({ subject, grade, random, only }), practice = createPractice();
        practice.missed(id, DAY, missed);
        return [missed, newTask({ subject, grade, random, recent: [`${missed.question}|${missed.answer}`], only: practice.take(subject, grade, any()) })];
    };
    let same = 0;
    for (let n = 0; n < 300; n++) {
        const [missed, then] = next('english', 6, 'english:grammar');
        assert.equal(then.chapter, 'english:grammar');
        if (missed.rule === then.rule) same += 1;
    }
    assert.ok(same > 260, `${same} of 300 with the same rule`); // some rules have one sentence only
    let alike = 0;
    for (let n = 0; n < 200; n++) {
        const [missed, then] = next('math', 7, 'math:areas');
        if (fittingStep('areas', missed) === fittingStep('areas', then)) alike += 1;
    }
    assert.ok(alike > 195, `${alike} of 200 of the same shape`); // it is not drawn for ever
});

test('what was missed in a game is asked next and more often, but never makes a kind rest', () => {
    const practice = createPractice();
    for (let n = 0; n < 7; n++) { practice.missedInGame('math:minus', DAY); assert.equal(practice.rests(), false); }
    assert.ok(practice.isWeak('math:minus'));
    assert.equal(practice.take('math', 3, any()).id, 'math:minus');
    assert.equal(practice.missed('math:minus', DAY), null, 'the first one that a dragon explains is the first');
});
