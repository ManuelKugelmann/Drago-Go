import test from 'node:test';
import assert from 'node:assert/strict';
import { STEPS } from '../src/data/garden.js';
import { SHAPES, sceneSvg } from '../src/garden/scene.js';

const all = (look) => ({ done: Object.fromEntries(STEPS.map((step) => [step.id, step.looks[Math.min(look, step.looks.length - 1)].id])) });
const sound = (svg) => !/NaN|undefined|null/.test(svg) && svg.startsWith('<svg') && svg.endsWith('</svg>');

test('every step has a drawing, and no drawing is left without a step', () => {
    for (const step of STEPS) assert.equal(typeof SHAPES[step.shape], 'function', step.id);
    for (const shape of Object.keys(SHAPES)) assert.ok(STEPS.some((step) => step.shape === shape), `${shape} is not used`);
});

test('the scene is drawn soundly when wild, half restored and finished in every look', () => {
    const half = { done: Object.fromEntries(STEPS.slice(0, 10).map((step) => [step.id, step.looks[0].id])) };
    for (const garden of [{ done: {} }, half, all(0), all(1), all(2)]) assert.ok(sound(sceneSvg(garden)));
});

test('a finished step changes the picture, and so does another look', () => {
    const first = STEPS[0];
    const wild = sceneSvg({ done: {} });
    const one = sceneSvg({ done: { [first.id]: first.looks[0].id } });
    const other = sceneSvg({ done: { [first.id]: first.looks[1].id } });
    assert.notEqual(wild, one);
    assert.notEqual(one, other);
    assert.ok(one.includes(first.looks[0].colors[0]) && other.includes(first.looks[1].colors[0]));
});

test('a place that can be restored now carries a star; a finished garden has none', () => {
    assert.ok(sceneSvg({ done: {} }).includes('#ffd75a" stroke'));
    assert.ok(!sceneSvg(all(0)).includes('#ffd75a" stroke'));
});
