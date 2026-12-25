import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { pixelsAcross } from '../src/kit/pan.js';
import { packedSize } from '../src/packed-size.js';
import { sizeOf } from '../src/unpacked.js';

test('the size of an <img> and of a bitmap', () => {
    assert.deepEqual(sizeOf({ naturalWidth: 30, naturalHeight: 20, width: 3, height: 2 }), [30, 20]);
    assert.deepEqual(sizeOf({ width: 30, height: 20 }), [30, 20]);
});

test('the size of a packed picture stands in its first bytes', () => {
    const deep = new URL('../public/art/deep/', import.meta.url), head = (name) => new Uint8Array(readFileSync(new URL(name, deep))).slice(0, 32);
    assert.deepEqual(packedSize(head('home.webp')), [2400, 2400]);
    assert.deepEqual(packedSize(head('island.webp')), [3072, 1728]);
    for (const name of readdirSync(deep).filter((one) => one.endsWith('.webp'))) assert.ok(packedSize(head(name)).every((side) => side > 100 && side < 4097), name);
    // without loss: width - 1 and height - 1 in 14 bits each, one after the other
    const bits = (640 - 1) | ((400 - 1) << 14), lossless = Uint8Array.from([...'RIFF0000WEBPVP8L0000'].map((c) => c.charCodeAt(0)).concat(0x2f, bits & 255, (bits >> 8) & 255, (bits >> 16) & 255, bits >>> 24, 0, 0, 0, 0, 0, 0, 0));
    assert.deepEqual(packedSize(lossless), [640, 400]);
    assert.equal(packedSize(new Uint8Array(32)), null);
});

test('so many pixels a painting needs: the same upright and sideways, fewer on a slow phone', () => {
    const island = [604.8, 340.2], at = (width, height, ratio) => pixelsAcross(island, width, height, ratio);
    assert.equal(at(360, 780, 2), at(780, 360, 2));
    assert.ok(at(360, 780, 1.25) < at(360, 780, 2) && at(360, 780, 1.25) >= (780 / 340.2) * 604.8 * 1.25);
});
