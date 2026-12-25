import assert from 'node:assert/strict';
import { test } from 'node:test';
import { comesBack, mayReload } from '../src/update.js';

test('a new version loads itself where it throws no child out of a game', () => {
    assert.equal(mayReload({ covered: false, still: 60000 }), true, 'start screen and map');
    assert.equal(mayReload({ covered: true, still: 60000 }), false, 'never out of a game');
    assert.equal(mayReload({ covered: false, still: 100 }), false, 'a finger is still at something');
});

test('who was on the map is there again, but only right after the new version was loaded', () => {
    assert.equal(comesBack('1000000', 1004000), true);
    assert.equal(comesBack('1000000', 1000000 + 3600000), false);
    assert.equal(comesBack(null, 1000), false);
    assert.equal(comesBack('x', 1000), false);
});
