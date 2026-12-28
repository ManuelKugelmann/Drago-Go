// A thing that is drawn because its painting has not arrived is painted in its place as soon as that is there.
import assert from 'node:assert/strict';
import test from 'node:test';
import { createLate } from '../src/base/late.js';

function room() {
    const there = new Set(), page = new Map(), late = createLate((id, state) => (there.has(id) ? `${id} ${state}` : null), (mark) => page.get(mark) ?? null);
    const stands = (id, state) => { const svg = { innerHTML: 'drawn' }; page.set(late.mark(id, state), svg); return svg; };
    return { there, page, late, stands };
}

test('what comes late is painted where the drawn thing stands, each as it was drawn', () => {
    const { there, late, stands } = room(), list = stands('list', 'a'), toy = stands('toy', 'maze'), other = stands('toy', 'dig');
    late.paint();
    assert.equal(list.innerHTML, 'drawn');
    there.add('toy');
    late.paint();
    assert.deepEqual([list, toy, other].map((svg) => svg.innerHTML), ['drawn', 'toy maze', 'toy dig']);
    there.add('list');
    late.paint();
    assert.equal(list.innerHTML, 'list a');
});

test('it is painted once, and not again over what stands there by then', () => {
    const { there, late, stands } = room(), list = stands('list', 'a');
    there.add('list');
    late.paint();
    list.innerHTML = 'something newer';
    late.paint();
    assert.equal(list.innerHTML, 'something newer');
});

test('what is not in the page yet waits for the next picture; nothing is kept once all have come', () => {
    const { there, page, late, stands } = room(), list = stands('list', 'a'), mark = [...page.keys()][0];
    page.delete(mark);
    there.add('list');
    late.paint();
    assert.equal(list.innerHTML, 'drawn');
    page.set(mark, list);
    late.paint();
    assert.equal(list.innerHTML, 'list a');
    const lost = stands('gone', 'a');
    late.close();
    there.add('gone');
    late.paint();
    assert.equal(lost.innerHTML, 'drawn');
});
