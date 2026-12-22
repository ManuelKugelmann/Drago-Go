// "Funkenfluss": what stands on the gates. The most important promise is that exactly one gate is right, so it is shown
// here for everything the data can ask, not for a sample.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LANGUAGE_BY_GRADE } from '../src/data/curriculum.js';
import { LANGUAGE_KINDS } from '../src/data/tasks/index.js';
import { EMBER_BY_GRADE, EMBER_TEXT, GATE_GIFTS, MORE_NEEDS, SPARK_SHAPES } from '../src/data/ember.js';
import { ALSO_RIGHT, UNSURE_QUESTIONS } from '../src/data/alsoRight.js';
import { CATEGORIES } from '../src/data/dragons.js';
import { GATES, LONGEST_ANSWER, LONGEST_QUESTION, askedWord, fitsToo, isClear, levelFor, nearMisses, newGates, solutionOf, valueOf } from '../src/games/ember/rules.js';
import { seeded } from './seeded.mjs';

const GRADES = Array.from({ length: 13 }, (_, index) => index + 1);
const inBand = (grade) => (item) => (item.from ?? 1) <= grade && grade <= (item.to ?? 13);
const filled = (question, item) => question.replace(/\{(\w+)\}/g, (_, field) => item[field]);
const pairs = (list) => list.flatMap((one, i) => list.slice(i + 1).map((two) => [one, two]));

/**
 * Every task a kind can make in a grade: each item with each pair of wrong answers it may get. The word lists are long,
 * and a wrong answer is judged by itself, so there every word meets every other one beside a word that means nothing.
 */
const NOTHING = '…';
function* everyTask(kind, grade) {
    const task = (item, answer, wrong) => ({ question: filled(kind.question, item), answer, choices: [answer, ...wrong] });
    if (kind.shape === 'translate') {
        for (const list of kind.lists.map((each) => each.filter(inBand(grade))).filter((each) => each.length >= 3)) {
            for (const word of list) for (const other of list) if (other !== word) yield task(word, word[kind.field], [other[kind.field], NOTHING]);
        }
        return;
    }
    for (const item of kind.items.filter(inBand(grade))) {
        if (kind.shape === 'sort') for (const wrong of pairs(kind.groups.filter((group) => group !== item.group))) yield task(item, item.group, wrong);
        else yield task(item, item.forms[0], item.forms.slice(1));
    }
}

const kindsOf = (subject, grade) => Object.keys(LANGUAGE_BY_GRADE[subject].findLast((row) => row.from <= grade)?.kinds ?? {});

// What the content itself says, looked up apart from the rules: all right answers to one question, wherever they stand,
// and all German words one foreign word is given for.
const rightFor = new Map(), germanFor = new Map();
const add = (map, key, value) => map.set(key, (map.get(key) ?? new Set()).add(value));
for (const kind of Object.values(LANGUAGE_KINDS)) {
    for (const item of kind.items ?? kind.lists.flat()) {
        add(rightFor, filled(kind.question, item), item.group ?? item.forms?.[0] ?? item[kind.field]);
        if (kind.shape === 'translate') add(germanFor, `${kind.field} ${item[kind.field]}`, item.de);
    }
}

test('language gates: of everything the data can ask, a set that is let through has exactly one right gate', () => {
    let looked = 0, through = 0;
    for (const subject of Object.keys(LANGUAGE_BY_GRADE)) {
        for (const grade of GRADES) {
            for (const id of kindsOf(subject, grade)) {
                const kind = LANGUAGE_KINDS[id];
                for (const task of everyTask(kind, grade)) {
                    looked += 1;
                    if (!isClear(task)) continue;
                    through += 1;
                    const right = rightFor.get(task.question), label = `${subject} ${grade} ${id}: ${task.question} ${task.choices}`;
                    assert.deepEqual(task.choices.filter((each) => right.has(each)), [task.answer], label);
                    if (kind.shape !== 'translate') continue;
                    const german = askedWord(task.question);
                    for (const wrong of task.choices.slice(1)) assert.ok(!germanFor.get(`${kind.field} ${wrong}`)?.has(german), label);
                }
            }
        }
    }
    assert.ok(looked > 100000 && through > looked * 0.5, `${looked} looked at, ${through} let through`);
});

test('second right answers are kept off the gates', () => {
    for (const [question, answer, also] of [
        ['Was heißt „schwer“ auf Englisch?', 'heavy', 'difficult'], ['Was heißt „laufen“ auf Italienisch?', 'correre', 'andare'],
        ['Wozu gehört „present“?', 'Feste', 'Einkaufen'], ['der, die oder das?  ___ Teller', 'der', 'die'],
    ]) {
        assert.ok(!isClear({ question, answer, choices: [answer, also, 'xyz'] }), `${question} ${answer} / ${also}`);
        assert.ok(isClear({ question, answer, choices: [answer, 'abc', 'xyz'] }), question);
    }
    assert.ok(!isClear({ question: 'Welches sprachliche Bild?  „Der Wind singt.“', answer: 'Personifikation', choices: ['Personifikation', 'Vergleich', 'Metapher'] }));
});

test('an article is only asked where the plural does not read the same', () => {
    // these end like Teller or Messer, but have a plural of their own
    const own = ['Apfel', 'Vater', 'Bruder', 'Vogel', 'Garten', 'Meer', 'Spiel'];
    for (const { text, group } of LANGUAGE_KINDS.article.items) {
        if (group === 'die' || !/(er|el|en|chen|lein)$/.test(text) || own.includes(text)) continue;
        assert.ok(fitsToo(`der, die oder das?  ___ ${text}`, group, 'die'), `${group} ${text}: "die ${text}" is right as well`);
    }
});

test('the table of further right answers names only words that are asked', () => {
    const asked = new Set([...rightFor.keys()].map(askedWord));
    for (const word of Object.keys(ALSO_RIGHT)) assert.ok(asked.has(word) || ['Himmel', 'Feuer', 'Käse', 'Wasser', 'Regen'].includes(word), word);
    for (const unsure of UNSURE_QUESTIONS) assert.ok([...rightFor.keys()].some((question) => unsure.test(question)), String(unsure));
});

test('values are compared, not letters', () => {
    assert.equal(valueOf('3,40'), 3.4);
    assert.equal(valueOf('−7'), -7);
    assert.equal(valueOf('2/4'), valueOf('1/2'));
    assert.equal(valueOf('340 000'), 340000);
    assert.equal(valueOf('Hund'), null);
    assert.ok(!isClear({ question: '1/2 = ?', answer: '1/2', choices: ['1/2', '2/4', '1/3'] }));
    assert.ok(!isClear({ question: 'x', answer: '1,5', choices: ['1,5', '1,50', '2'] }));
});

/** "x² − 6x + 9" at x = 2,75, so that equal terms are found however they are written; null for anything else. */
function polynomial(text) {
    const terms = text.replace(/ /g, '').replace(/−/g, '-').match(/[+-]?[^+-]+/g) ?? [], x = 2.75;
    const values = terms.map((term) => { const [, factor, power] = term.match(/^([+-]?\d*)(x²|x)?$/) ?? []; return factor === undefined ? NaN : Number(/\d/.test(factor) ? factor : `${factor}1`) * ({ 'x²': x * x, x }[power] ?? 1); });
    const sum = values.reduce((a, b) => a + b, 0);
    return Number.isNaN(sum) ? null : sum;
}

/** "3 Rest 2" as a number of its own for every pair. */
const remainder = (text) => { const [, whole, rest] = text.match(/^(\d+) Rest (\d+)$/) ?? []; return whole === undefined ? null : Number(whole) * 1000 + Number(rest) + 0.5; };

test('maths gates in every grade: one right value, three that can be read, and the sum is right', () => {
    for (const grade of GRADES) {
        const random = seeded(grade * 31);
        let recent, more = 0;
        const distinct = new Set(), sides = [0, 0, 0];
        for (let i = 0; i < 3000; i++) {
            const set = newGates({ subject: 'math', grade, random, recent });
            recent = set.recent;
            const label = `grade ${grade}: ${set.question} ${set.gates}`;
            assert.equal(set.gates.length, GATES, label);
            assert.ok(set.gates.every((text) => text.length <= LONGEST_ANSWER) && set.question.length <= LONGEST_QUESTION, label);
            const [, count] = set.question.match(/^(\d+) Funken/) ?? [];
            const values = set.gates.map((text) => (count ? (text.startsWith('·') ? count * text.slice(2) : Number(count) + Number(text.slice(2))) : valueOf(text) ?? polynomial(text) ?? remainder(text)));
            assert.ok(values.every((each) => each !== null), `a gate that is no number: ${label}`);
            assert.equal(new Set(values).size, GATES, label);
            if (count) {
                more += 1;
                assert.equal(values[set.right], Math.max(...values), label);
            }
            const [, a, sign, b] = set.question.match(/^(\d+) ([·:+−]) (\d+) = \?$/) ?? [];
            const [, whole, rest] = set.gates[set.right].match(/^(\d+) Rest (\d+)$/) ?? [];
            if (whole) assert.ok(whole * b + Number(rest) === Number(a) && Number(rest) < b, label);
            else if (sign) assert.equal(values[set.right], { '·': a * b, ':': a / b, '+': Number(a) + Number(b), '−': a - b }[sign], label);
            distinct.add(set.question);
            sides[set.right] += 1;
        }
        assert.ok(distinct.size >= 80, `grade ${grade}: ${distinct.size} different questions`);
        assert.ok(sides.every((each) => each > 800), `grade ${grade}: right gate at ${sides}`);
        assert.equal(more > 0, Boolean(levelFor(grade).more), `grade ${grade}`);
    }
});

test('"am meisten" waits until the class has had times', () => {
    const random = seeded(5);
    for (let i = 0; i < 600; i++) assert.doesNotMatch(newGates({ subject: 'math', grade: 2, random, closed: [MORE_NEEDS] }).question, /Funken/);
});

test('the wrong numbers do not give the right one away', () => {
    const random = seeded(9), middle = [0, 0, 0];
    for (let i = 0; i < 6000; i++) {
        const right = 24, all = [right, ...nearMisses('4 · 6', '24', random).map(Number)];
        assert.equal(new Set(all).size, 3);
        assert.ok(all.every((each) => each >= 0));
        middle[[...all].sort((a, b) => a - b).indexOf(right)] += 1;
    }
    // smallest, middle or largest: whoever always taps the middle one is right no more than half of the time
    assert.ok(middle.every((each) => each > 6000 * 0.2 && each < 6000 * 0.5), String(middle));
    // sums with nothing or one in them have few numbers around them
    for (const [question, answer] of [['7 · 0', '0'], ['0 · 7', '0'], ['0 · 0', '0'], ['1 · 1', '1'], ['0 + 0', '0'], ['3 − 3', '0'], ['2 : 2', '1']]) {
        for (let i = 0; i < 200; i++) {
            const wrong = nearMisses(question, answer, random);
            assert.ok(wrong.every((each) => /^\d+$/.test(each)) && new Set([answer, ...wrong]).size === 3, `${question}: ${wrong}`);
        }
    }
});

test('every subject has enough to ask, in texts a phone can show', () => {
    for (const [subject, from] of [['german', 1], ['english', 3], ['italian', 3]]) {
        for (const grade of GRADES.filter((each) => each >= from)) {
            const random = seeded(grade * 7 + subject.length), seen = new Set();
            let recent, before = '';
            for (let i = 0; i < 1500; i++) {
                const set = newGates({ subject, grade, random, recent });
                recent = set.recent;
                assert.ok(set.gates.every((text) => text.length <= LONGEST_ANSWER) && set.question.length <= LONGEST_QUESTION);
                assert.ok(!set.question.endsWith('= ?'), `${subject} ${grade} fell back to a sum`);
                assert.ok(set.solution.length <= LONGEST_QUESTION + 20 && !set.solution.includes('___'), set.solution);
                assert.notEqual(set.question + set.gates[set.right], before);
                before = set.question + set.gates[set.right];
                seen.add(before);
            }
            assert.ok(seen.size >= 180, `${subject} ${grade}: ${seen.size} different tasks`);
        }
    }
});

test('the dragon says the right answer as a whole sentence', () => {
    assert.equal(solutionOf({ question: '7 · 8 = ?', answer: '56' }), '7 · 8 = 56.');
    assert.equal(solutionOf({ question: 'Was passt?  Du ___ schnell. (laufen)', answer: 'läufst' }), 'Du läufst schnell.');
    assert.equal(solutionOf({ question: '25 Funken. Wo werden es am meisten?', answer: '· 3', sparks: 25, makes: 75 }), '25 · 3 = 75. Das ist am meisten.');
    assert.equal(solutionOf({ question: 'Was heißt „Hund“ auf Englisch?', answer: 'dog' }), 'Richtig ist: dog.');
});

test('the data is complete: levels, gifts, a spark for every kind of dragon', () => {
    assert.equal(levelFor(1), EMBER_BY_GRADE[0]);
    assert.equal(levelFor('4'), EMBER_BY_GRADE[2]);
    for (const grade of [undefined, null, '', 'abc', 0]) assert.equal(levelFor(grade), EMBER_BY_GRADE[0]);
    assert.deepEqual(Object.keys(SPARK_SHAPES).sort(), Object.keys(CATEGORIES).sort());
    for (const gift of GATE_GIFTS) assert.ok(gift.times > 1 && gift.seconds > 0 && gift.label, gift.id);
    for (const line of Object.values(EMBER_TEXT).flat()) assert.ok((typeof line === 'function' ? line('Zapfenzahn') : line).length <= 90);
});
