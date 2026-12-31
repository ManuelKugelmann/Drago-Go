import test from 'node:test';
import assert from 'node:assert/strict';
import { IRREGULAR_PASTS, MORE_PARTICIPLES, PARTICIPLES } from '../src/data/irregular.js';
import { ALSO_OF, DONE_OF } from '../src/data/irregularThird.js';

const verbs = IRREGULAR_PASTS.map(({ word }) => word), without = (text) => text.replace(/ \([^)]*\)$/, '');

test('every irregular verb has a second sentence with have or has, and no sentence belongs to a verb that is not there', () => {
    assert.deepEqual([...ALSO_OF.keys()].sort(), [...verbs].sort());
    for (const verb of DONE_OF.keys()) assert.ok(verbs.includes(verb), verb);
    for (const [verb, sentence] of ALSO_OF) assert.match(sentence, /\b([Hh]ave|[Hh]as|haven’t|hasn’t)\b.*___/, verb);
    for (const [verb, sentence] of DONE_OF) assert.match(sentence, /\b(is|are|was|were|be)\b.*___/, verb);
});

test('five different answers stand ready for every third form, and what counts as right elsewhere is not among the wrong ones', () => {
    for (const { text, forms } of PARTICIPLES) {
        assert.equal(new Set([...forms, ...MORE_PARTICIPLES.get(text)]).size, 5, text);
        assert.equal(text.split('___').length, 2, text);
    }
    for (const past of ['drank', 'forgot', 'hid', 'bit', 'woke']) assert.ok(PARTICIPLES.every(({ forms }) => !forms.includes(past)), past);
});

test('something is done: only from class 9 on, and no -ing beside it where that would be a sentence, too', () => {
    const done = PARTICIPLES.filter(({ text }) => [...DONE_OF.values()].includes(without(text)));
    assert.equal(done.length, DONE_OF.size);
    for (const { from, text, forms, rule } of done) {
        assert.ok(from >= 9 && rule === 'verbDone', text);
        if (!text.includes(`(${forms[0]})`)) assert.ok(![...forms, ...MORE_PARTICIPLES.get(text)].some((form) => form.endsWith('ing') && !verbs.includes(form)), text);
    }
});
