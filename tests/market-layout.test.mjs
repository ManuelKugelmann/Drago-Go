import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { GOODS, STALLS, WEIGHED } from '../src/data/market.js';
import { EYE, ROW, STALL, TABLES, askedFrom, layoutOf } from '../src/market/layout.js';

const WINDOWS = [[390, 780], [360, 640], [246, 437], [412, 915], [780, 360], [568, 320], [800, 1280], [1280, 800], [1920, 1000]];

test('one eye sees the square and the stall: the painting has its horizon where a thing EYE metres high beside the stall would end, and fills the window', () => {
    for (const [w, h] of WINDOWS) {
        const { stall, unit, horizon, square, scale } = layoutOf(w, h), ground = stall.y + STALL.ground * scale;
        assert.ok(Math.abs(ground - horizon - EYE * unit) < 0.01, `${w}x${h}`);
        assert.ok(square.x <= 0 && square.x + square.width >= w, `${w}x${h}: wide enough`);
        assert.ok(square.y <= 0 && square.y + square.height >= h - 0.01, `${w}x${h}: high enough, ${square.y} ${square.height}`);
    }
});

test('what lies on the counters is in the window and behind the table, large enough for a finger on a phone', () => {
    for (const [w, h] of WINDOWS) for (const [name, { places }] of Object.entries(ROW)) {
        const { stall, scale, table, across, friend } = layoutOf(w, h, name);
        assert.ok(stall.x >= 0 && stall.x + stall.width <= (across ? table.box.x : w) + 0.01, `${w}x${h}`);
        if (!across) assert.ok(stall.y + places[0].front * scale < table.picture.y, `${w}x${h}: ${table.picture.y}`);
        if (w >= 360 && h >= 600) assert.ok((places[1].x - places[0].x) * scale >= 48, `${w}x${h}`);
        assert.ok(friend.x > 0 && friend.x < w);
        if (across) assert.ok(friend.x >= friend.tall * 0.33, `${w}x${h}: the window's edge cuts the dragon`);
    }
});

/** Where a point of the scene is seen while the eye is there (kit/pan.js), px in the window. */
const seenBy = ({ x, y, zoom }, w, h) => ([px, py]) => [(px - x) * zoom + w / 2, (py - y) * zoom + h / 2];

test('the table is a thing on the paving: the same eye sees it, its top grows as much as it comes nearer, and it is all there from where the child arrives', () => {
    for (const [w, h] of [...WINDOWS, [2560, 1080]]) {
        const { table: { picture, box }, across, horizon } = layoutOf(w, h), how = across ? TABLES.across : TABLES.upright, sy = picture.height / how.high;
        const back = picture.y + how.back * sy, near = picture.y + how.near * sy;
        assert.ok(Math.abs((near - horizon) / (back - horizon) - (how.front[1] - how.front[0]) / (how.far[1] - how.far[0])) < 0.001, `${w}x${h}: its sides run to the horizon`);
        assert.ok(Math.abs(back - box.y - how.deck[0] * box.height) < 0.01 && Math.abs(near - box.y - how.deck[1] * box.height) < 0.01, `${w}x${h}: what lies on it lies on its top`);
        assert.ok(near < h - 4 && box.x >= 0 && box.x + box.width <= w, `${w}x${h}: ${near}`);
        if (across) assert.ok(picture.x + picture.width > w, `${w}x${h}: where its picture ends is not seen`);
        assert.ok(existsSync(new URL(`../public/art/${picture.art}.webp`, import.meta.url)));
    }
});

test('beside a stall the table covers neither what lies on the counter nor the arrow that leads on', () => {
    const ARROW = 82; // px in the stall's picture: half of its length (market.css)
    for (const [w, h] of WINDOWS) for (const [name, { places, arrows }] of Object.entries(ROW)) {
        const { stall, scale, table: { picture }, across } = layoutOf(w, h, name), { back, near, far, front, wide, high } = TABLES.across;
        if (!across) continue;
        const begins = (y) => { const down = Math.min(1, Math.max(0, ((y - picture.y) * high / picture.height - back) / (near - back))); return picture.x + (far[0] + (front[0] - far[0]) * down) * picture.width / wide; };
        for (const { x, front: foot, wide: broad } of places) assert.ok(stall.x + (x + broad / 2) * scale <= begins(stall.y + foot * scale) + 1, `${w}x${h} ${name}`);
        for (const { x, y } of Object.values(arrows)) assert.ok(stall.x + (x + ARROW) * scale <= begins(stall.y + y * scale) + 6, `${w}x${h} ${name}: ${stall.x + (x + ARROW) * scale} ${begins(stall.y + y * scale)}`);
    }
});

test('the eye that has come near sees all that lies on the table, large enough for a finger and to be read, and never past the painting', () => {
    const css = readFileSync(new URL('../src/market/market.css', import.meta.url), 'utf8'), share = (rule, name) => parseFloat(css.match(new RegExp(`\\n${rule} \\{[^}]*?\\b${name}: ([\\d.]+)cq`))[1]) / 100;
    for (const [w, h] of WINDOWS) {
        const { table: { box, zoom, near, asks }, across } = layoutOf(w, h), rule = across ? '\\.market\\.across \\.market-till' : '\\.market-till';
        for (const eye of [near, asks]) {
            const seen = seenBy(eye, w, h), [left, top] = seen([0, 0]), [right, foot] = seen([w, h]);
            assert.ok(left <= 0.01 && top <= 0.01 && right >= w - 0.01 && foot >= h - 0.01, `${w}x${h}: ${[left, top, right, foot]}`);
        }
        const seen = seenBy(near, w, h), [left, top] = seen([box.x, box.y]), [right, foot] = seen([box.x + box.width, box.y + box.height]);
        assert.ok(left >= -0.01 && right <= w + 0.01 && top > 0 && foot <= h + 0.01, `${w}x${h}: ${[left, top, right, foot]}`);
        assert.equal(near.zoom, zoom, 'its letters are as large as they are laid out');
        if (w >= 360 && h >= 360) assert.ok(share(rule, 'height') * box.height * zoom / 2 >= 48 && (across ? 0.55 : 0.96) * box.width * zoom / 4 >= 48, `${w}x${h}: ${share(rule, 'height') * box.height * zoom / 2}`);
    }
});

test('what a question is about lies beside it, not under it', () => {
    const css = readFileSync(new URL('../src/market/market.css', import.meta.url), 'utf8');
    const [, away, most, share] = css.match(/\.across > \.clear-ask \{ left: auto; right: ([\d.]+)vw; translate: none; width: min\((\d+)px, (\d+)%\)/).map(Number);
    for (const [w, h] of WINDOWS) {
        const { table: { box, asks }, across } = layoutOf(w, h);
        if (!across) continue;
        assert.ok(Math.abs(askedFrom(w) - (w * (1 - away / 100) - Math.min(most, w * share / 100))) < 0.01, 'as the style sheet has it');
        const [left] = seenBy(asks, w, h)([box.x, 0]), [end] = seenBy(asks, w, h)([box.x + 0.34 * box.width, 0]);
        if (h >= 360) assert.ok(left > -0.05 * box.width * asks.zoom && end <= askedFrom(w) + 0.01, `${w}x${h}: ${left} .. ${end}, ${askedFrom(w)}`);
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
