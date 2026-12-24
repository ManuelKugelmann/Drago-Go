// The small things that move in the painted backgrounds: few, quiet, at places inside their painting, and the same at the same time.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { AMBIENT } from '../src/data/ambient.js';
import { CELLS, coverOf, momentOf, placesIn } from '../src/ambient/timing.js';

const all = Object.entries(AMBIENT).flatMap(([name, things]) => things.map((thing, i) => ({ thing, where: `${name} ${i} ${thing.kind}` })));
const BEAT = 0.15, times = Array.from({ length: 1200 }, (_, i) => i * BEAT); // three minutes

test('every line belongs to a painting that exists, at most three to one', () => {
    for (const [name, things] of Object.entries(AMBIENT)) {
        assert.ok(existsSync(new URL(`../public/art/${name}.webp`, import.meta.url)), name);
        assert.ok(things.length <= 3, name);
    }
    for (const { thing, where } of all) {
        assert.ok(thing.kind in CELLS && thing.size > 0 && thing.at.length > 0, where);
        if (thing.kind === 'lamp') assert.equal(thing.at.length, 1, where);
        else assert.ok(thing.takes > 0 && thing.takes <= thing.every, where);
        for (const [x, y] of thing.at) assert.ok(thing.kind === 'bird' || (x >= 0 && x <= 1 && y >= 0 && y <= 1), where);
    }
});

test('each of them is seen again and again, and nothing flashes', () => {
    for (const { thing, where } of all) {
        let before = momentOf(thing, 0)?.show ?? 0, seen = 0, most = 0;
        for (const time of times) {
            const now = momentOf(thing, time);
            assert.ok(!now || (now.show >= -1e-9 && now.show <= 1 && Number.isInteger(now.cell) && now.cell >= 0 && now.cell < CELLS[thing.kind] && now.at.every(Number.isFinite)), `${where} ${time}`);
            most = Math.max(most, Math.abs((now?.show ?? 0) - before));
            before = now?.show ?? 0;
            if (before > 0.1) seen++;
        }
        assert.ok(seen > 60, `${where}: seen in ${seen} pictures`);
        assert.ok(most < 0.36, `${where}: jumps by ${most.toFixed(2)}`);
    }
});

test('the same second shows the same picture', () => {
    for (const { thing } of all) assert.deepEqual(momentOf(thing, 47.25), momentOf(thing, 47.25));
});

test('a painting that fills a window keeps its middle in the middle', () => {
    const upright = coverOf([768, 1344], 360, 780), wide = coverOf([768, 1344], 1280, 720);
    assert.ok(Math.abs(upright.scale - 780 / 1344) < 1e-9 && Math.abs(upright.top) < 1e-9 && upright.left < 0);
    assert.ok(Math.abs(wide.scale - 1280 / 768) < 1e-9 && Math.abs(wide.left) < 1e-9 && wide.top < 0);
    for (const [{ scale, left, top }, w, h] of [[upright, 360, 780], [wide, 1280, 720]]) assert.ok(Math.abs(left + 384 * scale - w / 2) < 1e-9 && Math.abs(top + 672 * scale - h / 2) < 1e-9);
});

test('on every shape of window each painting has something that moves in it', () => {
    for (const [w, h] of [[360, 780], [320, 560], [800, 1280], [1280, 720]]) for (const [name, things] of Object.entries(AMBIENT)) {
        const place = coverOf([768, 1344], w, h), here = things.map((thing) => placesIn(thing, [768, 1344], place, w, h));
        assert.ok(here.some((places) => places.length), `${name} in ${w}x${h}`);
    }
    const place = coverOf([768, 1344], 360, 780);
    assert.deepEqual(placesIn({ kind: 'star', size: 0.05, at: [[0.02, 0.5], [0.5, 0.5]] }, [768, 1344], place, 360, 780), [[0.5, 0.5]]);
});
