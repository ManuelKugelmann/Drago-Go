import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { GOODS, STALLS, WEIGHED } from '../src/data/market.js';
import { EYE, ROW, STALL, layoutOf } from '../src/market/layout.js';

const WINDOWS = [[390, 780], [360, 640], [246, 437], [412, 915], [568, 320], [800, 1280], [1280, 800], [1920, 1000]];

test('one eye sees the square and the stall: the painting has its horizon where a thing EYE metres high beside the stall would end, and fills the window', () => {
    for (const [w, h] of WINDOWS) {
        const { stall, unit, horizon, square, scale } = layoutOf(w, h), ground = stall.y + STALL.ground * scale;
        assert.ok(Math.abs(ground - horizon - EYE * unit) < 0.01, `${w}x${h}`);
        assert.ok(square.x <= 0 && square.x + square.width >= w, `${w}x${h}: wide enough`);
        assert.ok(square.y <= 0 && square.y + square.height >= h - 0.01, `${w}x${h}: high enough, ${square.y} ${square.height}`);
    }
});

test('what lies on the counters is in the window and over the table, large enough for a finger on a phone', () => {
    for (const [w, h] of WINDOWS) for (const [name, { places }] of Object.entries(ROW)) {
        const { stall, scale, table, across, friend } = layoutOf(w, h, name);
        assert.ok(stall.x >= 0 && stall.x + stall.width <= (across ? table.x : w) + 0.01, `${w}x${h}`);
        if (!across) assert.ok(stall.y + places[0].front * scale < table.y, `${w}x${h}: ${table.y}`);
        if (w >= 360 && h >= 600) assert.ok((places[1].x - places[0].x) * scale >= 48, `${w}x${h}`);
        assert.ok(table.height > h * 0.4 && table.y + table.height >= h - 0.01, `${w}x${h}`);
        assert.ok(friend.x > 0 && friend.x < w);
        if (across) assert.ok(friend.x >= friend.tall * 0.33, `${w}x${h}: the window's edge cuts the dragon`);
    }
});

test('every stall has its places, its pictures and a neighbour, and everything is had at one of them', () => {
    assert.deepEqual(Object.keys(ROW).sort(), Object.keys(STALLS).sort());
    assert.deepEqual(Object.values(STALLS).flatMap(({ goods }) => goods).sort(), [...Object.keys(GOODS).filter((id) => !GOODS[id].home), ...Object.keys(WEIGHED)].sort());
    for (const [name, { goods, to }] of Object.entries(STALLS)) {
        assert.equal(ROW[name].places.length, goods.length);
        assert.deepEqual(Object.keys(ROW[name].arrows).sort(), [...to].sort());
        for (const next of to) {
            assert.ok(STALLS[next].to.includes(name), `there is a way back from ${next}`);
            assert.equal(ROW[name].arrows[next].turn, ROW[next].at > ROW[name].at, 'the arrow points to where the other one stands');
            assert.ok(Math.abs(ROW[next].at - ROW[name].at) > STALL.wide / STALL.metre, 'they stand beside each other');
        }
        for (const art of [name, `${name}-back`]) assert.ok(existsSync(new URL(`../public/art/market/${art}.webp`, import.meta.url)));
    }
});
