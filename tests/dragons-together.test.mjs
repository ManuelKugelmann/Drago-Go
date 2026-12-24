// Two dragons that play with each other.
import test from 'node:test';
import assert from 'node:assert/strict';
import { beatsOf, GAME_NAMES, longOf, nearOf, nextGame, pauseOf, rowOf } from '../src/dragons/together/games.js';

const seeded = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

test('in every game both have something to do and stand at their places again at the end', () => {
    for (const name of GAME_NAMES) for (const run of [0.8, 3]) {
        const beats = beatsOf(name, run), at = [0, 0];
        assert.ok(beats.every((beat, i) => beat.at >= 0 && (!i || beat.at >= beats[i - 1].at)), name);
        assert.deepEqual([...new Set(beats.map(({ who }) => who))].sort(), [0, 1], name);
        for (const { who, does } of beats) if (does.to !== undefined) { assert.ok(does.seconds > 0); at[who] = does.to; }
        assert.deepEqual(at, [0, 0], name);
        assert.ok(longOf(beats) >= beats.at(-1).at + 0.1 && longOf(beats) < 15, name);
    }
});

test('nobody walks on before the last way is behind it', () => {
    for (const run of [0.8, 3]) for (const who of [0, 1]) {
        const ways = beatsOf('tag', run).filter((beat) => beat.who === who && beat.does.seconds);
        ways.forEach((way, i) => assert.ok(!i || way.at >= ways[i - 1].at + ways[i - 1].does.seconds, `${who} ${i}`));
    }
});

test('neighbours play, each may begin, and no game comes twice running', () => {
    const chance = seeded(7), pairs = new Set();
    assert.equal(nextGame(1, null, chance), null);
    let before = null;
    for (let i = 0; i < 400; i++) {
        const next = nextGame(3, before, chance);
        assert.notEqual(next.game, before?.game);
        assert.equal(Math.abs(next.pair[0] - next.pair[1]), 1);
        pairs.add(next.pair.join());
        before = next;
    }
    assert.deepEqual([...pairs].sort(), ['0,1', '1,0', '1,2', '2,1']);
    assert.ok(pauseOf(() => 0) >= 5 && pauseOf(() => 1) <= 20);
});

test('they come no nearer than where they would touch, and run only where there is room for it', () => {
    assert.equal(nearOf([68, 68], 181), 1 - 136 / 181);
    assert.equal(nearOf([68, 68], -181), 1 - 136 / 181);
    assert.equal(nearOf([100, 100], 181), 0);
    for (const near of [1, 0.4, 0.25, 0.12]) for (const run of [0.8, 3]) {
        const beats = beatsOf('tag', run, near), at = [0, 0];
        // both walk towards each other: together they never take more of the way than is free
        for (const { who, does } of beats) if (does.to !== undefined) { at[who] = does.to; assert.ok(at[0] + at[1] <= near + 1e-9 && does.seconds > 0, `near ${near}: ${at}`); }
        assert.deepEqual(at, [0, 0]);
    }
    assert.deepEqual(beatsOf('tag', 2), beatsOf('tag', 2, 1));
    assert.ok(beatsOf('tag', 2).some(({ does }) => does.to === 0.4), 'with room they run as far as before');
    const chance = seeded(11), games = (near) => { const all = new Set(); let before = null; for (let i = 0; i < 200; i++) { before = nextGame(3, before, chance, near); all.add(before.game); } return all; };
    assert.ok(games(() => 0.1).has('tag') && !games(() => 0.09).has('tag') && games(() => 0).size === GAME_NAMES.length - 1);
    // only the pair without room leaves it out
    const chosen = seeded(5); let before = null;
    for (let i = 0; i < 300; i++) { before = nextGame(3, before, chosen, (left) => (left ? 0.3 : 0)); assert.ok(before.game !== 'tag' || Math.min(...before.pair) === 1); }
});

const at = [{ id: 'a', room: 'play', x: 660 }, { id: 'b', room: 'nest', x: 100 }, { id: 'c', room: 'play', x: 520 }, { id: 'd', room: 'nook', x: 900 }, { id: 'e', room: 'nook', x: 960 }];

test('those in one cavern play, from left to right, and only who has nothing else to do', () => {
    assert.deepEqual(rowOf(at, () => true, () => 0).map(({ id }) => id), ['c', 'a']);
    assert.deepEqual(rowOf(at, () => true, () => 0.99).map(({ id }) => id), ['d', 'e']);
    assert.deepEqual(rowOf(at, (id) => id !== 'a', () => 0).map(({ id }) => id), ['d', 'e']);
    assert.deepEqual(rowOf(at, (id) => id === 'b', () => 0), []);
});
