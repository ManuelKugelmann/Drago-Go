import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GOODS } from '../src/data/market.js';
import { CRATES, EYE, STALL, layoutOf } from '../src/market/layout.js';

const WINDOWS = [[390, 780], [360, 640], [246, 437], [412, 915], [568, 320], [800, 1280], [1280, 800], [1920, 1000]];

test('one eye sees the square and the stall: the painting has its horizon where a thing EYE metres high beside the stall would end, and fills the window', () => {
    for (const [w, h] of WINDOWS) {
        const { stall, unit, horizon, square, scale } = layoutOf(w, h), ground = stall.y + STALL.ground * scale;
        assert.ok(Math.abs(ground - horizon - EYE * unit) < 0.01, `${w}x${h}`);
        assert.ok(square.x <= 0 && square.x + square.width >= w, `${w}x${h}: wide enough`);
        assert.ok(square.y <= 0 && square.y + square.height >= h - 0.01, `${w}x${h}: high enough, ${square.y} ${square.height}`);
    }
});

test('the crates are in the window and over the table, large enough for a finger on a phone', () => {
    for (const [w, h] of WINDOWS) {
        const { stall, scale, table, across } = layoutOf(w, h);
        assert.ok(stall.x >= 0 && stall.x + stall.width <= (across ? table.x : w) + 0.01, `${w}x${h}`);
        if (!across) assert.ok(stall.y + CRATES[0].front * scale < table.y, `${w}x${h}: ${table.y}`);
        if (w >= 360 && h >= 600) assert.ok((CRATES[1].x - CRATES[0].x) * scale >= 48, `${w}x${h}`);
        assert.ok(table.height > h * 0.4 && table.y + table.height >= h - 0.01, `${w}x${h}`);
    }
    assert.equal(CRATES.length, Object.keys(GOODS).length);
});
