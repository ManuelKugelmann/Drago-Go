import test from 'node:test';
import assert from 'node:assert/strict';
import { growFor } from '../src/games/zoom.js';

test('a phone, upright or turned, and a low window show a game as it is laid out', () => {
    for (const [width, height] of [[320, 568], [360, 640], [412, 915], [780, 360], [915, 412], [1024, 768], [1366, 768]]) assert.equal(growFor(width, height), 1, `${width}x${height}`);
});

test('a wide and high window shows it larger, as far as its height allows', () => {
    assert.equal(growFor(1440, 900), 1.24);
    assert.equal(growFor(1920, 1080), 1.49);
    assert.equal(growFor(2560, 1440), 1.6);
    assert.equal(growFor(768, 1024), 1.2); // a tablet upright: its width bounds it
});

test('a grown game keeps the height it is laid out for and a column that does not meet the sides', () => {
    for (let width = 300; width <= 2600; width += 37) for (let height = 300; height <= 1600; height += 41) {
        const by = growFor(width, height);
        if (by === 1) continue;
        assert.ok(height / by >= 720, `${width}x${height}: ${height / by} px high`);
        assert.ok(width / by >= 636, `${width}x${height}: ${width / by} px wide`);
        assert.ok(by <= 1.6);
    }
});
