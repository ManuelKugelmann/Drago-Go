import assert from 'node:assert/strict';
import { test } from 'node:test';
import { notePlaced, tintFor } from '../src/dragons/placed.js';

test('the colours of a place are laid on a picture that does not carry them yet, and on no other', () => {
    const canvas = {}, other = {};
    assert.equal(tintFor(canvas), 'tint'); // nobody said anything: a drawn dragon, or a still picture
    notePlaced(canvas, true);
    assert.equal(tintFor(canvas), null);
    assert.equal(tintFor(other), 'tint');
});

test('a painting that takes the place of a form on the same canvas gets them again', () => {
    const canvas = {};
    notePlaced(canvas, true);
    notePlaced(canvas, false);
    assert.equal(tintFor(canvas), 'tint');
});
