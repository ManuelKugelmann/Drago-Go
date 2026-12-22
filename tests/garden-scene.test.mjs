import test from 'node:test';
import assert from 'node:assert/strict';
import { SCENE, STEPS } from '../src/data/garden.js';
import { BEHIND, FRONT_SPEED, PLANTS, drawnLayers } from '../src/garden/landscape.js';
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

test('wild places take painted plants when their pictures are there, and none are left in a finished garden', () => {
    const art = (name) => `art/${name}.webp`;
    assert.ok(!sceneSvg({ done: {} }).includes('<image'));
    assert.ok(sound(sceneSvg({ done: {} }, art)) && sceneSvg({ done: {} }, art).includes('href="art/bush.webp"'));
    assert.ok(!sceneSvg(all(0), art).includes('<image'));
});

test('every layer of the landscape has a drawing to fall back on, and far ones move less', () => {
    const drawn = drawnLayers();
    for (const id of [...BEHIND.map((layer) => layer.id), 'lawn']) assert.ok(sound(drawn[id]), id);
    BEHIND.forEach((layer, i) => assert.ok(layer.speed < 1 && (i === 0 || layer.speed > BEHIND[i - 1].speed), layer.id));
});

test('no plant in front hides what stands low in the scene once it is brought to the middle', () => {
    for (const view of [390, 480, 560]) for (const step of STEPS.filter((one) => one.at[1] >= 550)) {
        const pan = Math.max(0, Math.min(SCENE.width - view, step.at[0] - view / 2));
        for (const plant of PLANTS) {
            const away = Math.abs(plant.x - FRONT_SPEED * pan - (step.at[0] - pan));
            assert.ok(away > plant.height * 0.4 + 20, `${step.id} behind ${plant.art} at ${plant.x} (view ${view}): ${Math.round(away)}`);
        }
    }
});
