import assert from 'node:assert/strict';
import { test } from 'node:test';
import { on } from '../src/events.js';
import { AGAIN_DAYS, fidelity, lighten, readFidelity } from '../src/fidelity.js';

test('fidelity: a slow device stays light for some days and gets another chance; what makes no sense is full', () => {
    const now = 1_800_000_000_000, day = 86_400_000;
    assert.equal(readFidelity(String(now - day), now), 'light');
    assert.equal(readFidelity(String(now - (AGAIN_DAYS + 1) * day), now), 'full');
    for (const kept of [null, undefined, '', 'yes', String(now + day)]) assert.equal(readFidelity(kept, now), 'full');
});

test('fidelity: without storage it still works, and who listens hears it once', () => {
    let heard = 0;
    on('fidelity:light', () => { heard++; });
    assert.equal(fidelity(), 'full');
    lighten();
    lighten();
    assert.deepEqual([fidelity(), heard], ['light', 1]);
});
