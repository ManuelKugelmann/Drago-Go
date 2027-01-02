import assert from 'node:assert/strict';
import { test } from 'node:test';
import { boxOver, layBroad } from '../src/dragons/enliven.js';
import { COMPACT, LIVE, LIVE_ASPECT, SQUARE } from '../src/dragons/painted/canvas.js';

test('a live picture lies over the still one so that the dragon stands on the same spot, as tall as before', () => {
    for (const [compact, place] of [[false, SQUARE], [true, COMPACT]]) {
        const { left, top, wide, high } = boxOver(compact);
        assert.ok(Math.abs(top + LIVE.floor * high - place.floor) < 1e-9, 'its feet');
        assert.ok(Math.abs(LIVE.height * high - place.height) < 1e-9, 'its height');
        assert.ok(Math.abs(left + wide / 2 - 0.5) < 1e-9 && Math.abs(wide / high - LIVE_ASPECT) < 1e-9, 'its middle');
    }
});

test('a still picture as broad as a live one lies where that one will, a square one fills its place by itself', () => {
    const broad = { width: 150, height: 100, style: {} }, square = { width: 100, height: 100, style: {} };
    assert.equal(layBroad(broad), true);
    assert.match(broad.style.cssText, new RegExp(`left:${boxOver(false).left * 100}%`));
    assert.equal(layBroad(square), false);
    assert.equal(square.style.cssText, undefined);
});
