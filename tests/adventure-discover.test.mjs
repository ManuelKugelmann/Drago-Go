// What is discovered in the scenery of a place: remembered as ids, all of it celebrated once.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createDiscovery } from '../src/adventure/discover.js';
import { SAVE_VERSION, savedSights } from '../src/adventure/rules.js';
import { SIGHTS } from '../src/data/sights.js';

test('only ids that the place knows are read from what was stored', () => {
    const known = { forest: [{ id: 'falls' }, { id: 'moss' }], snow: [{ id: 'firs' }] };
    assert.deepEqual(savedSights({ version: SAVE_VERSION, sights: { forest: ['moss', 'dragon', 'falls', 'moss'], snow: 'firs', moon: ['x'], sea: [] } }, known), { forest: ['falls', 'moss'] });
    assert.deepEqual(savedSights({ version: 1, sights: { forest: ['moss'] } }, known), {});
    assert.deepEqual(savedSights(null, known), {});
    assert.deepEqual(savedSights({ version: SAVE_VERSION, sights: [] }, known), {});
});

test('a tap says its words and stirs; a new find is stored; all of a place: glad at once, paid after storing, the words when nobody speaks', async () => {
    const island = { id: 'forest' }, sights = SIGHTS.forest, log = [];
    let bubble = '';
    const hooks = { say: (text) => { bubble = text; }, shown: () => bubble, answer: (sight) => log.push(`stir ${sight.id}`), glad: () => log.push('glad'), keep: () => { log.push('keep'); return Promise.resolve(); }, pay: () => log.push('pay') };
    const discovery = createDiscovery(island, [sights[0].id], hooks);
    discovery.tap(sights[0]); // known already
    assert.equal(bubble, sights[0].say);
    assert.deepEqual(log, [`stir ${sights[0].id}`]);
    assert.equal(discovery.owes(), '');
    for (const sight of sights.slice(1, -1)) discovery.tap(sight);
    assert.ok(!log.includes('glad') && log.filter((line) => line === 'keep').length === sights.length - 2);
    const last = sights.at(-1);
    discovery.tap(last);
    assert.equal(bubble, last.say); // its own words first
    assert.deepEqual(log.slice(-3), [`stir ${last.id}`, 'keep', 'glad']);
    await Promise.resolve();
    assert.equal(log.at(-1), 'pay');
    assert.deepEqual(discovery.found(), sights.map(({ id }) => id));
    // the child walks on before the pause is over: said when nobody speaks, once
    assert.equal(discovery.owes(), 'Du hast hier alles entdeckt!');
    assert.equal(discovery.owes(), '');
    discovery.tap(last);
    assert.equal(log.filter((line) => line === 'pay' || line === 'glad').length, 2); // never again
    discovery.stop();
});
