import test from 'node:test';
import assert from 'node:assert/strict';
import { AREAS, SCENE, STEPS } from '../src/data/garden.js';
import { NATURE } from '../src/data/nature.js';
import { balance, canFinish, change, finish, finishedCount, isComplete, lookOf, openSteps, spent, validGarden } from '../src/garden/rules.js';
import { STARS_FOR } from '../src/garden/stars.js';

const EMPTY = { done: {} };
const total = STEPS.reduce((sum, step) => sum + step.cost, 0);

test('the plan is sound: ids, areas, looks, costs, places and a line for every step', () => {
    assert.ok(STEPS.length >= 20 && STEPS.length <= 25);
    assert.ok(AREAS.length >= 4 && AREAS.length <= 5);
    assert.equal(new Set(STEPS.map((step) => step.id)).size, STEPS.length);
    for (const area of AREAS) assert.ok(STEPS.some((step) => step.area === area.id), `${area.id} has no step`);
    for (const step of STEPS) {
        assert.ok(AREAS.some((area) => area.id === step.area), step.id);
        assert.ok(Number.isInteger(step.cost) && step.cost > 0, step.id);
        assert.ok(step.looks.length >= 2 && step.looks.length <= 3, step.id);
        assert.equal(new Set(step.looks.map((look) => look.id)).size, step.looks.length, step.id);
        for (const look of step.looks) {
            assert.ok(look.name.length > 0 && look.colors.length === 2, `${step.id}/${look.id}`);
            for (const color of look.colors) assert.match(color, /^#[0-9a-f]{6}$/, `${step.id}/${look.id}`);
        }
        assert.ok(step.name.length > 3 && step.line.length > 10, step.id);
        assert.ok(NATURE[step.asks], `${step.id} knows no riddles`);
        assert.ok(step.at[0] > 0 && step.at[0] < SCENE.width && step.at[1] > 0 && step.at[1] < SCENE.height, step.id);
    }
});

test('a step only waits for steps that come before it, and the first one is paid by one new dragon', () => {
    STEPS.forEach((step, index) => {
        for (const id of step.after) assert.ok(STEPS.findIndex((other) => other.id === id) < index && STEPS.findIndex((other) => other.id === id) >= 0, `${step.id} waits for ${id}`);
    });
    assert.deepEqual(openSteps(EMPTY).map((step) => step.id), [STEPS[0].id]);
    assert.ok(STEPS[0].cost <= STARS_FOR.dragon);
});

test('with enough stars the whole garden can be finished, step by step', () => {
    let garden = EMPTY;
    for (let guard = 0; guard < 100 && !isComplete(garden); guard++) {
        const open = openSteps(garden);
        assert.ok(open.length > 0, 'the garden is stuck');
        garden = finish(garden, total, open[0].id, open[0].looks[0].id);
    }
    assert.ok(isComplete(garden));
    assert.equal(spent(garden), total);
    assert.equal(balance(total, garden), 0);
    assert.deepEqual(openSteps(garden), []);
});

test('a step needs enough stars, must be open and takes one of its own looks', () => {
    const first = STEPS[0], second = STEPS.find((step) => step.after.includes(first.id));
    assert.equal(canFinish(EMPTY, first.cost - 1, first.id, first.looks[0].id), false);
    assert.equal(canFinish(EMPTY, first.cost, first.id, 'glitter'), false);
    assert.equal(canFinish(EMPTY, 999, second.id, second.looks[0].id), false);
    assert.equal(canFinish(EMPTY, 999, 'castle', 'big'), false);
    assert.equal(finish(EMPTY, first.cost - 1, first.id, first.looks[0].id), EMPTY);
    const garden = finish(EMPTY, first.cost, first.id, first.looks[1].id);
    assert.equal(lookOf(garden, first.id), first.looks[1]);
    assert.equal(lookOf(garden, second.id), null);
    assert.equal(finishedCount(garden), 1);
    assert.equal(balance(first.cost + 4, garden), 4);
});

test('a step is paid once: finishing it again changes nothing', () => {
    const first = STEPS[0];
    const garden = finish(EMPTY, 999, first.id, first.looks[0].id);
    assert.equal(finish(garden, 999, first.id, first.looks[1].id), garden);
    assert.equal(spent(garden), first.cost);
});

test('a broken stored garden is read as far as it makes sense', () => {
    for (const broken of [null, 7, 'garten', {}, { done: null }, { done: 'alles' }]) assert.deepEqual(validGarden(broken), EMPTY);
    const first = STEPS[0];
    assert.deepEqual(validGarden({ done: { [first.id]: first.looks[0].id, castle: 'big', [STEPS[1].id]: 'glitter' } }), { done: { [first.id]: first.looks[0].id } });
    assert.equal(balance('viele', EMPTY), 0);
});

test('what is finished can look different again and again, for no stars; what is not finished stays wild', () => {
    const [first, second] = STEPS, [one, other] = first.looks, garden = { done: { [first.id]: one.id } };
    const changed = change(garden, first.id, other.id);
    assert.equal(lookOf(changed, first.id), other);
    assert.equal(balance(20, changed), balance(20, garden));
    assert.deepEqual(change(changed, first.id, one.id), garden);
    for (const [step, look] of [[first.id, 'no-such-look'], [second.id, second.looks[0].id], ['no-such-step', one.id]]) assert.equal(change(garden, step, look), garden);
});
