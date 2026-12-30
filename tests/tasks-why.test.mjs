// An explanation that is wrong is worse than none: every sum in it is worked out again here, for many draws of every kind of task.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LANGUAGE_BY_GRADE, MATHS_BY_GRADE, MATHS_ELSEWHERE } from '../src/data/curriculum.js';
import { LANGUAGE_KINDS } from '../src/data/tasks/index.js';
import { RULES } from '../src/data/tasks/rules.js';
import { WHY } from '../src/data/tasks/why.js';
import { newTask } from '../src/tasks/tasks.js';
import { MATHS_GENERATORS } from '../src/tasks/maths.js';
import { endings } from '../src/tasks/notation.js';
import { divideWhy, minusWhy, pairWhy, plusWhy, restWhy, tensWhy, timesWhy, workedOut } from '../src/tasks/why.js';

const LONGEST = 125; // letters: four lines in the bubble of a small phone
function seeded(seed) { let at = seed; return () => { at = (at * 1664525 + 1013904223) % 4294967296; return at / 4294967296; }; }
const plain = (text) => text.replace(/(\d)\u00a0(?=\d{3})/g, '$1').replaceAll('−', '-').replaceAll('·', '*').replaceAll(' : ', ' / ').replace(/(\d),(\d)/g, '$1.$2');

const NUMBER = String.raw`(?:\(-\d+\)|-?\d+(?:\.\d+)?)`, SUM = new RegExp(String.raw`(?<![\w²³/)(])(${NUMBER}(?: [-+*/] ${NUMBER})+) = (-?\d+(?:\.\d+)?)(?![\d/])(?:\sRest\s(\d+))?`, 'g');

/** Every "a + b = c" in the text, worked out again: products first. "a : b = c Rest d" is a = b * c + d, and d is less than b. */
function holds(text) {
    const sums = [...plain(text).matchAll(SUM)];
    for (const [, sum, result, rest] of sums) {
        if (rest) { const [all, by] = sum.split(' / ').map(Number); assert.ok(all === by * result + Number(rest) && rest < by, `${sum} = ${result} Rest ${rest} is wrong in: ${text}`); continue; }
        const terms = sum.replace(/[()]/g, '').split(/ ([-+]) /), product = (term) => term.split(/ ([*/]) /).reduce((all, part, n, parts) => (n % 2 ? all : !n ? Number(part) : parts[n - 1] === '*' ? all * part : all / part), 0);
        const right = terms.reduce((all, part, n) => (n % 2 ? all : !n ? product(part) : terms[n - 1] === '+' ? all + product(part) : all - product(part)), 0);
        assert.ok(Math.abs(right - Number(result)) < 1e-9, `${sum} = ${result} is wrong in: ${text}`);
    }
    return sums.length;
}

test('plus, minus, times, dividing: every way of explaining is right and reaches the result', () => {
    const ends = (text, result) => { assert.ok(holds(text) || /Zähle/.test(text), text); assert.ok(plain(text).includes(String(result)), `${result} is not in: ${text}`); assert.ok(text.length <= LONGEST, `${text.length}: ${text}`); };
    for (let a = 1; a <= 130; a++) for (let b = 1; b <= 130; b++) { ends(plusWhy(a, b), a + b); if (a > b) ends(minusWhy(a, b), a - b); }
    for (let a = 1; a < 1000; a += 7) for (let b = 1; b < 1000 - a; b += 13) { ends(plusWhy(a, b), a + b); if (a > b) ends(minusWhy(a, b), a - b); }
    for (const whole of [10, 20, 100, 1000]) for (let there = whole / 100 > 1 ? 50 : 1; there < whole; there += whole / 100 > 1 ? 50 : 1) ends(pairWhy(there, whole), whole - there);
    for (let a = 2; a <= 10; a++) for (let b = 2; b <= 10; b++) {
        ends(timesWhy(a, b), a * b);
        ends(divideWhy(a * b, a), b);
        ends(tensWhy(a * 10, b), a * b * 10);
        ends(tensWhy(a * 10, b * 10), a * b * 100);
        for (let rest = 1; rest < a; rest++) ends(restWhy(a * b + rest, a), rest);
    }
});

test('every maths kind of every grade says why, and what it says is right', () => {
    const random = seeded(7);
    for (const { from, kinds, ...level } of [...MATHS_BY_GRADE, { from: 9, max: 1000, kinds: MATHS_ELSEWHERE }]) for (const kind of Object.keys(kinds)) for (let draw = 0; draw < 150; draw++) {
        const task = MATHS_GENERATORS[kind](random, { from, kinds, ...level });
        assert.ok(task.why, `${kind}: ${task.question}`);
        assert.ok(!/undefined|NaN|\d\.\d/.test(task.why), task.why);
        assert.ok(task.why.length <= LONGEST, `${kind}, ${task.why.length}: ${task.why}`);
        holds(task.why);
    }
});

test('every language kind has its line, for every group', () => {
    for (const [id, kind] of Object.entries(LANGUAGE_KINDS)) {
        if (kind.lists) { assert.ok(!WHY[id], id); continue; }
        assert.ok(WHY[id], id);
        if (typeof WHY[id] !== 'string') for (const answer of new Set(kind.groups ?? kind.items.map((item) => item.forms[0]))) assert.ok(WHY[id][answer], `${id}: ${answer}`);
    }
    for (const id of Object.keys(WHY)) assert.ok(LANGUAGE_KINDS[id], id);
});

const RULED = { german: ['capital', 'spelling', 'personForm', 'comparison', 'caseGap', 'comma', 'passive', 'subjunctive', 'nominalisation', 'quoteMarks', 'wordBreak', 'relativeWord', 'attribute', 'apartOrNot'], english: ['grammar', 'participle'], italian: ['italianArticle', 'italianPlural', 'italianVerb', 'italianGrammar'] };

test('every gap of the grammar names its rule, no rule is left over, none has two meanings', () => {
    for (const [subject, ids] of Object.entries(RULED)) {
        const used = new Set(ids.flatMap((id) => LANGUAGE_KINDS[id].items.map((item) => { assert.ok(RULES[subject][item.rule], `${item.text ?? item.forms[0]}: ${item.rule}`); return item.rule; })));
        assert.deepEqual(Object.keys(RULES[subject]).filter((rule) => !used.has(rule)), []);
        for (const line of Object.values(RULES[subject])) assert.ok(line.length <= 74 && /[.!?]$/.test(line), line);
    }
    const names = Object.values(RULES).flatMap(Object.keys);
    assert.equal(new Set(names).size, names.length);
});

test('the part of a word a spelling points at is in the word, and one of the mistakes is made just there', () => {
    for (const { forms: [right, ...wrong], rule, root } of LANGUAGE_KINDS.spelling.items) {
        assert.equal(Boolean(root), RULES.german[rule].includes('{root}'), right);
        if (rule === 'spSpot') assert.ok(right.includes(root) && !wrong.every((word) => word.includes(root)), `${right}: ${root}`);
    }
});

test('a language task says why, filled in to the end and short enough to read', () => {
    const random = seeded(11);
    for (const subject of Object.keys(LANGUAGE_BY_GRADE)) for (let grade = 1; grade <= 13; grade++) for (let draw = 0; draw < 400; draw++) {
        const { question, answer, why, entry } = newTask({ subject, grade, random });
        if (entry !== undefined) continue; // no language in this year: a sum
        assert.ok(why, question);
        assert.ok(!/undefined|\{|___/.test(why), why);
        assert.equal(why, endings(why), 'an ending could be parted from its stroke');
        assert.ok(why.length <= LONGEST, `${why.length}: ${why}`);
        assert.ok(why.toLowerCase().includes(answer.toLowerCase()) || /Frag|Er |Das Verb|Mit|Präteritum|Auf diese|So |Gemeint|Zwei|Ein /.test(why), `${answer} is not in: ${why}`);
    }
});

test('an ending keeps its stroke, a word with a hyphen and a sign stay as they are', () => {
    assert.equal(endings('Nach -bar und (-ig) steht -keit.'), 'Nach \u2011bar und (\u2011ig) steht \u2011keit.');
    for (const text of ['T-Shirt', '3 - 1', 'Ich-Form', '5 -3']) assert.equal(endings(text), text);
});

test('what is said after the last miss says nothing twice', () => {
    assert.equal(workedOut({ shown: '3 · 4 = 12', how: '4, 8, 12.' }), '3 · 4 = 12\n4, 8, 12.');
    assert.equal(workedOut({ shown: '9 + 4 = 13', how: '9 + 1 = 10. 10 + 3 = 13.' }), '9 + 4 = 13\n9 + 1 = 10. 10 + 3 = 13.');
    assert.equal(workedOut({ shown: '4 · 10 ct = 40 ct', how: '50 g kosten 10 ct. 4 · 10 ct = 40 ct.' }), '50 g kosten 10 ct. 4 · 10 ct = 40 ct.');
    assert.equal(workedOut({ shown: 'x = 3', how: '2x = 6. x = 3', steps: ['2x = 6', 'x = 3'] }), '2x = 6\nx = 3');
    assert.equal(workedOut({ how: 'Eulen jagen nachts.' }), 'Eulen jagen nachts.');
});
