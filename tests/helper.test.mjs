// The dragon that helps in a cavern (src/base/world/helper.js): it is never just gone.
import assert from 'node:assert/strict';
import test from 'node:test';
import { createHelper } from '../src/base/world/helper.js';

const HOME = { at: [3, 0, -4], tall: 2 }, MILA = { friend: { id: 'mila' }, look: {} }, BRUNO = { friend: { id: 'bruno' }, look: {} };
/** A cavern in which a digger goes wherever it is sent and is there when `arrives()` is called. */
function cavern(home = HOME) {
    const told = [], button = { hidden: false }, away = {};
    let then = null, made = 0, seen = null;
    const go = (what) => { told.push(what); const before = then, way = new Promise((done) => { then = done; }); before?.(); return way; };
    const digger = { goTo: () => go('piece'), leave: (to) => go(to), stops: () => { told.push('stops'); return { at: [1, 0, -2], tall: 1.4 }; }, drop() { told.push('dropped'); then?.(); then = null; }, paint() {}, pause() {}, meant: ({ on }) => on };
    const helper = createHelper({ node: {}, stage: { hide(id, as) { away[as] = id; } }, homes: { placeOf: () => home, buttonOf: () => button }, make(how) { made += 1; told.push(how.from); seen = how.onSeen; return digger; } });
    return { helper, told, button, away, made: () => made, seen: () => seen(), async arrives() { const done = then; then = null; done?.(); for (let i = 0; i < 4; i++) await Promise.resolve(); } };
}

test('called it comes from its place, which is empty until it is back there', async () => {
    const { helper, told, button, away, seen, arrives } = cavern();
    helper.come(MILA).goTo();
    assert.ok(!away.helper && !button.hidden, 'until there is a picture of it');
    seen();
    assert.deepEqual([told[0], away.helper, button.hidden], [HOME, 'mila', true]);
    await arrives();
    helper.rest();
    assert.ok(told.at(-1) === HOME && away.helper === 'mila' && helper.now() === null && helper.who() === null, 'on its way it asks nothing');
    await arrives();
    assert.deepEqual([told.at(-1), away.helper, button.hidden], ['dropped', null, false]);
});

test('on its way home it turns round for the next piece and stays, also when that belongs to something else', async () => {
    const { helper, told, away, made, seen, arrives } = cavern();
    helper.come(MILA).goTo();
    seen();
    await arrives();
    helper.rest();
    helper.come(MILA, { at: [0, 0, 0] }).goTo();
    await arrives();
    assert.ok(!told.includes('dropped') && made() === 1 && away.helper === 'mila' && helper.now());
    helper.rest();
    helper.rest();
    assert.equal(told.filter((one) => one === HOME).length, 3, 'sent home twice it goes once');
    await arrives();
    assert.equal(told.filter((one) => one === 'dropped').length, 1);
});

test('sent home, called and sent home again, its first way ends nothing', async () => {
    const { helper, told, arrives } = cavern();
    helper.come(MILA).goTo();
    helper.rest();
    helper.come(MILA).goTo();
    helper.rest();
    for (let i = 0; i < 6; i++) await Promise.resolve();
    assert.ok(!told.includes('dropped'));
    await arrives();
    assert.ok(told.includes('dropped'));
});

test('a finger on it is meant for it, beside it is not, and not while it goes home', async () => {
    const { helper, arrives } = cavern();
    assert.equal(helper.meant({ on: true }), false);
    helper.come(MILA).goTo();
    await arrives();
    assert.deepEqual([helper.meant({ on: true }), helper.meant({ on: false })], [true, false]);
    helper.rest();
    assert.equal(helper.meant({ on: true }), false);
});

test('called for something else it waits where it is until its other picture is there', () => {
    const { helper, told } = cavern();
    assert.equal(helper.holds('mila'), null);
    helper.come(MILA).goTo();
    assert.equal(helper.holds('bruno'), null);
    assert.deepEqual(helper.holds('mila'), { at: [1, 0, -2], tall: 1.4 });
    helper.rest();
    assert.equal(told.at(-1), 'stops', 'it does not run home meanwhile');
    helper.drop();
    assert.equal(told.at(-1), 'dropped');
});

test('called on its way home it waits there, and the way it was on ends nothing', async () => {
    const { helper, told, arrives } = cavern();
    helper.come(MILA).goTo();
    assert.equal(helper.who(), 'mila');
    helper.rest();
    helper.holds('mila');
    await arrives();
    assert.ok(told.at(-1) === 'stops' && !told.includes('dropped'));
});

test('another one that helps takes its place, and when the cavern is left nobody is there', () => {
    const { helper, told, away, made, seen } = cavern();
    helper.come(MILA).goTo();
    helper.come(BRUNO).goTo();
    seen();
    assert.ok(made() === 2 && away.helper === 'bruno');
    helper.rest();
    helper.drop();
    helper.drop();
    assert.ok(told.filter((one) => one === 'dropped').length === 2 && away.helper === null && helper.now() === null);
});
