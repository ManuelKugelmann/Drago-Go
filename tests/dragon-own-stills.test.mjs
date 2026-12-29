// The pictures of the child's own dragons that are kept on the device (src/dragons/painted/own-stills.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { isOwn, isWanted, keyOf, outworn, storeOf } from '../src/dragons/painted/own-stills.js';
import { DRAWN, createStandIn, restingFrame } from '../src/dragons/painted/stand-in.js';
import { tallOf } from '../src/dragons/painted/body.js';

const FRIEND = { id: '77-1', species: 'glutnase', name: 'Funki', seed: 77, look: { horns: 'ram' }, since: 5 };

test('what draws the dragon gives another picture, nothing else does', () => {
    const key = keyOf(FRIEND, 0.4, 'standing');
    for (const [other, growth, way] of [[{ ...FRIEND, species: 'kohlebauch' }], [{ ...FRIEND, seed: 78 }], [{ ...FRIEND, look: { horns: 'ram', eggTooth: true } }], [{ ...FRIEND, look: undefined }], [{ ...FRIEND, ribbon: true }], [FRIEND, 0.5], [FRIEND, 0.4, 'lying']]) assert.notEqual(keyOf(other, growth ?? 0.4, way ?? 'standing'), key);
    assert.equal(keyOf({ ...FRIEND, id: 'x', name: 'Anders', since: 9, ribbon: false, fed: 0.2 }, 0.42, 'standing'), key);
    assert.match(key, /^[0-9a-z]+-standing$/, 'a number tells neither its name nor where it was met');
});

test('only a dragon that lives with the child has one', () => {
    assert.ok(isOwn(FRIEND, 0));
    assert.ok(!isOwn({ species: 'glutnase', seed: 3, id: '14-1-2-0' }, 0.5));
    assert.ok(!isOwn(FRIEND, undefined), 'nobody says how old it is');
});

test('a new build throws away what earlier ones at the same address kept, and only that', () => {
    const now = storeOf('/game/', '2'), names = [now, storeOf('/game/', '1'), storeOf('/game/dev/', '1'), storeOf('/', '1'), 'workbox-precache-v2-https://a.b/game/', 'map-tiles', 'drago-go:/game/'];
    assert.deepEqual(outworn(names, '/game/', '2'), [storeOf('/game/', '1')]);
});

test('a picture is made where there is none for its look, and a larger one where that is blurred', () => {
    const key = keyOf(FRIEND, 0.4, 'standing');
    assert.ok(isWanted(620, key, null));
    assert.ok(!isWanted(620, key, { key, wide: 620 }));
    assert.ok(!isWanted(620, key, { key, wide: 470 }));
    assert.ok(isWanted(1600, key, { key, wide: 470 }));
    assert.ok(!isWanted(1600, key, { key, wide: DRAWN.wide }));
    assert.ok(isWanted(620, key, { key: keyOf(FRIEND, 0.2, 'standing'), wide: 620 }));
    assert.ok(!isWanted(200, key, null), 'too small to be of use elsewhere');
});

test('it is shown as large as the dragon will be', () => {
    const drawn = [], ctx = new Proxy({ drawImage: (...all) => drawn.push(all) }, { get: (of, name) => of[name] ?? (() => {}) });
    createStandIn({ standing: 'mine', growth: 0.8 }, { height: 100, growth: 0.84 })(ctx, {}, 0, 0, { shadowed: false });
    assert.ok(Math.abs(drawn[0][4] * DRAWN.height * tallOf(0.8) - 100 * tallOf(0.84)) < 1e-9);
});

test('awake it looks at the child, asleep its eyes are shut', () => {
    assert.equal(restingFrame('stand').ahead, true);
    assert.equal(restingFrame('hungry').cell, 'sit');
    assert.equal(restingFrame('sleep').cell, 'sleep');
    assert.equal(restingFrame('sleep').ahead, false);
});
