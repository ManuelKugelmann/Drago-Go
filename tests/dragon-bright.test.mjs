// Small as they are, dragons are shown a little brighter and more colourful than their hides (src/dragons/form/bright.js); on the map their pictures are taken back to what the bodies beside them show.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SPECIES } from '../src/data/dragons.js';
import { brightOf, FRESH } from '../src/dragons/form/bright.js';

test('the lighter a hide, the less it is made brighter: snow keeps its shades', () => {
    const bright = SPECIES.map(({ id }) => brightOf(id));
    assert.ok(bright.every((share) => share >= 1 && share <= 1.14) && Math.max(...bright) === 1.14 && Math.min(...bright) < 1.05);
    assert.equal(brightOf('nobody'), 1.14);
});

test('1 / FRESH and 1 / brightOf give back the colour a picture was made of', () => {
    const grey = (c) => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2], toned = (c, fresh) => c.map((value) => grey(c) + (value - grey(c)) * fresh);
    for (const { id } of SPECIES) {
        const hide = [0.5, 0.4, 0.3], picture = toned(hide, FRESH).map((value) => value * brightOf(id)), back = toned(picture, 1 / FRESH).map((value) => value / brightOf(id));
        back.forEach((value, i) => assert.ok(Math.abs(value - hide[i]) < 1e-9, id));
    }
});
