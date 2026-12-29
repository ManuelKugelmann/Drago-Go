import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HINTS } from '../src/data/tasks/hints.js';
import { LANGUAGE_KINDS } from '../src/data/tasks/index.js';
import { hinted, names } from '../src/tasks/language.js';
import { newTask } from '../src/tasks/tasks.js';
import { seeded } from './seeded.mjs';

const LONGEST = 85;

test('what helps after the first miss never names the answer', () => {
    assert.ok(names('Das Adverb zu good heißt well.', 'well'));
    assert.ok(names('Sprich langsam in Silben: Fla - sche.', 'Flasche'));
    assert.ok(!names('Nur bei he, she und it bekommt das Verb ein -s.', 'play'));
    for (const [id, lines] of Object.entries(HINTS)) {
        const kind = LANGUAGE_KINDS[id];
        assert.ok(kind, id);
        for (const line of lines) if (kind.groups) for (const group of kind.groups) if (id !== 'article') assert.ok(!line.includes(group), `${id}: ${group}`);
        for (const item of kind.items) {
            const answer = item.group ?? item.forms[0], hint = hinted(kind, item, answer);
            if (hint === null) continue;
            assert.ok(hint.length <= LONGEST && !/undefined|[{}]/.test(hint), hint);
            if (!kind.groups) assert.ok(!names(hint.replaceAll(`„${item.word ?? item.text}“`, ''), answer), `${answer}: ${hint}`);
        }
    }
});

test('most language tasks bring one along, a group or a gap alike', () => {
    const random = seeded(9), told = (subject, grade) => { let many = 0; for (let n = 0; n < 200; n++) if (newTask({ subject, grade, random }).hint) many += 1; return many; };
    for (let grade = 1; grade <= 8; grade++) assert.ok(told('german', grade) > 100, `german ${grade}: ${told('german', grade)}`);
    assert.ok(told('english', 6) > 40 && told('italian', 8) > 40);
});
