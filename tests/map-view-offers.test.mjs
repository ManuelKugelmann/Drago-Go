// What the map calls on its view is there: the view itself needs a browser and is not run here, so its source is read.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (file) => readFileSync(new URL(`../src/map/${file}`, import.meta.url), 'utf8');
const called = (source, on) => [...new Set([...source.matchAll(new RegExp(`(?<![.\\w])(?:\\w+\\.)?${on}\\??\\.(\\w+)`, 'g'))].map((match) => match[1]))];
const offers = (source, name) => new RegExp(`\\b${name}\\s*[:(,]`).test(source);

test('the view: both of its kinds offer everything the map asks a dragon or a place on it for', () => {
    const wanted = called(read('map.js'), 'stood'), solid = read('view/solid.js'), blank = read('view/blank.js');
    assert.ok(['set', 'animate', 'roam', 'hush', 'place', 'remove'].every((name) => wanted.includes(name)), wanted.join());
    const from = solid.indexOf('stand(element, place, look) {'), stand = solid.slice(from, solid.indexOf('center(place) {', from));
    for (const name of wanted) {
        assert.ok(offers(stand, name), `solid.js: ${name}`);
        assert.ok(offers(blank.slice(blank.indexOf('stand:')), name), `blank.js: ${name}`);
    }
});

test('the view: both of its kinds offer everything else the map calls', () => {
    const wanted = called(read('map.js'), 'view'), made = (source) => source.slice(source.lastIndexOf('return {\n') < 0 ? source.lastIndexOf('return {\r\n') : source.lastIndexOf('return {\n'));
    assert.ok(wanted.length > 6, wanted.join());
    for (const file of ['view/solid.js', 'view/blank.js']) for (const name of wanted) assert.ok(offers(read(file), name), `${file}: ${name}`);
});
