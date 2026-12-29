import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HINTS, RULE_HINTS } from '../src/data/tasks/hints.js';
import { LANGUAGE_KINDS } from '../src/data/tasks/index.js';
import { RULES } from '../src/data/tasks/rules.js';
import { firstStep, givesAway, stepHelp, tells } from '../src/tasks/help.js';
import { hinted } from '../src/tasks/language.js';
import { endings } from '../src/tasks/notation.js';
import { newTask } from '../src/tasks/tasks.js';
import { seeded } from './seeded.mjs';

const LONGEST = 85;

test('what helps after the first miss never names the answer', () => {
    assert.ok(givesAway('Das Adverb zu good heißt well.', 'well'));
    assert.ok(givesAway('Sprich langsam in Silben: Fla - sche.', 'Flasche'));
    assert.ok(!givesAway('Nur bei he, she und it bekommt das Verb ein -s.', 'play'));
    for (const [id, lines] of Object.entries(HINTS)) {
        const kind = LANGUAGE_KINDS[id];
        assert.ok(kind, id);
        for (const line of lines) if (kind.groups) for (const group of kind.groups) if (id !== 'article') assert.ok(!line.includes(group), `${id}: ${group}`);
        for (const item of kind.items) {
            const answer = item.group ?? item.forms[0], hint = hinted(kind, item, answer);
            if (hint === null) continue;
            assert.ok(hint.length <= LONGEST && !/undefined|[{}]/.test(hint), hint);
            if (!kind.groups) assert.ok(!givesAway(hint.replaceAll(`„${item.word ?? item.text}“`, ''), answer), `${answer}: ${hint}`);
        }
    }
});

test('a hint by rule belongs to a rule there is, and is told for some task', () => {
    const rules = Object.assign({}, ...Object.values(RULES)), told = new Set(Object.values(LANGUAGE_KINDS).flatMap((kind) => (kind.items ?? []).filter((item) => item.rule).map((item) => hinted(kind, item, item.forms[0]))));
    for (const [rule, line] of Object.entries(RULE_HINTS)) {
        assert.ok(rules[rule], rule);
        assert.ok(told.has(endings(line)), `${rule}: ${line}`);
    }
});

test('a maths task without a drawing brings the step of its lesson that fits', () => {
    const random = seeded(3);
    assert.equal(stepHelp('money', { question: '1 € = ? ct', answer: '100' }), null);
    for (let grade = 1; grade <= 13; grade++) for (let n = 0; n < 300; n++) {
        const task = newTask({ subject: 'math', grade, random }), { hint, figure, answer } = task;
        if (hint) assert.ok(!figure && !tells(hint, task) && hint.length <= 120, `${answer}: ${hint}`);
    }
});

test('how a sum is done helps with its first step, or with a ? for the answer', () => {
    const helps = (how, answer, question = 'Wie viel ist das?') => firstStep(how, { question, answer });
    assert.equal(helps('An einem Tag: 12 : 4 = 3. In 2 Tagen 6, einer ist da.', '5'), 'An einem Tag: 12 : 4 = 3.');
    assert.equal(helps('Von 8,70 € bis 9 € sind es 30 ct, dann bis 10 € noch 1 €.', '1,30'), 'Von 8,70 € bis 9 € sind es 30 ct.');
    assert.equal(helps('3 · 24 Liter = 72 Liter, 72 : 12 = 6', '6'), '3 · 24 Liter = 72 Liter.');
    assert.equal(helps('Rechne in Cent: 9 · 115 = 1035. 1035 ct = 10,35 €.', '10,35'), 'Rechne in Cent: 9 · 115 = ?', 'the first step names the answer');
    assert.equal(helps('10 − 4 = 6', '6'), '10 − 4 = ?', 'only one step');
    assert.equal(helps('15 Minuten sind ein Viertel von 1 Stunde: 180 : 4 = 45 km.', '45'), '15 Minuten sind ein Viertel von 1 Stunde: 180 : 4 = ? km');
    assert.equal(helps('10 − 4 = 6', '6', '10 − 4 = ?'), null, 'the child sees that sum');
    assert.equal(helps('Zähle von 9 zurück: 8, 7, 6.', '6'), 'Zähle von 9 zurück.');
    assert.equal(helps('Der lange Zeiger zeigt die Minuten: halb 3.', 'halb 3'), 'Der lange Zeiger zeigt die Minuten.');
    assert.equal(helps('An einem Tag: 8 : 4 = 2. In 2 Tagen: 2 · 2 = 4.', '4', 'In 4 Tagen isst sie 8 Beeren.'), 'An einem Tag: 8 : 4 = 2.', 'the 4 stands in the question');
    assert.equal(helps('25 % sind ein Viertel: 12 € : 4 = 3 €. 75 % sind 3 · 3 € = 9 €.', '3'), '25 % sind ein Viertel: 12 € : 4 = ? €');
    assert.equal(helps('10 % sind ein Zehntel: 8 € : 10 = 80 ct.', '7,20'), '10 % sind ein Zehntel: 8 € : 10 = 80 ct.', 'the last step is left to the child');
    assert.equal(helps('Hoch ⅓ heißt: die 3. Wurzel. 2 · 2 · 2 = 8.', '2'), null, 'no end of a sentence');
    assert.equal(helps('4 · 15 kg = 60 kg.\n180 kg + 60 kg = 240 kg.', '240'), '4 · 15 kg = 60 kg.', 'a line for every step');
    assert.equal(helps(undefined, '2'), null);
});

test('most language tasks bring one along, a group or a gap alike', () => {
    const random = seeded(9), told = (subject, grade) => { let many = 0; for (let n = 0; n < 200; n++) if (newTask({ subject, grade, random }).hint) many += 1; return many; };
    for (let grade = 1; grade <= 8; grade++) assert.ok(told('german', grade) > 100, `german ${grade}: ${told('german', grade)}`);
    assert.ok(told('english', 6) > 40 && told('italian', 8) > 40);
});
