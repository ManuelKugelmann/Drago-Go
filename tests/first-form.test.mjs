import assert from 'node:assert/strict';
import { test } from 'node:test';
import { firstFormLine } from '../src/dragons/first-form.js';

test('how long the first 3D dragon took is one line for an adult, and only out of sound numbers', () => {
    assert.equal(firstFormLine({ files: 420, body: 380, programs: 1950 }), 'Erster 3D-Drache: nach 2,8 s da (Dateien 0,4 s, Körper 0,4 s, Grafikprogramme 1,9 s)');
    for (const bad of [null, {}, { files: 1, body: 2 }, { files: 1, body: 'x', programs: 3 }, { files: -1, body: 2, programs: 3 }]) assert.equal(firstFormLine(bad), null);
});
