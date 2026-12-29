import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HINTS, RULE_HINTS } from '../src/data/tasks/hints.js';
import { LANGUAGE_KINDS } from '../src/data/tasks/index.js';
import { RULES } from '../src/data/tasks/rules.js';
import { givesAway, stepHelp } from '../src/tasks/help.js';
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
        const { hint, figure, answer } = newTask({ subject: 'math', grade, random });
        if (hint) assert.ok(!figure && !givesAway(hint, answer) && hint.length <= 120, `${answer}: ${hint}`);
    }
});

test('most language tasks bring one along, a group or a gap alike', () => {
    const random = seeded(9), told = (subject, grade) => { let many = 0; for (let n = 0; n < 200; n++) if (newTask({ subject, grade, random }).hint) many += 1; return many; };
    for (let grade = 1; grade <= 8; grade++) assert.ok(told('german', grade) > 100, `german ${grade}: ${told('german', grade)}`);
    assert.ok(told('english', 6) > 40 && told('italian', 8) > 40);
});
