import { test } from 'node:test';
import assert from 'node:assert/strict';
import { topScreenLately } from '../src/back.js';

test('whoever paints asks for the top screen with every picture, the page is searched ten times a second', () => {
    let searched = 0, open = [];
    const root = { querySelectorAll() { searched++; return open; } };
    const game = { isConnected: true };
    assert.equal(topScreenLately(1000, root), null);
    open = [game];
    assert.equal(topScreenLately(1050, root), null, 'not looked at again yet');
    assert.equal(searched, 1);
    assert.equal(topScreenLately(1100, root), game);
    game.isConnected = false;
    open = [];
    assert.equal(topScreenLately(1110, root), null, 'a screen that is gone is never on top');
});
