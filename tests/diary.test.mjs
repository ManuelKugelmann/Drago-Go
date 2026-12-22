import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MOST, cleaned, withEntry } from '../src/diary-value.js';

test('the fault diary keeps nothing that tells a place', () => {
    const tile = cleaned('AJAXError: Failed to fetch (0): https://tiles.example.org/planet/14/8700/5680.pbf at load');
    assert.ok(!/8700|5680|example/.test(tile), tile);
    assert.ok(!/48\.1|11\.2/.test(cleaned('Invalid LngLat object: (11.22451, 48.16754)')));
    assert.ok(!/8700/.test(cleaned('tile 14/8700/5680 is broken')));
    assert.ok(!/BBOX|1234567/.test(cleaned('GET https://geo.example/wms?BBOX=1234567,6100000')));
});

test('it still says what broke and where in the code', () => {
    const line = cleaned("TypeError: x is null\n    at meet (https://a.example/Drago-Go/dev/assets/map-AbC1.js:12:3456)\n    at b");
    assert.match(line, /TypeError: x is null at meet/);
    assert.match(line, /map-AbC1\.js:12:3456/);
    assert.equal(cleaned(null), '');
});

test('the diary stays short, and the same fault in a row is one entry', () => {
    let book = null;
    for (let i = 0; i < 30; i++) book = withEntry(book, `t${i}`, `fault ${i}`);
    assert.equal(book.length, MOST);
    assert.equal(book.at(-1).what, 'fault 29');
    book = withEntry(book, 't30', 'fault 29');
    assert.equal(book.length, MOST);
    assert.equal(book.at(-1).at, 't30');
    assert.deepEqual(withEntry('broken', 't', ''), []);
});
