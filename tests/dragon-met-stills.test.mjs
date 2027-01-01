// The pictures of wild dragons that stand in for their forms when they are met (src/dragons/painted/met-stills.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { isMet, keepMet, metStill } from '../src/dragons/painted/met-stills.js';

const WILD = { id: '14-1-2-0', species: 'glutnase', seed: 3, look: { horns: 'ram' } };
const painted = (name) => ({ toBlob: (done) => done(name) });

test('a dragon that stood on the map is met as itself, and only that one', async () => {
    globalThis.createImageBitmap = async (picture) => `bitmap of ${picture}`;
    assert.equal(await metStill(WILD, 0.6, 'standing'), null);
    await keepMet(WILD, 0.6, 'standing', painted('itself'));
    assert.deepEqual(await metStill({ ...WILD, name: 'Funki', since: 5 }, 0.62, 'standing'), { standing: 'bitmap of itself', growth: 0.6 }, 'also when it has just come along');
    for (const [other, growth, way] of [[{ ...WILD, seed: 4 }, 0.6, 'standing'], [{ ...WILD, look: { horns: 'big' } }, 0.6, 'standing'], [WILD, 1, 'standing'], [WILD, undefined, 'standing'], [WILD, 0.6, 'lying']]) {
        assert.ok(!isMet(other, growth, way));
        assert.equal(await metStill(other, growth, way), null);
    }
    delete globalThis.createImageBitmap;
});

test('the oldest pictures go when there are many, and a browser that makes none shows what it showed before', async () => {
    await keepMet({ ...WILD, seed: 5 }, 0.6, 'standing', painted(null));
    assert.ok(!isMet({ ...WILD, seed: 5 }, 0.6, 'standing'));
    for (let seed = 100; seed < 140; seed++) await keepMet({ ...WILD, seed }, 0.6, 'standing', painted('another'));
    assert.ok(!isMet(WILD, 0.6, 'standing') && isMet({ ...WILD, seed: 139 }, 0.6, 'standing'));
});
