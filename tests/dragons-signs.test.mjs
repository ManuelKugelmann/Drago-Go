import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ELEMENTS } from '../src/data/dragonElements.js';
import { MANE_COLOURS } from '../src/data/dragonManes.js';
import { ON_MAP, SIGNS } from '../src/data/dragonSigns.js';
import { createMotion, frameOf, loopFrame, setQuiet, step, stillFrame } from '../src/dragons/painted/motion.js';
import { AT_REST, signsAt } from '../src/dragons/painted/signs.js';

const near = (a, b, by, what) => assert.ok(Math.abs(a - b) < by, `${what}: ${a} ${b}`);

test('only elements have something floating about them, few things and inside the picture', () => {
    assert.deepEqual(signsAt(undefined, 0.4), []);
    assert.deepEqual(Object.keys(SIGNS).sort(), Object.keys(ELEMENTS).filter((name) => !Object.hasOwn(MANE_COLOURS, name)).sort());
    for (const name of Object.keys(MANE_COLOURS)) assert.deepEqual(signsAt(name, 0.4), [], 'one with a mane has the sparks of its land');
    for (const element of Object.keys(SIGNS)) {
        assert.ok(element in ELEMENTS, element);
        for (let i = 0; i < 100; i++) {
            const things = signsAt(element, i / 100);
            assert.ok(things.length >= 3 && things.length <= 6, element);
            for (const { x, y, size, light } of things) {
                assert.ok(light >= 0 && light <= 1 && size > 0, element);
                assert.ok(Math.abs(x) + (size * ON_MAP) / 2 <= 0.58 && y - size / 2 >= 0 && y + (size * ON_MAP) / 2 <= 1.08, `${element} ${x} ${y} ${size}`);
            }
        }
    }
});

test('it goes round without a seam and nothing flashes', () => {
    for (const element of Object.keys(SIGNS)) {
        for (let i = 0; i < 240; i++) {
            const now = signsAt(element, i / 240), then = signsAt(element, ((i + 1) / 240) % 1);
            now.forEach((one, k) => {
                near(one.light, then[k].light, 0.12, `${element} light`); // a picture of the live loop is later than that
                if (one.light > 0.1 && then[k].light > 0.1) { near(one.x, then[k].x, 0.03, `${element} x`); near(one.y, then[k].y, 0.03, `${element} y`); }
            });
        }
    }
});

test('a picture that does not move shows at least two of them clearly', () => {
    for (const element of Object.keys(SIGNS)) assert.ok(signsAt(element, stillFrame({}).sign).filter(({ light }) => light > 0.7).length >= 2, element);
});

test('it only sways while the dragon walks or flies, and stands still for who wants little movement', () => {
    for (const action of ['walk', 'fly']) for (let i = 0; i < 8; i++) near(loopFrame(i / 8, { action }).sign, AT_REST, 0.06, action);
    const motion = createMotion({}, () => 0.5);
    step(motion, 0.05);
    const moved = frameOf(motion).sign;
    assert.ok(moved > AT_REST);
    setQuiet(motion, true);
    step(motion, 0.05);
    assert.equal(frameOf(motion).sign, moved);
});
