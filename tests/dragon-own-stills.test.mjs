// The pictures of the child's own dragons that are kept on the device (src/dragons/painted/own-stills.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { isOwn, keyOf, outworn, stateOf, storeOf } from '../src/dragons/painted/own-stills.js';
import { DRAWN, createStandIn, restingFrame } from '../src/dragons/painted/stand-in.js';
import { tallOf } from '../src/dragons/painted/body.js';

const FRIEND = { id: '77-1', species: 'glutnase', name: 'Funki', seed: 77, look: { horns: 'ram' }, since: 5 };

test('what draws the dragon as long as it lives gives another picture, nothing else does', () => {
    const key = keyOf(FRIEND, 'standing');
    for (const [other, way] of [[{ ...FRIEND, species: 'kohlebauch' }], [{ ...FRIEND, seed: 78 }], [{ ...FRIEND, look: { horns: 'none' } }], [{ ...FRIEND, look: undefined }], [FRIEND, 'lying']]) assert.notEqual(keyOf(other, way ?? 'standing'), key);
    assert.equal(keyOf({ ...FRIEND, id: 'x', name: 'Anders', since: 9, ribbon: true, fed: 0.2, look: { horns: 'ram', eggTooth: true } }, 'standing'), key);
    assert.match(key, /^[0-9a-z]+-standing$/, 'a number tells neither its name nor where it was met');
});

test('older, with a ribbon, without its egg tooth or in a new build its picture is made anew', () => {
    const state = stateOf(FRIEND, 0.4, '2');
    for (const [other, growth, build] of [[FRIEND, 0.5], [FRIEND, 0.4, '3'], [{ ...FRIEND, ribbon: true }], [{ ...FRIEND, look: { horns: 'ram', eggTooth: true } }]]) assert.notEqual(stateOf(other, growth ?? 0.4, build ?? '2'), state);
    assert.equal(stateOf({ ...FRIEND, name: 'Anders', ribbon: false }, 0.42, '2'), state);
});

test('only a dragon that lives with the child has one', () => {
    assert.ok(isOwn(FRIEND, 0));
    assert.ok(!isOwn({ species: 'glutnase', seed: 3, id: '14-1-2-0' }, 0.5));
    assert.ok(!isOwn(FRIEND, undefined), 'nobody says how old it is');
});

test('only what an older version of the game kept at the same address is thrown away: the pictures outlast a new build', () => {
    const old = 'drago-go:/game/:dragons:1', names = [storeOf('/game/'), old, 'drago-go:/game/dev/:dragons:1', 'drago-go:/:dragons:1', 'workbox-precache-v2-https://a.b/game/', 'map-tiles', 'drago-go:/game/'];
    assert.deepEqual(outworn(names, '/game/'), [old]);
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
