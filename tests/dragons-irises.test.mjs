// Light eyes with an upright pupil, laid over the painted dark ones.
import test from 'node:test';
import assert from 'node:assert/strict';
import { FRONT_EYES } from '../src/data/dragonEyes.js';
import { IRISES } from '../src/data/dragonIrises.js';
import { IRIS_COLOURS } from '../src/data/dragonIrisColours.js';
import { MOODS } from '../src/data/dragonMoods.js';
import { QUARTER_HEADS } from '../src/data/dragonQuarterHeads.js';
import { SEATED_EYES } from '../src/data/dragonSeatedEyes.js';
import { EDGE, inIris, irisesFor, irisOf, netOnIris, pupilIn } from '../src/dragons/painted/irises/place.js';

test('every painted eye that moves has its iris, and the iris lies in it', () => {
    for (const [species, { sit, front, heads, quarter = [], hungry }] of Object.entries(IRISES)) {
        assert.ok(hungry.length >= 1, species);
        for (const [irises, eyes] of [[sit, SEATED_EYES[species]], [front, FRONT_EYES[species]], [heads, FRONT_EYES[species]], [quarter, QUARTER_HEADS[species]?.eyes ?? []]]) {
            assert.equal(irises.length, eyes.length, species);
            irises.forEach(([x, y, w, h, rays], i) => {
                const [ex, ey, ew, eh] = eyes[i];
                assert.ok(Math.abs(x - ex) < 0.75 * ew && Math.abs(y - ey) < 0.5 * eh && w > 0.3 * ew && w < 1.05 * ew && h > 0.4 * eh && h < 1.1 * eh, `${species} ${i} ${[x, y, w, h]} ${eyes[i]}`);
                if (rays) assert.ok(rays.length === 16 && rays.every((far) => far > 0.2 && far <= 1), species);
            });
        }
    }
});

test('a dragon has a light iris only if it is one that is known', () => {
    assert.deepEqual(irisesFor('frostling'), Object.keys(IRIS_COLOURS));
    assert.equal(irisOf({ species: 'frostling', look: { iris: 'green' } }).colour, 'green');
    for (const look of [undefined, {}, { iris: 'pink' }]) assert.equal(irisOf({ species: 'frostling', look }), null);
    assert.deepEqual(irisesFor('nobody'), []);
});

test('the middle of the iris is the middle of its picture, and its net is all of the picture, leaning or not', () => {
    for (const at of [IRISES.frostling.sit[0], IRISES.pilzhuetchen.stand[0]]) {
        const { shares } = netOnIris(at);
        assert.deepEqual([...inIris([[at[0], at[1]], shares[0], shares.at(-1)], at)].map((v) => Math.abs(Math.round(v * 1000) / 1000)), [0.5, 0.5, 0, 0, 1, 1]);
    }
    assert.ok(EDGE > 1);
    const [far] = IRISES.pilzhuetchen.stand, down = 0.01; // the far one leans: the middle of its lower part lies further to the right
    assert.ok(far[5] > 0 && Math.abs(inIris([[far[0] + far[5] * down, far[1] + down]], far)[0] - 0.5) < 1e-6);
});

test('the pupil is a quarter of the iris, wider when the dragon is happy, and always upright', () => {
    assert.equal(pupilIn(MOODS.calm), 0.25);
    assert.ok(pupilIn(MOODS.happy) > 0.4);
    for (const mood of Object.values(MOODS)) assert.ok(pupilIn(mood) < 0.6);
});
