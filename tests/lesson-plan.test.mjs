// Lessons of the exercise book: every chapter can be taught, what is asked has one right answer among those offered, and the dragon's help never says it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { elsewhere } from './elsewhere.mjs';
import { NATURE_SUBJECT } from '../src/data/natureLessons.js';
import { stepsOf, wordsOf } from '../src/lessons/lines.js';
import { createTurns, lessonOf } from '../src/lessons/plan.js';
import { TAUGHT, scriptsOf } from '../src/lessons/scripts/index.js';
import { drawnFigure } from '../src/tasks/figure-drawing.js';
import { drawnSeen } from '../src/tasks/seen-drawing.js';
import { chaptersOf as asked, readingChapter } from '../src/tasks/chapters.js';
import { fits } from '../src/tasks/entry.js';
import { givesAway } from '../src/tasks/help.js';
import { drawable } from '../src/tasks/nature.js';
import { newTask } from '../src/tasks/tasks.js';
import { seeded } from './seeded.mjs';

const GRADES = Array.from({ length: 13 }, (_, n) => n + 1), SUBJECTS = ['math', 'german', 'english', 'italian', NATURE_SUBJECT];
/** The chapters whose tasks a dragon asks, and reading. */
const chaptersOf = (subject, grade) => [...asked(subject, grade), ...elsewhere(subject, grade), readingChapter(subject, grade)].filter(Boolean);
const SAID = 116, HELPED = 135, LINE = 60, STEPS = 12;

const lesson = (chapter, grade, random, scripts) => lessonOf({ kind: chapter.kind, grade, random, scripts, steps: stepsOf(chapter, grade), words: wordsOf(chapter), language: 'Englisch',
    deal: () => newTask({ grade, random, closed: [], only: drawable(chapter), shown: () => true }) });
/** Everything the child sees or reads before it answers. */
const before = ({ say, line, given, above }) => [say, line?.before, line?.after, given, ...above].join(' ');

/** A number may turn up among others ("4, 8 und weiter"), but not as what comes out. */
const says = ({ help, answer }) => (/^−?\d+$/.test(answer) ? new RegExp(`(=|ist|sind) ${answer}(?![\\d·])`).test(help) : givesAway(help, answer));

function checked(steps, where) {
    assert.ok(steps.length >= 3 && steps.length <= STEPS, `${where}: ${steps.length} steps`);
    assert.deepEqual(steps.map(({ alone }) => alone).filter(Boolean), [true], `${where}: one task alone`);
    assert.ok(steps.at(-1).alone && steps.at(-1).ask, `${where}: it is the last one`);
    for (const { say, draw, ask, line } of steps) {
        assert.ok(say && !/undefined|NaN/.test(`${say} ${line?.before ?? ''} ${line?.after ?? ''}`), `${where}: ${say}`);
        if (draw?.figure) assert.doesNotMatch(drawnFigure(draw.figure), /undefined|NaN/, where);
        if (draw?.seen && draw.seen.kind !== 'money') assert.doesNotMatch(drawnSeen(draw.seen, draw.solved), /undefined|NaN/, where);
        if (!ask) continue;
        assert.ok(ask.entry || ask.choices, `${where}: "${ask.answer}" can be given`);
        assert.doesNotMatch(ask.answer, /(^|[(|])-\d/, `${where}: a minus is no hyphen`);
        if (ask.entry) assert.ok(fits({ question: '', entry: ask.entry }, ask.entry.numbers.map((number) => number.replace(/\u00a0/g, ''))), `${where}: ${ask.answer}`);
        if (ask.choices) assert.ok(ask.choices.includes(ask.answer) && [2, 3].includes(ask.choices.length) && new Set(ask.choices).size === ask.choices.length, `${where}: ${ask.choices}`);
    }
}

const valueOf = (sum) => { const plain = sum.replace(/(\d)\u00a0(?=\d{3})/g, '$1').replace(/(\d),(\d)/g, '$1.$2').replace(/ (€|cm|min)/g, '').replace(/−/g, '-').replace(/·/g, '*').replace(/(\d+)\/(\d+)/g, '($1/$2)').replace(/ : /g, '/'); return /^[-\d+*/(). ]+$/.test(plain) ? Function(`return ${plain}`)() : null; };

const taughtIn = (subject, kind) => GRADES.filter((grade) => chaptersOf(subject, grade).some((one) => one.kind === kind) && scriptsOf({ subject, kind }, grade).length);

test('the lessons with a script of their own: right sums, short lines, no help that gives it away', () => {
    for (const id of TAUGHT) {
        const [subject, kind] = id.split(':'), grades = taughtIn(subject, kind);
        assert.ok(grades.length, `${id} is a chapter`);
        for (const grade of grades) for (const script of scriptsOf({ subject, kind }, grade)) for (let seed = 1; seed <= 25; seed++) {
            const where = `${id} ${script.name}, class ${grade}, seed ${seed}`, steps = lesson({ subject, kind }, grade, seeded(seed), [script]);
            checked(steps, where);
            const last = steps.at(-1), whole = ({ given, line, ask }) => `${given ?? ''} ${line?.before}${ask.answer}${line?.after}`;
            assert.ok(last.draw || !steps.slice(0, -1).some((step) => step.ask && whole(step) === whole(last)), // what has a drawing or a table of its own is asked about that
                `${where}: just solved, and asked again alone: ${whole(last)}`);
            for (const step of steps) {
                assert.ok(step.say.length <= SAID, `${where}: ${step.say.length} letters: ${step.say}`);
                assert.ok(!step.given || (step.given.length <= LINE && !/undefined|NaN/.test(step.given)), `${where}: at the head: ${step.given}`);
                if (!step.ask) continue;
                const { ask, line } = step;
                assert.ok(line && line.before.length + line.after.length + ask.answer.length <= LINE, `${where}: ${line?.before}`);
                assert.ok(ask.help && ask.help.length <= HELPED, `${where}: help`);
                assert.ok(!says(ask) || givesAway(before(step), ask.answer), `${where}: "${ask.help}" says ${ask.answer}`);
                const [left, right] = `${line.before}${ask.answer}${line.after}`.split('\n').at(-1).split(' = ').map(valueOf);
                if (typeof left === 'number' && typeof right === 'number') assert.ok(Math.abs(left - right) < 1e-9, `${where}: ${line.before}${ask.answer}${line.after}`);
            }
        }
    }
});

for (const subject of SUBJECTS) test(`every chapter can be taught: ${subject}`, () => {
    for (const grade of GRADES) for (const chapter of chaptersOf(subject, grade)) {
        const steps = lesson(chapter, grade, seeded(grade), scriptsOf(chapter, grade)), where = `${chapter.id}, class ${grade}`;
        checked(steps, where);
        for (const { ask } of steps) if (ask?.help) assert.ok(!givesAway(ask.help, ask.answer) || scriptsOf(chapter, grade).length, `${where}: "${ask.help}" says ${ask.answer}`);
    }
});

test('the lessons of a chapter take turns; who has not been right in it yet begins with the first one', () => {
    const all = ['a', 'b', 'c'], round = (begun, fresh) => { const next = createTurns(begun); return fresh.map((one) => next('math:times', all, one).join('')).join(''); };
    for (const begun of [0, 1, 2]) assert.equal(round(begun, [true, false, false, false]), 'abca', 'after its first lesson the child is right in the chapter: the round goes on all the same');
    assert.equal(round(2, [false, false, false, false]), 'cabc');
    const next = createTurns(1);
    assert.deepEqual([next('math:times', all, true), next('math:divide', all, true), next('math:times', all, false)], [['a'], ['a'], ['b']], 'every chapter by itself');
    assert.deepEqual(next('math:plus', [], false), []);
});

test('what the owner wants most has the most lessons: pairs, times tables and the way back', () => {
    const many = (kind, grade) => scriptsOf({ subject: 'math', kind }, grade).length;
    for (const grade of [2, 3, 4]) { assert.ok(many('times', grade) >= 5); assert.ok(many('divide', grade) >= 2); assert.ok(many('numberPairs', grade) >= 2); }
});

test('the last task of a script says itself what it is about: the lines before it are gone', () => {
    const numbers = (text) => new Set((text.match(/\d[\d\s,]*/g) ?? []).map((one) => one.trim()));
    for (const id of TAUGHT) {
        const [subject, kind] = id.split(':');
        for (const grade of taughtIn(subject, kind)) for (const script of scriptsOf({ subject, kind }, grade)) for (let seed = 1; seed <= 12; seed++) {
            const { given, steps, alone = steps.findLast(({ answer }) => answer !== undefined) } = script(seeded(seed), grade);
            if (!given || alone.given || alone.say || alone.draw) continue; // with words of its own it has the given line, too (plan.js)
            const itself = /\d[^_]*[=≈<>][^_]*_/.test(alone.line), shared = [...numbers(alone.line)].some((one) => numbers(given).has(one));
            assert.ok(itself || shared, `${id}, ${script.name}: "${given}" is missing at "${alone.line}"`);
        }
    }
});

test('after a miss at the last task its own drawing stays there, never the one of the steps before', () => {
    const wrong = new Set();
    let own = 0;
    for (const subject of SUBJECTS) for (const grade of GRADES) for (const chapter of chaptersOf(subject, grade)) for (const script of scriptsOf(chapter, grade)) {
        const last = lesson(chapter, grade, seeded(grade), [script]).at(-1);
        if (!last.draw || script(seeded(grade), grade).alone?.helped) continue;
        own++;
        if (last.ask.helped !== last.draw) wrong.add(`${subject}:${chapter.kind} ${script.name}`);
    }
    assert.ok(own > 40, `${own} last tasks with a drawing of their own`);
    assert.deepEqual([...wrong], []);
});

/** What is written in a drawing, number by number and word by word. */
const written = ({ figure }) => [...drawnFigure(figure).matchAll(/<text[^>]*>(.*?)<\/text>/g)].flatMap(([, one]) => { const text = one.replace(/<[^>]*>/g, '').replace(/^\+/, ''); return [text, ...text.split(/[\s/]+/)]; });
/** Here it is to be read off the drawing, or the same number stands there for something else, as in 4 − 4 = 0. */
const READ_OFF = ['squaresInside: _|', 'goesOn: # + _', 'goesOn: # − _', 'acrossNought', 'topAndBottom', 'allRound: x kommt', 'twoNames: der größte: _', 'whichSide: Gegenkathete = _', 'whichSide: Hypotenuse = _', 'piStays: Umfang = _', 'fullHour', 'halfPast', 'highMiddleLong', 'evenOrOdd', 'whereItCrossesThenSteps', 'vertexFirst', 'nearerAndNearer', 'oneStepAlongTheTangent'];

test('no drawing says what is asked beside it, neither before the answer nor after a miss', () => {
    const told = new Map(), SEEDS = 10;
    for (const subject of SUBJECTS) for (const grade of GRADES) for (const chapter of chaptersOf(subject, grade)) for (const script of scriptsOf(chapter, grade)) for (let seed = 1; seed <= SEEDS; seed++) {
        const once = new Set();
        for (const { ask, draw, line, alone } of lesson(chapter, grade, seeded(seed), [script])) for (const [when, one] of [['before', draw], ['after a miss', ask?.helped]]) {
            if (!ask || !one?.figure || !written(one).includes(ask.answer)) continue;
            once.add(`${script.name}: ${`${line.before}_`.replace(/\d+/g, '#')}|${when}${alone ? ', last task' : ''}, class ${grade}`);
        }
        for (const key of once) told.set(key, (told.get(key) ?? 0) + 1);
    }
    const often = [...told].filter(([key, times]) => times > SEEDS / 2 && !READ_OFF.some((one) => key.startsWith(one))).map(([key, times]) => `${key}: ${times} of ${SEEDS}`);
    assert.deepEqual(often, []);
});
