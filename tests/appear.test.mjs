// How a screen comes into sight (src/kit/appear.js), with a stand-in for the element.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { appear } from '../src/kit/appear.js';

const screen = () => {
    const names = new Set();
    return { names, classList: { add: (name) => names.add(name), remove: (name) => names.delete(name), replace(old, next) { if (names.delete(old)) names.add(next); } } };
};
const soon = () => new Promise((go) => setTimeout(go, 5));

test('a screen is seen when its first picture is there, and has come when it no longer fades', async () => {
    const one = screen();
    let there = null;
    const coming = appear(one, new Promise((go) => { there = go; }), 5000);
    await soon();
    assert.deepEqual([...one.names], ['arriving']);
    there();
    await soon();
    assert.deepEqual([...one.names], ['arrived']);
    await coming;
    assert.deepEqual([...one.names], []);
});

test('a picture that does not come, or fails, keeps nobody waiting', async () => {
    const slow = screen(), failed = screen();
    await appear(slow, new Promise(() => {}), 10);
    assert.deepEqual([...slow.names], []);
    const { warn } = console;
    console.warn = () => {};
    try { await appear(failed, Promise.reject(new Error('no picture')), 5000); } finally { console.warn = warn; }
    assert.deepEqual([...failed.names], []);
});
