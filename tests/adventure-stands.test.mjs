// Which picture stands on a blocked tile of an adventure level, which way round and how large (src/adventure/stands.js, standing.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { speck } from '../src/adventure/look.js';
import { readIsland } from '../src/adventure/rules.js';
import { standingNames, standingOf } from '../src/adventure/standing.js';
import { variedStands } from '../src/adventure/stands.js';
import { FINALE, ISLANDS } from '../src/data/islands.js';

const LEVELS = [...ISLANDS, FINALE].map(readIsland);
const looks = (one) => `${one.kind} ${one.pick} ${one.flip}`;

test('two neighbours of a kind never show the same picture the same way round', () => {
    for (const island of LEVELS) {
        const list = standingOf(island), at = new Map(list.map((one) => [`${one.x},${one.y}`, one])), names = standingNames(island);
        for (const one of list) {
            assert.ok(one.pick >= 0 && one.pick < names(one.kind), `${island.id}: a picture that is there`);
            const right = at.get(`${one.x + 1},${one.y}`), below = at.get(`${one.x},${one.y + 1}`);
            if (right) assert.notEqual(looks(one), looks(right), `${island.id}: ${one.x},${one.y} and the one to its right`);
            if (below && names(one.kind) > 1) assert.notEqual(looks(one), looks(below), `${island.id}: ${one.x},${one.y} and the one before it`);
        }
        assert.deepEqual(standingOf(island), list, `${island.id}: always the same`);
    }
});

test('where a kind has three pictures, a row of it shows them all and none twice in a row', () => {
    const row = variedStands(Array.from({ length: 9 }, (_, x) => ({ x, y: 0, kind: 'tree' })), { names: () => 3, room: () => 0, some: speck });
    assert.equal(new Set(row.map((one) => one.pick)).size, 3);
    assert.ok(row.every((one) => one.aside === 0), 'the wood around a level gets its places from here alone');
    row.forEach((one, n) => { if (n) assert.notEqual(one.pick, row[n - 1].pick, `tiles ${n - 1} and ${n}`); });
});

test('only what covers nothing grows larger: no ground to walk on behind it, nothing to tap behind or beside it', () => {
    let large = 0;
    for (const island of LEVELS) {
        for (const one of standingOf(island)) {
            assert.ok(one.grown >= 0.88 && one.grown <= 2.5, `${island.id}: ${one.grown}`);
            if (one.grown <= 1.02) continue;
            large++;
            for (let back = 1; one.grown > 1.36 && back <= 3; back++) assert.ok(!['sand', 'grass'].includes(island.tiles[one.y - back]?.[one.x]) && !island.things.some((thing) => Math.abs(thing.x - one.x) <= 1 && thing.y === one.y - back), `${island.id}: ${one.x},${one.y} is tall and covers row ${one.y - back}`);
            assert.ok(!['sand', 'grass'].includes(island.tiles[one.y - 1]?.[one.x]), `${island.id}: ${one.x},${one.y} stands large before ground one walks on`);
            for (const thing of island.things) assert.ok(!(Math.abs(thing.x - one.x) <= 1 && (thing.y === one.y - 1 || thing.y === one.y)), `${island.id}: ${one.x},${one.y} stands large at ${thing.kind}`);
        }
    }
    assert.ok(large > 10, `${large} stand large`);
});

test('beside a river or the sea a tree stands on the dry side of its tile, and nowhere else aside', () => {
    const wet = (island, x, y) => ['river', 'sea'].includes(island.tiles[y]?.[x]);
    let aside = 0;
    for (const island of LEVELS) for (const one of standingOf(island)) {
        const left = wet(island, one.x - 1, one.y), right = wet(island, one.x + 1, one.y);
        assert.equal(Math.sign(one.aside), left === right ? 0 : left ? 1 : -1, `${island.id}: ${one.x},${one.y}`);
        assert.ok(Math.abs(one.aside) < 0.35, `${island.id}: ${one.x},${one.y} stays on its tile`);
        if (one.aside) aside++;
    }
    assert.ok(aside > 10, `${aside} stand aside`);
});
