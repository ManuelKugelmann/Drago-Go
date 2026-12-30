// The press of the dragon book (src/book/press/): what it is told about a picture before it prints it. What the prints look like is seen in the page only.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { INK, PAPER, rangeOf } from '../src/book/press/tones.js';
import { BOOK_CAMERA } from '../src/data/bookLeaves.js';

const grey = (...tones) => new Uint8ClampedArray(tones.flatMap((tone) => [tone, tone, tone, 255]));

test('dark and bright of a picture: a few points beyond them do not count', () => {
    const [dark, bright] = rangeOf(grey(0, ...Array(50).fill(51), ...Array(50).fill(204), 255));
    assert.ok(Math.abs(dark - 0.2) < 0.01 && Math.abs(bright - 0.8) < 0.01, `${dark} ${bright}`);
});

test('what is hardly there does not count, and nothing at all has every tone', () => {
    assert.deepEqual(rangeOf(new Uint8ClampedArray([255, 255, 255, 40, 0, 0, 0, 0])), [0, 1]);
    const [dark] = rangeOf(new Uint8ClampedArray([...grey(128, 128), 0, 0, 0, 60]));
    assert.ok(dark > 0.3);
});

test('a misty picture stays misty: its tones are not torn apart', () => {
    const [dark, bright] = rangeOf(grey(...Array(20).fill(200)));
    assert.ok(Math.abs(bright - dark - 0.25) < 0.01 && bright <= 1, `${dark} ${bright}`);
    const [low, high] = rangeOf(grey(...Array(20).fill(255)));
    assert.ok(high === 1 && low < 0.9);
});

test('ink is dark on the paper', () => {
    const light = ([r, g, b]) => 0.3 * r + 0.59 * g + 0.11 * b;
    assert.ok(light(PAPER) - light(INK) > 0.7);
});

test('the camera lies where the book looks for it', () => {
    const kit = JSON.parse(readFileSync(new URL('../public/art/kit/kit.json', import.meta.url), 'utf8')), text = JSON.stringify(kit), { camera } = Object.values(kit).find((one) => one?.camera) ?? kit, [column, row] = BOOK_CAMERA.part;
    assert.ok(camera, text.slice(0, 80));
    assert.deepEqual([camera.x, camera.y], [column * camera.width, row * camera.height]);
});
