import test from 'node:test';
import assert from 'node:assert/strict';
import { LAST_DETAIL, PLAIN_FROM } from '../src/fidelity.js';
import { RATIO, hardlySeen, nextStep, ratioAt } from '../src/scene3d/steps.js';

test('every step of detail has its pixels, and no step has more than the one before', () => {
    assert.equal(RATIO.length, LAST_DETAIL + 1);
    for (let step = 1; step <= LAST_DETAIL; step++) assert.ok(RATIO[step] <= RATIO[step - 1]);
    assert.equal(RATIO[LAST_DETAIL], 1);
});

test('a scene never paints more pixels than the screen has', () => {
    assert.equal(ratioAt(0, 3), 2);
    assert.equal(ratioAt(0, 1.5), 1.5);
    assert.equal(ratioAt(2, 1), 1);
    assert.equal(ratioAt(1, undefined), 1);
    assert.equal(ratioAt(9, 3), 1);
});

test('a sharp screen goes down step by step, and flat only after the last one', () => {
    const steps = [];
    for (let step = 0; step !== null; step = nextStep(step, 3)) steps.push(step);
    assert.deepEqual(steps, [0, 1, 2, 3]);
});

test('a screen with one pixel per px passes the steps that only take pixels', () => {
    assert.equal(nextStep(0, 1), PLAIN_FROM); // the light goes, nothing else can
    assert.equal(nextStep(PLAIN_FROM, 1), null);
    assert.equal(nextStep(0, 1.5), 2); // 1.5 at both 0 and 1
    assert.equal(nextStep(2, 1.25), 3);
    assert.equal(nextStep(LAST_DETAIL, 3), null);
});
test('only the first step on a sharp screen is hardly seen', () => {
    assert.equal(hardlySeen(0, 3), true);
    assert.equal(hardlySeen(0, 2), true);
    assert.equal(hardlySeen(0, 1.5), false, 'its next step takes the new light away');
    assert.equal(hardlySeen(0, 1), false);
    for (const screen of [1, 2, 3]) for (let step = 1; step <= LAST_DETAIL; step++) assert.equal(hardlySeen(step, screen), false, `${step} at ${screen}`);
});
