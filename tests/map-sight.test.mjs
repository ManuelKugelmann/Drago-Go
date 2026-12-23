import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isHidden, passes } from '../src/map/three/sight.js';

const flat = () => 0;
/** A house 10 m wide and 8 m deep, its near wall `away` metres north of the child. */
const house = (away, height, more = {}) => {
    const ring = [[-5, away], [5, away], [5, away + 8], [-5, away + 8]];
    return { kind: 'area', box: [-5, away, 5, away + 8], parts: [[ring]], props: { render_height: height, ...more } };
};
const CHILD = [0, 0, 1], LOW = [0, 200, 20], HIGH = [0, 100, 215];

test('sight: a house before the child hides it from a low eye, not from a high one', () => {
    assert.ok(isHidden([house(10, 8)], CHILD, LOW, flat));
    assert.ok(!isHidden([house(10, 8)], CHILD, HIGH, flat));
    assert.ok(!isHidden([], CHILD, LOW, flat));
});

test('sight: what stands beside the way, behind the child or behind the eye hides nothing', () => {
    const aside = house(10, 8);
    aside.box = [15, 10, 25, 18];
    aside.parts = [[aside.parts[0][0].map(([x, y]) => [x + 20, y])]];
    assert.ok(!isHidden([aside], CHILD, LOW, flat));
    assert.ok(!isHidden([house(-30, 8)], CHILD, LOW, flat));
    assert.ok(!isHidden([house(210, 8)], CHILD, LOW, flat));
});

test('sight: far away a low house does not reach the line; a hill under it lifts it', () => {
    assert.ok(!isHidden([house(150, 5)], CHILD, LOW, flat));
    assert.ok(isHidden([house(150, 5)], CHILD, LOW, (x, y) => (y > 100 ? 12 : 0)));
});

test('sight: a child within a house is hidden, one that looks out under an archway is not', () => {
    assert.ok(isHidden([house(-4, 8)], CHILD, LOW, flat));
    assert.ok(!isHidden([house(10, 8, { render_min_height: 5 })], CHILD, LOW, flat));
});

test('sight: which blocks lie on the way', () => {
    const box = { min: { x: 0, y: 0 }, max: { x: 10, y: 10 } };
    assert.ok(passes(box, [-5, 5], [20, 5], 0));
    assert.ok(passes(box, [5, 5], [6, 6], 0), 'both ends within');
    assert.ok(!passes(box, [-5, 5], [-1, 5], 0), 'ends before it');
    assert.ok(!passes(box, [-5, 14], [20, 14], 0));
    assert.ok(passes(box, [-5, 14], [20, 14], 5), 'close enough');
    assert.ok(!passes(box, [-5, 0], [0, 40], 0), 'past its corner');
    assert.ok(passes(box, [5, -5], [5, 40], 0), 'straight up');
});
