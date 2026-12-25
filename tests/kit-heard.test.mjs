// What was tapped glows until the screen it opens is there (src/kit/heard.js), with stand-ins for the page and the thing.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { answered, heard, listen } from '../src/kit/heard.js';

test('what was tapped glows from the first call on until the screen is seen; without a tap nothing does', () => {
    let click = null;
    const lights = [], thing = { isConnected: true, animate: (frames) => { const one = { frames, on: true, cancel() { one.on = false; } }; lights.push(one); return one; } };
    globalThis.getComputedStyle = () => ({ filter: 'none' });
    listen({ addEventListener: (_, run) => { click = run; } });
    heard();
    assert.equal(lights.length, 0);
    click({ target: { closest: () => thing } });
    heard();
    heard();
    assert.equal(lights.length, 1);
    assert.match(lights[0].frames[1].filter, /brightness/);
    answered();
    assert.equal(lights[0].on, false);
    thing.isConnected = false;
    heard();
    assert.equal(lights.length, 1);
    delete globalThis.getComputedStyle;
});
