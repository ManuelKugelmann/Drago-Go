import test from 'node:test';
import assert from 'node:assert/strict';
import { STEPS } from '../src/data/garden.js';
import { gardenView, missingText } from '../src/garden/view.js';

test('a new garden offers the first step and says how many stars are missing', () => {
    const view = gardenView(1, { done: {} });
    assert.equal(view.balance, 1);
    assert.equal(view.done, 0);
    assert.equal(view.total, STEPS.length);
    assert.equal(view.complete, false);
    assert.deepEqual(view.steps, [{ step: STEPS[0], affordable: false, missing: STEPS[0].cost - 1 }]);
    assert.equal(gardenView(STEPS[0].cost, { done: {} }).steps[0].affordable, true);
});

test('a finished garden offers nothing more', () => {
    const garden = { done: Object.fromEntries(STEPS.map((step) => [step.id, step.looks[0].id])) };
    const view = gardenView(9999, garden);
    assert.equal(view.complete, true);
    assert.deepEqual(view.steps, []);
});

test('the missing stars are told in proper German', () => {
    assert.match(missingText(1), /^Dir fehlt noch 1 Stern\./);
    assert.match(missingText(4), /^Dir fehlen noch 4 Sterne\./);
});
