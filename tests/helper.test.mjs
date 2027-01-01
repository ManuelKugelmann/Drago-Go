// The dragon that helps in a cavern (src/base/world/helper.js): it is never just gone.
import assert from 'node:assert/strict';
import test from 'node:test';
import { createHelper } from '../src/base/world/helper.js';

const HOME = { at: [3, 0, -4], tall: 2 };
/** A cavern in which a digger goes wherever it is sent and is there when `arrives()` is called. */
function cavern(home = HOME) {
    const told = [], button = { hidden: false }, away = {};
    let then = null, made = 0, seen = null;
    const go = (what) => { told.push(what); const before = then; const way = new Promise((done) => { then = done; }); before?.(); return way; };
    const digger = { goTo: () => go('piece'), leave: (to) => go(to), drop() { told.push('dropped'); then?.(); then = null; }, paint() {}, pause() {}, meant: ({ on }) => on };
    const helper = createHelper({ node: {}, stage: { hide(id, as) { away[as] = id; } }, homes: { placeOf: () => home, buttonOf: () => button }, who: { friend: { id: 'mila' }, look: {} }, make(how) { made += 1; told.push(how.from); seen = how.onSeen; return digger; } });
    return { helper, told, button, away, made: () => made, seen: () => seen(), async arrives() { const done = then; then = null; done?.(); await Promise.resolve(); await Promise.resolve(); await Promise.resolve(); } };
}

test('called it comes from its place, which is empty until it is back there', async () => {
    const { helper, told, button, away, seen, arrives } = cavern();
    helper.come().goTo();
    assert.ok(!away.helper && !button.hidden, 'until there is a picture of it');
    seen();
    assert.deepEqual([told[0], away.helper, button.hidden], [HOME, 'mila', true]);
    await arrives();
    const back = helper.rest();
    assert.ok(told.at(-1) === HOME && away.helper === 'mila' && helper.now() === null, 'on its way it asks nothing');
    await arrives();
    await back;
    assert.deepEqual([told.at(-1), away.helper, button.hidden], ['dropped', null, false]);
});

test('on its way home it turns round for the next piece and stays', async () => {
    const { helper, told, away, made, seen, arrives } = cavern();
    helper.come().goTo();
    seen();
    await arrives();
    helper.rest();
    helper.come().goTo();
    await arrives();
    assert.ok(!told.includes('dropped') && made() === 1 && away.helper === 'mila' && helper.now());
    helper.rest();
    assert.equal(helper.rest(), helper.rest(), 'sent home twice it goes once');
    await arrives();
    assert.equal(told.filter((one) => one === 'dropped').length, 1);
});

test('a finger on it is meant for it, beside it is not, and not while it goes home', async () => {
    const { helper, arrives } = cavern();
    assert.equal(helper.meant({ on: true }), false);
    helper.come().goTo();
    await arrives();
    assert.deepEqual([helper.meant({ on: true }), helper.meant({ on: false })], [true, false]);
    helper.rest();
    assert.equal(helper.meant({ on: true }), false);
});

test('when the cavern is left it is gone at once, wherever it is', () => {
    const { helper, told, away } = cavern();
    helper.come().goTo();
    helper.rest();
    helper.drop();
    helper.drop();
    assert.ok(told.filter((one) => one === 'dropped').length === 1 && away.helper === null && helper.now() === null);
});
