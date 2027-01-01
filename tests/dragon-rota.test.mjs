import test from 'node:test';
import assert from 'node:assert/strict';
import { ALIVE_GAP, ALIVE_MOST, BUSY_MOST, DRAWN_AT_ONCE, KEEPS_PLACE } from '../src/data/dragonsAlive.js';
import { aliveOf, drawnNext } from '../src/dragons/rota.js';

const one = (id, near, own = {}) => ({ id, near, seen: true, sleeps: false, hid: 0, ...own });

test('the nearest ones in sight are alive, and nobody who sleeps', () => {
    const all = [one('far', 0.1), one('near', 0.9), one('middle', 0.5), one('asleep', 1, { sleeps: true }), one('hidden', 1, { seen: false })];
    assert.deepEqual(aliveOf(all, [], 2), ['near', 'middle']);
    assert.deepEqual(aliveOf(all, [], 9), ['near', 'middle', 'far'], 'nobody is woken who is not seen');
});

test('who is alive stays so while it is seen, however near the others come', () => {
    const all = [one('a', 0.2), one('b', 0.9), one('c', 0.8)];
    assert.deepEqual(aliveOf(all, ['a'], 2).sort(), ['a', 'b']);
});

test('one that is out of sight gives its place to who waits for it, after a while', () => {
    const gone = (hid) => [one('a', 0.9, { seen: false, hid }), one('b', 0.2), one('c', 0.1)];
    assert.deepEqual(aliveOf(gone(1), ['a', 'b'], 2).sort(), ['b', 'c'], 'whoever is seen comes before who is not');
    assert.deepEqual(aliveOf([one('a', 0.9, { seen: false, hid: 60 }), one('b', 0.2)], ['a', 'b'], 2).sort(), ['a', 'b'], 'nobody waits: it stays');
    const two = [one('a', 0.1, { seen: false, hid: 1 }), one('z', 0.9, { seen: false, hid: KEEPS_PLACE + 1 })];
    assert.deepEqual(aliveOf(two, ['a', 'z'], 1), ['a'], 'who was seen just now before who was not for long');
});

test('everybody who wants to be drawn has its turn, the near one more often', () => {
    const drawn = { a: 0, b: 0, c: 0 }, last = { a: 0, b: 0, c: 0 };
    for (let ms = 33; ms < 20_000; ms += 33) {
        const wants = Object.keys(drawn).map((id, i) => ({ id, near: [1, 0.5, 0.1][i], waits: ms - last[id], gap: 40 })), now = drawnNext(wants, 1);
        assert.ok(now.length <= 1);
        for (const id of now) { drawn[id] += 1; last[id] = ms; }
    }
    assert.ok(drawn.a >= drawn.b && drawn.b >= drawn.c, JSON.stringify(drawn));
    assert.ok(drawn.c * 20 > 20 * 3, 'more than three pictures a second for the farthest');
});

test('nobody is drawn sooner than it wants, and a first picture comes first', () => {
    assert.deepEqual(drawnNext([{ id: 'a', near: 1, waits: 20, gap: 40 }], 3), []);
    assert.deepEqual(drawnNext([{ id: 'a', near: 1, waits: 200, gap: 40 }, { id: 'new', near: 0.1, waits: Infinity, gap: 1 }], 1), ['new']);
});

test('a device that can do less never has more of it', () => {
    for (const list of [ALIVE_MOST, DRAWN_AT_ONCE, BUSY_MOST]) {
        assert.equal(list.length, 4);
        list.forEach((many, i) => assert.ok(many >= 1 && (!i || many <= list[i - 1])));
    }
    ALIVE_GAP.does.forEach((gap, step) => assert.ok(gap <= ALIVE_GAP.looks[step] && gap >= (ALIVE_GAP.does[step - 1] ?? 0)));
});
