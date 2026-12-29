// The small things on the ground of an adventure level: where they may stand, and the net they are drawn as.
import test from 'node:test';
import assert from 'node:assert/strict';
import { artNames } from '../src/adventure/art.js';
import { HEIGHT, groundOf } from '../src/adventure/deep/land.js';
import { kindFor, smallMesh, smallOf } from '../src/adventure/deep/small.js';
import { lookOf, speck } from '../src/adventure/look.js';
import { readIsland } from '../src/adventure/rules.js';
import { standingOf } from '../src/adventure/standing.js';
import { SMALL_ART, THING_ART } from '../src/data/adventureArt.js';
import { FINALE, ISLANDS } from '../src/data/islands.js';

const LEVELS = [...ISLANDS, FINALE].map(readIsland), SHARE = 0.16;
const laid = (island) => { const ground = groundOf(island, Boolean(lookOf(island).closed)); return { ground, things: smallOf(island, ground, standingOf(island), speck, SHARE) }; };

test('small things stand only on level, free ground; those beside a thing that is tapped know it', () => {
    for (const island of LEVELS) {
        const { ground, things } = laid(island), trees = standingOf(island);
        for (const { x, z, lie, alone } of things) {
            const column = Math.floor(x), tiles = [Math.floor(z - 0.5), Math.floor(z + 0.5)], where = `${island.id} ${x.toFixed(2)}, ${z.toFixed(2)}`;
            assert.ok(x - column >= 0.2 - 1e-9 && x - column <= 0.8 + 1e-9, `${where}: at the side of its tile`);
            assert.notEqual(tiles[0], tiles[1], `${where}: not at the seam of two tiles`);
            for (const row of tiles) {
                assert.equal(ground.lie(column, row), lie, `${where}: other ground`);
                assert.equal(ground.heightOf(column, row), HEIGHT[lie], `${where}: a bridge or ice`);
                assert.ok(!trees.some((tree) => tree.x === column && tree.y === row), `${where}: under a tree`);
                assert.ok(!island.things.some((thing) => thing.x === column && thing.y === row), `${where}: on a thing`);
                assert.ok(!island.things.some((thing) => thing.kind === 'power' && Math.abs(thing.x - column) <= 1 && Math.abs(thing.y - row) <= 1), `${where}: beside a spot for an ability`);
            }
            assert.equal(alone, !island.things.some((thing) => Math.abs(thing.x - column) <= 1 && tiles.some((row) => Math.abs(thing.y - row) <= 1)), `${where}: alone?`);
        }
    }
});

test('they come in groups of two or three with open ground between, some before the seam and some behind it, the same every time', () => {
    let before = 0, behind = 0, levels = 0;
    for (const island of LEVELS) {
        const { things } = laid(island), groups = new Map();
        for (const thing of things) { const key = `${Math.floor(thing.x)},${Math.round(thing.z)}`; groups.set(key, [...(groups.get(key) ?? []), thing]); }
        for (const [key, group] of groups) {
            assert.ok(group.length === 2 || group.length === 3, `${island.id} ${key}: ${group.length} in a group`);
            const [x, y] = key.split(',').map(Number);
            for (const [dx, dy] of [[1, 0], [-1, 1], [0, 1], [1, 1]]) assert.ok(!groups.has(`${x + dx},${y + dy}`), `${island.id} ${key}: a group right beside it`);
            assert.ok(group.some((one) => one.turned) && group.some((one) => !one.turned));
            const sizes = group.map((one) => one.size).sort((a, b) => a - b);
            assert.ok(sizes[0] >= 0 && sizes.at(-1) <= 1 && sizes.at(-1) - sizes[0] >= 0.6, `${island.id} ${key}: sizes ${sizes} are too much alike`);
        }
        for (const { z } of things) if (z > Math.round(z)) before++; else behind++;
        assert.ok(things.length <= 0.5 * island.width * island.height / 3, `${island.id}: ${things.length} small things are too many`);
        assert.deepEqual(things, laid(island).things);
        assert.deepEqual(things.map(({ z }) => z), things.map(({ z }) => z).sort((a, b) => a - b)); // the farthest first: so they are painted
        if (things.length) levels++;
    }
    assert.ok(before > 10 && behind > 10, `${before} before the feet, ${behind} behind them`);
    assert.ok(levels >= LEVELS.length - 2, `only ${levels} of ${LEVELS.length} levels have any`);
});

test('fewer groups for a weaker device, none where nothing is asked for', () => {
    const count = (share) => LEVELS.reduce((sum, island) => sum + smallOf(island, groundOf(island, Boolean(lookOf(island).closed)), standingOf(island), speck, share).length, 0);
    assert.equal(count(0), 0);
    assert.ok(count(0.08) < count(0.16));
});

test('every kind of level has its small things: pictures that load with the level, and all smaller than what is tapped', () => {
    const tapped = new Set(JSON.stringify(THING_ART).match(/"(?:adventure|encounter|sprites)\/[^"]+"/g).map((name) => name.slice(1, -1)));
    for (const island of new Map(LEVELS.map((one) => [one.theme, one])).values()) {
        const { theme } = island;
        const kinds = ['high', 'low'].flatMap((how) => SMALL_ART[theme]?.[how] ?? []);
        assert.ok(kinds.length >= 1 && ['high', 'low'].flatMap((how) => SMALL_ART[theme][how]).length <= 4, `${theme}: one to four kinds fit into its picture`);
        for (const { name, drawn, tall: [least, most], toGround } of kinds) {
            assert.ok(artNames(island, false).includes(name), `${theme}: ${name} is not loaded`);
            assert.ok(!tapped.has(name), `${theme}: ${name} is the picture of a thing that is tapped`);
            assert.ok(['tuft', 'flowers', 'pebble'].includes(drawn));
            assert.ok(least > 0.1 && least <= most && most <= 0.4, `${theme}: ${name} is ${least} to ${most} tiles tall`);
            assert.ok(toGround >= 0 && toGround <= 0.7);
        }
    }
});

test('the kinds of a ground come as often as their share says', () => {
    const kinds = [{ id: 'a', often: 3, anywhere: true }, { id: 'b', often: 1 }];
    assert.deepEqual([0, 0.5, 0.74, 0.76, 0.999, 1].map((pick) => kindFor(kinds, { pick, alone: true }).id), ['a', 'a', 'a', 'b', 'b', 'b']);
    assert.equal(kindFor([{ id: 'only' }], { pick: 0.3, alone: true }).id, 'only');
    // beside a thing that is tapped only what cannot be taken for one
    assert.deepEqual([0, 0.9].map((pick) => kindFor(kinds, { pick, alone: false }).id), ['a', 'a']);
    assert.equal(kindFor([{ id: 'pebble' }], { pick: 0.3, alone: false }), null);
});

test('in the levels as they are: no pebble and no flowers beside a thing that is tapped', () => {
    for (const island of LEVELS) {
        for (const thing of laid(island).things) {
            const kind = kindFor(SMALL_ART[island.theme ?? 'island'][thing.lie], thing);
            if (!thing.alone) assert.ok(kind === null || kind.drawn === 'tuft', `${island.id}: ${kind?.name} beside a thing`);
        }
    }
});

test('the net: an upright piece for each, on its ground, as wide as its picture is, turned where asked, in the order given', () => {
    const things = [{ x: 2.5, z: 3.9, lie: 'high', size: 0, turned: false }, { x: 4.25, z: 5.1, lie: 'low', size: 1, turned: true }];
    const looks = (thing) => ({ cell: [0.25, 0.1, 0.5, 0.9], shape: 2, tall: thing.lie === 'low' ? [0.1, 0.2] : [0.3, 0.4] });
    const { positions, uvs, colors } = smallMesh(things, looks, (thing, tall) => tall * (thing.lie === 'low' ? 1.5 : 2)), corner = (n) => [...positions.slice(n * 3, n * 3 + 3), ...uvs.slice(n * 2, n * 2 + 2)];
    assert.equal(positions.length, 2 * 6 * 3);
    assert.equal(colors.length, 2 * 6 * 4);
    const close = (a, b) => a.forEach((value, i) => assert.ok(Math.abs(value - b[i]) < 1e-9, `${a} is not ${b}`));
    close(corner(0), [2.2, HEIGHT.high, 3.9, 0.25, 0.9]); // lower left: 0.3 tall and twice as wide
    close(corner(4), [2.8, HEIGHT.high + 0.6, 3.9, 0.5, 0.1]); // upper right: made twice as tall there
    close(corner(6), [4.05, HEIGHT.low, 5.1, 0.5, 0.9]); // the second, turned: its picture's right side is at the left
    close(corner(10), [4.45, HEIGHT.low + 0.3, 5.1, 0.25, 0.1]);
    for (let n = 0; n < 12; n++) assert.equal(positions[n * 3 + 2], n < 6 ? 3.9 : 5.1); // upright: one depth for each
});
