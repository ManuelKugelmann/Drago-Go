import test from 'node:test';
import assert from 'node:assert/strict';
import { balloon, outline, towards } from '../src/kit/balloon.js';

test('the outline keeps to its box, a hand\'s breadth uneven', () => {
    for (const [wide, high] of [[300, 80], [140, 120], [60, 40]]) for (const [x, y] of outline(wide, high)) assert.ok(x > -2 && x < wide + 2 && y > -2 && y < high + 2);
});

test('the tail points at the mouth from every side and never reaches it', () => {
    for (const mouth of [[150, 200], [400, 40], [-90, 30], [120, -80], [330, 150]]) {
        const { root, tip } = towards(300, 80, mouth), far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
        assert.ok(root[0] > 0 && root[0] < 300 && root[1] > 0 && root[1] < 80, 'it leaves the balloon');
        assert.ok(far(tip, mouth) < far(root, mouth), 'towards the mouth');
        assert.ok(far(tip, mouth) > 4, 'not onto the face');
        assert.ok(tip[0] < 0 || tip[0] > 300 || tip[1] < 0 || tip[1] > 80, 'it is seen outside the balloon');
    }
});

test('no tail without a mouth, or where the mouth is close by', () => {
    assert.equal(towards(300, 80, [150, 84]), null);
    assert.equal(towards(300, 80, [150, 40]), null);
    assert.ok(balloon(300, 80, { mouth: [150, 200] }).length > balloon(300, 80).length);
    assert.ok(!/NaN|undefined/.test(balloon(1, 1, { mouth: [0, 90] }) + balloon(300, 80)));
});
