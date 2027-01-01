// A dragon out for a walk in kitchen or library (src/base/world/stroll.js): whoever calls it last has it.
import assert from 'node:assert/strict';
import test from 'node:test';
import { createHelper } from '../src/base/world/helper.js';
import { createStroll } from '../src/base/world/stroll.js';
import { upright } from '../src/space/solids.js';

const MILA = { friend: { id: 'mila' }, look: {} }, HOME = { at: [-5, 0, -4], tall: 2 }, WIDE = 400;
const settled = async () => { for (let i = 0; i < 12; i++) await Promise.resolve(); };
/** A room with a pot in the middle, so that the way from one side to the other has a turn. The ground seen at x px is x / 40 - 5 metres to the right. */
function room() {
    const told = [];
    let then = null, at = HOME.at;
    const go = (what, spot) => { told.push(what); at = spot ?? at; const before = then, way = new Promise((done) => { then = done; }); before?.(); return way; };
    const digger = { goAt: (spot) => go('walks', spot), goTo: () => go('to the piece'), leave: () => go('home'), where: () => at, drop() { then?.(); then = null; } };
    const homes = { placeOf: () => HOME, buttonOf: () => null, solidsBut: () => [] }, stage = { hide() {}, floor: () => true, stands: [] };
    const helper = createHelper({ node: {}, stage, homes, make: () => digger }), stroll = createStroll({ world: { walks: true, things: [] }, stage, homes, helper });
    return {
        told, helper, stroll,
        tap: (x) => stroll.to(() => MILA, (px) => [px / 40 - 5, 0, -4], x, WIDE, { more: [upright([0, 0, -4], 0.6, 1.4)] }),
        async arrives() { const done = then; then = null; done?.(); await settled(); },
    };
}

test('it goes from turn to turn to where the child has tapped, and stays there', async () => {
    const { told, tap, stroll, arrives } = room(), goal = tap(390);
    assert.ok(goal[0] > 4 && stroll.out());
    for (let i = 0; i < 5; i++) await arrives();
    assert.ok(told.length > 1 && told.every((what) => what === 'walks'), `${told}`);
    assert.ok(stroll.out(), 'it waits there');
    stroll.ends();
    assert.ok(told.at(-1) === 'home' && !stroll.out());
});

test('called for something else on its way it goes there and not on with its walk', async () => {
    const { told, tap, helper, stroll, arrives } = room();
    tap(390);
    helper.come(MILA).goTo();
    await settled();
    assert.ok(!stroll.out());
    for (let i = 0; i < 3; i++) await arrives();
    assert.deepEqual(told, ['walks', 'to the piece']);
    stroll.ends();
    assert.equal(told.at(-1), 'to the piece', 'what it is at now is none of the walk’s business');
});

test('a second tap on its way: only the new way goes on', async () => {
    const { told, tap, stroll, arrives } = room();
    tap(390);
    const goal = tap(60);
    await settled();
    assert.deepEqual(told, ['walks', 'walks']);
    for (let i = 0; i < 4; i++) await arrives();
    assert.ok(goal[0] < -3 && told.length < 5 && stroll.out());
});
