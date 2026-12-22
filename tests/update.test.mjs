import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AWAY_MS, mayReload } from '../src/update.js';

test('a new version loads itself only where it throws nobody out', () => {
    assert.equal(mayReload({ playing: false, covered: false }), true, 'the bare start screen');
    assert.equal(mayReload({ playing: false, covered: true }), false, 'the class is being chosen');
    assert.equal(mayReload({ playing: true, covered: false }), false, 'on the map');
    assert.equal(mayReload({ playing: true, covered: false, away: 5000 }), false, 'a glance at another app');
    assert.equal(mayReload({ playing: true, covered: false, away: AWAY_MS }), true, 'back after a break');
    assert.equal(mayReload({ playing: true, covered: true, away: AWAY_MS * 100 }), false, 'never out of a game');
});
