import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { ALIKE } from '../src/data/alike.js';
import { FIELD_PLANTS, WINTER_PLANTS } from '../src/data/farmland.js';
import { PLANTS } from '../src/data/schoolway.js';
import { varied } from '../src/kit/varied.js';

test('every picture that stands for another one is there', () => {
    for (const [first, set] of ALIKE) {
        assert.equal(set[0][0], first);
        for (const [art, part] of set) assert.ok(existsSync(new URL(`../public/art/${art}.webp`, import.meta.url)) && part > 0.5 && part < 1.5, art);
    }
});

test('neighbours of one kind never look the same, and the same places always give the same scene', () => {
    const row = Array.from({ length: 12 }, (_, i) => ({ art: 'encounter/rock', x: i * 1.3, z: (i % 3) * 0.4, height: 1 })), seen = varied(row);
    seen.forEach((one, i) => { if (i) assert.ok(one.art !== seen[i - 1].art || one.turned !== seen[i - 1].turned, `${i}`); });
    for (const [art] of ALIKE.get('encounter/rock')) assert.ok(seen.filter((one) => one.art === art).length >= 3, art);
    assert.deepEqual(varied(row), seen);
    const apart = varied(row.slice(0, 3).map((one, i) => ({ ...one, x: i * 3 }))), alone = varied(row.map((one, i) => ({ ...one, x: i * 30 })));
    assert.ok([...apart, ...alone].every((one) => !one.turned), 'mirrored only beside its like: the light comes from the left');
    assert.deepEqual(row[3], { art: 'encounter/rock', x: 3.9000000000000004, z: 0, height: 1 }, 'what was given stays as it is');
});

test('a kind with only one picture is mirrored; what is built stays as it is', () => {
    const [a, b] = varied([0, 2].map((x) => ({ art: 'encounter/barley', x, z: 0, height: 1 })));
    assert.notEqual(a.turned, b.turned);
    const well = { art: 'encounter/well', x: 0, z: 0, height: 1.9, built: true };
    assert.deepEqual(varied([well, { ...well, x: 2 }]).map(({ art, turned, height }) => [art, turned, height]), [['encounter/well', false, 1.9], ['encounter/well', false, 1.9]]);
});

test('on the farm and in the meadow nobody sees the same picture twice within a few steps', () => {
    for (const plants of [FIELD_PLANTS, WINTER_PLANTS, PLANTS]) {
        const seen = varied(plants);
        seen.forEach((a, i) => seen.slice(i + 1).forEach((b) => assert.ok(a.art !== b.art || a.turned !== b.turned || Math.hypot(a.x - b.x, a.z - b.z) > 3, `${a.art} at ${a.x} and at ${b.x}`)));
        seen.forEach((one, i) => assert.ok(one.height > plants[i].height * 0.65 && one.height < plants[i].height * 1.5));
    }
});
