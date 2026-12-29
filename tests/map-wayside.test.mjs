// Signposts, gates and springs of the hollow world: where they stand, where they lead, and what is asked there.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { hollowThings, HOLLOW_HOUSES } from '../scripts/area/invent/hollow.mjs';
import { HOLLOW } from '../src/data/hollowWorld.js';
import { COMPASS, GATE_PAIRS, GATE_VIEWS, WAYSIDE, WAYSIDE_THINGS, WAYSIDE_WORDS } from '../src/data/wayside.js';
import { WORK_SUMS } from '../src/data/workSums.js';
import { seeded } from '../src/dragons/random.js';
import { homeOf } from '../src/map/lands.js';
import { besideWayside, compassTask, directionOf, gateTo, shownFrom, waysideAround, waysideAt } from '../src/map/wayside.js';
import { worksAround } from '../src/map/works.js';
import { check } from '../src/tasks/tasks.js';

const IDS = HOLLOW.valleys.map(({ id }) => id);

test('each valley has its signpost and its gate, on open ground and apart from everything else', () => {
    assert.deepEqual(Object.keys(WAYSIDE).sort(), [...IDS].sort());
    const finds = hollowThings().filter(({ layer }) => layer === 'poi').map(({ parts: [at] }) => at);
    for (const { id, x, y } of HOLLOW.valleys) {
        assert.ok(WAYSIDE[id].sign && WAYSIDE[id].gate, id);
        for (const [kind, [dx, dy]] of Object.entries(WAYSIDE[id])) {
            const place = waysideAt(kind, id), near = waysideAround(place, 105);
            assert.equal(homeOf(place)?.id, id);
            assert.deepEqual(near.map(({ key }) => key), [`${kind}:${id}`]);
            assert.equal(worksAround(place, 90).length, 0);
            assert.ok(besideWayside(place));
            for (const [a, b] of [...finds, ...HOLLOW_HOUSES.map(({ at }) => at)]) assert.ok(Math.hypot(a - x - dx, b - y - dy) > 20, `${kind} ${id}`);
        }
    }
});

test('gates lead there and back again, and none next door', () => {
    assert.deepEqual(GATE_PAIRS.flat().sort(), [...IDS].sort());
    for (const id of IDS) {
        assert.equal(gateTo(gateTo(id)), id);
        const [a, b] = [id, gateTo(id)].map((one) => HOLLOW.valleys.find((valley) => valley.id === one));
        assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 2500);
    }
});

test('a signpost shows the nearest valley that is not found yet, and later another one every day', () => {
    for (const id of IDS) {
        let found = [id];
        while (found.length < IDS.length) { const next = shownFrom(id, found, 3); assert.ok(!found.includes(next)); found = [...found, next]; }
        assert.equal(new Set(IDS.map((_, day) => shownFrom(id, found, day))).size, IDS.length - 1);
        assert.ok(!IDS.map((_, day) => shownFrom(id, found, day)).includes(id));
    }
});

test('the points of the compass are right, and asked with four answers', () => {
    const name = (from, to) => COMPASS[directionOf(from, to)][0];
    assert.equal(name('lake', 'mountain'), 'Norden');
    assert.equal(name('lake', 'ice'), 'Nordwesten');
    assert.equal(name('lake', 'sky'), 'Osten');
    assert.equal(name('lake', 'fire'), 'Südosten');
    assert.equal(name('mountain', 'lake'), 'Süden');
    for (const from of IDS) for (const to of IDS.filter((id) => id !== from)) {
        const task = compassTask(from, to, seeded(from.length * 31 + to.length));
        assert.equal(new Set(task.choices).size, 4);
        assert.ok(task.choices.includes(task.answer) && check(task, task.answer), task.question);
        assert.ok(task.question.length <= 130 && task.question.endsWith('?') && !task.question.includes('das '), task.question);
        assert.ok(task.why.length <= 110, task.why);
    }
});

test('all that is said is short, and every picture and every sum is there', () => {
    for (const { art, sums } of Object.values(WAYSIDE_THINGS)) { assert.ok(existsSync(new URL(`../public/art/${art}.webp`, import.meta.url)), art); if (sums) assert.ok(WORK_SUMS[sums], sums); }
    for (const id of IDS) assert.ok(existsSync(new URL(`../public/art/${GATE_VIEWS[id]}.webp`, import.meta.url)), id);
    const { sign, gate, spring } = WAYSIDE_WORDS;
    assert.equal(gate.name('das Eistal'), 'Tor ins Eistal');
    assert.equal(`${sign.shows('das Eistal')} ${sign.fresh}`, 'Das Zeichen leuchtet: Dort geht es ins Eistal! Da warst du noch nie.');
    for (const said of [sign.hello, gate.hello, spring.hello]) assert.ok(said.length <= 74, said);
    for (const said of [gate.open, spring.empty, spring.enough, spring.water(3), spring.water(1)]) assert.ok(said.length <= 95, said);
});
