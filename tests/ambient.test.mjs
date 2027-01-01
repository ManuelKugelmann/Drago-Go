// The small things that move in the painted backgrounds: few, quiet, at places inside their painting, and the same at the same time.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { AMBIENT } from '../src/data/ambient.js';
import { AMBIENT_GARDEN } from '../src/data/ambientGarden.js';
import { GAMES } from '../src/games/games.js';
import { CELLS, comesSoftly, coverOf, inSight, momentOf, placesIn } from '../src/ambient/timing.js';

const all = Object.entries(AMBIENT).flatMap(([name, things]) => things.map((thing, i) => ({ thing, where: `${name} ${i} ${thing.kind}` })));
const BEAT = 0.15, times = Array.from({ length: 1200 }, (_, i) => i * BEAT); // three minutes

test('every line belongs to a painting that exists, at most three to one', () => {
    for (const [name, things] of Object.entries(AMBIENT)) {
        const files = [name, name.replace(/^encounter-([\w-]+)-wide$/, 'deep/$1-wide-behind'), `deep/${name}-behind`]; // most wide paintings of the meetings and the hills of the seasons are there in layers only
        assert.ok(files.some((file) => existsSync(new URL(`../public/art/${file}.webp`, import.meta.url))), name);
        assert.ok(things.length <= 3, name);
    }
    for (const { thing, where } of all) {
        assert.ok(thing.kind in CELLS && thing.size > 0 && thing.at.length > 0, where);
        if (thing.kind === 'lamp') assert.ok(thing.at.length <= 2, where);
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

test('a drop falls to the end of its way, faster and faster; its ring opens there and fades', () => {
    const drop = { kind: 'drop', at: [[0.5, 0.2]], way: [0, 0.4], every: 4, takes: 3, size: 0.1 }, moments = [];
    for (let time = 0; moments.length < 60 && time < 20; time += 0.05) { const now = momentOf(drop, time); if (now && (moments.length || now.at[1] < 0.21)) moments.push(now); }
    const falling = moments.filter(({ cell }) => cell === 0), rings = moments.filter(({ cell }) => cell === 1), heights = falling.map(({ at }) => at[1]);
    assert.ok(falling.length > 10 && rings.length > 20);
    const steps = heights.slice(1).map((y, i) => y - heights[i]);
    assert.ok(steps.every((step, i) => i === 0 || step > steps[i - 1]) && heights.at(-1) > 0.52);
    for (const [i, { at, size, show }] of rings.entries()) assert.ok(Math.abs(at[1] - 0.6) < 1e-9 && (!i || (size > rings[i - 1].size && show < rings[i - 1].show)));
});

test('a spark rises, grows smaller and has gone out before it is at its end', () => {
    const spark = { kind: 'spark', at: [[0.5, 0.8]], way: [0, -0.5], every: 4, takes: 3, size: 0.03 }, moments = [];
    for (let time = 0; time < 12; time += 0.05) { const now = momentOf(spark, time); if (now) moments.push(now); else if (moments.length > 40) break; else moments.length = 0; }
    assert.ok(moments.at(-1).show < 0.05 && moments.at(-1).at[1] < 0.35 && moments.at(-1).size < 0.5);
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

test('a wide window shows the lower band of a game with sky: what moves is placed on that band, and there is something on it', () => {
    const { top, scale } = coverOf([768, 1344], 1280, 720, 0.8);
    assert.ok(Math.abs(top - (720 - 1344 * scale) * 0.8) < 1e-9);
    const moving = GAMES.filter(({ sky, art }) => sky && AMBIENT[art]); // a game that paints its own place over the painting has nothing moving behind it
    assert.ok(moving.length >= 4);
    for (const { art } of moving) for (const [w, h] of [[1280, 720], [568, 320], [800, 700]]) {
        const place = coverOf([768, 1344], w, h, 0.8);
        assert.ok(AMBIENT[art].some((thing) => placesIn(thing, [768, 1344], place, w, h).length), `${art} in ${w}x${h}`);
    }
});

test('garden: wherever the child has panned to, something moves within a while, and it never pops up', () => {
    for (const [time, lines] of Object.entries(AMBIENT_GARDEN)) {
        assert.ok(lines.length <= 3, time);
        for (const line of lines) {
            assert.ok(line.kind in CELLS, line.kind);
            for (const [x, y] of line.at) assert.ok(x > 0 && x < 1 && y > 0 && y + line.way[1] < 1, time);
            for (let left = 0; left <= 0.78; left += 0.06) {
                const here = inSight(line, [left, left + 0.22]); // an upright phone
                assert.ok(here, `${time} ${line.kind}: nothing at ${left}`);
                let begins = null;
                for (let t = 0; t < line.every && begins === null; t += 0.15) if (comesSoftly(here, t)) begins = t;
                assert.ok(begins !== null, `${time} ${line.kind}`);
                const moment = momentOf(here, begins);
                assert.ok(!moment || moment.show < 0.12);
            }
        }
    }
    assert.equal(inSight(AMBIENT_GARDEN.day[0], [0.041, 0.1]), null);
});
