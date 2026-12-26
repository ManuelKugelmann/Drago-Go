import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cover } from '../src/games/race/cover.js';

const tree = { x: 200, foot: 600, side: 400 }, dragon = (x, y = 400) => ({ x, y, span: 120 });

test('Drachenflug: a plant between the eye and the dragon turns pale over it, softly, and no other does', () => {
    assert.equal(cover(tree, dragon(200)), 0.25, 'right behind its middle the dragon shows through');
    assert.equal(cover(tree, dragon(260)), 0.25, 'and anywhere behind its crown');
    assert.equal(cover(tree, dragon(470)), 1, 'beside it the plant stays whole');
    assert.equal(cover(tree, dragon(200, 700)), 1, 'under its foot too');
    assert.equal(cover(tree, dragon(200, 150)), 1, 'and above its top');
    assert.equal(cover(tree, dragon(200), 0), 1, 'as it passes the dragon it is still whole');
    let last = 1;
    for (let x = 470; x >= 200; x -= 10) { const now = cover(tree, dragon(x)); assert.ok(now <= last && last - now < 0.12, `no jump at ${x}: ${last} -> ${now}`); last = now; }
    last = 1;
    for (let ahead = 0; ahead <= 1.5; ahead += 0.1) { const now = cover(tree, dragon(200), ahead); assert.ok(now <= last && last - now < 0.12, `no jump ${ahead} m ahead`); last = now; }
});
