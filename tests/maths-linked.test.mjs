// The tasks of maths-linked.js and maths-applied.js, every answer worked out a second time (linked.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as linked from '../src/tasks/maths-linked.js';
import * as applied from '../src/tasks/maths-applied.js';
import { entryOf } from '../src/tasks/entry.js';
import { LINKED_WAYS, assertLinked } from './linked.mjs';
import { seeded } from './seeded.mjs';

for (const [kind, way] of Object.entries(LINKED_WAYS)) test(`${kind}: every answer is right, the only right one, and short enough for the screens`, () => {
    const random = seeded(31), seen = new Set();
    for (let n = 0; n < 2500; n++) {
        const task = { ...linked, ...applied }[kind](random), text = `${kind}: ${task.question} -> ${task.answer} (${task.why})`;
        assertLinked(task, way);
        if (!task.choices) { assert.match(task.answer, /^[1-9]\d*$/, text); if (!task.question.includes('?')) assert.ok(entryOf(task), text); }
        else { assert.ok(new Set(task.choices).size === 3 && task.choices.every((one) => one.length <= 15), `${text} ${task.choices}`); assert.equal(entryOf(task), null, text); }
        assert.ok(task.question.length <= 70 && task.why.length <= 125 && !/= [^=]*= [^=]*=/.test(task.why.split(/[.:,] /).find((part) => (part.match(/=/g) ?? []).length > 2) ?? ''), `${text} ${task.question.length} ${task.why.length}`);
        seen.add(task.question);
    }
    assert.ok(seen.size > (kind === 'waveSlope' ? 140 : 250), `${kind}: ${seen.size}`);
});
