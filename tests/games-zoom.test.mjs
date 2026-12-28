import test from 'node:test';
import assert from 'node:assert/strict';
import { growFor, isSideways } from '../src/games/zoom.js';

const laid = (width, height) => { const by = growFor(width, height); return [width / by, height / by]; };

test('a phone, upright or turned, and one with its writing set large show a game as it is laid out', () => {
    for (const [width, height] of [[246, 437], [320, 568], [360, 640], [360, 780], [412, 915], [568, 320], [640, 360], [780, 360], [915, 412], [932, 430]]) assert.equal(growFor(width, height), 1, `${width}x${height}`);
});

test('a wide window of any height shows the layout of a phone held sideways, as high as the window', () => {
    for (const [width, height] of [[1024, 768], [1280, 800], [1280, 1024], [1366, 768], [1440, 900], [1920, 1080], [2560, 1440], [3440, 1440]]) {
        const [wide, high] = laid(width, height);
        assert.ok(isSideways(wide, high), `${width}x${height}: ${wide}x${high}`);
        assert.ok(Math.abs(high - 460) < 1, `${width}x${height}: ${high}`);
    }
});

test('a large upright window shows it larger, as far as its width allows', () => {
    assert.equal(growFor(768, 1024), 1.414);
    assert.equal(growFor(800, 1180), 1.6);
    assert.equal(growFor(1024, 1366), 1.6);
});

test('whatever the window, a grown game is laid out in a shape its rules know', () => {
    for (let width = 300; width <= 3000; width += 37) for (let height = 300; height <= 1700; height += 41) {
        const by = growFor(width, height), [wide, high] = laid(width, height);
        assert.ok(by >= 1);
        if (by === 1) continue;
        if (width / height >= 560 / 460) assert.ok(isSideways(wide, high) && high > 455, `${width}x${height}: ${wide}x${high}`);
        else assert.ok(high >= 720 && wide >= 499 && by <= 1.6, `${width}x${height}: ${wide}x${high}`);
    }
});
