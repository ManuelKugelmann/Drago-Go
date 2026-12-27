import test from 'node:test';
import assert from 'node:assert/strict';
import { MATERIALS } from '../src/care/materials.js';
import { GARDEN_ART } from '../src/data/gardenArt.js';
import { CANNOT, LAND_THINGS } from '../src/data/landThings.js';
import { afterBuild, afterDig, buildPlan, digPlan } from '../src/land/build.js';
import { cellAt, isFree, validLand, withCell } from '../src/land/cells.js';
import { bears, pricesOf, relooked, standPlan, thingAt, withThing } from '../src/land/garden.js';
import { createGround } from '../src/land/ground.js';
import { columnsOf, groundOf, roomOf, validThings } from '../src/land/room.js';

const ground = createGround(777), lawn = ground.lawnAt(0), fresh = () => validLand(null, 777); // the lawn is level beside the gate
const set = (land, kind, column, row = lawn - 3) => { const plan = standPlan(ground, land, kind, [column, row]); assert.ok(plan.thing, `${kind}: ${plan.why}`); return withThing(land, plan.thing); };

test('every garden thing has a picture, looks, a price out of the purse, and a foot on the ground', () => {
    for (const [kind, { name, tall, boxes, price, looks, glows, shines }] of Object.entries(LAND_THINGS)) {
        assert.ok(name && tall > 0 && GARDEN_ART[kind], kind);
        assert.ok(looks.length > 1, `${kind} has looks`);
        assert.ok(Object.keys(price).length && Object.entries(price).every(([material, many]) => MATERIALS.includes(material) && many > 0), `${kind} costs something`);
        assert.ok(boxes.some(([, up]) => !up) && boxes.every(([, up, wide, high]) => up >= 0 && wide > 0 && high > 0), `${kind} stands`);
        const top = Math.max(...boxes.map(([, up, , high]) => up + high));
        assert.ok(top >= tall * 2 && top < tall * 2 + 1, `${kind} is ${tall} m tall and takes ${top} cells of height`);
        const [first, end] = columnsOf(kind), wide = GARDEN_ART[kind][2] / GARDEN_ART[kind][3] * tall * 2; // cells its picture is wide
        assert.ok(Math.abs(end - first - wide) < 1.3, `${kind}: its room (${end - first}) is as wide as its picture (${wide.toFixed(1)})`);
        assert.equal(Boolean(glows), Boolean(shines), kind);
    }
    assert.ok(Object.values(LAND_THINGS).some(({ glows }) => glows), 'one of them shines at night');
});

test('a thing stands on the ground under the finger, with its middle there, and takes its room', () => {
    let land = fresh();
    const { thing, price } = standPlan(ground, land, 'bench', [0, lawn - 5]);
    assert.deepEqual({ x: thing.x, y: thing.y }, { x: 0, y: lawn - 1 }, 'it sinks to the lawn');
    assert.deepEqual(standPlan(ground, land, 'bench', [0, lawn + 1]).thing, thing, 'a tap on the ground puts it on top');
    assert.ok(LAND_THINGS.bench.looks.includes(thing.look));
    assert.deepEqual(price, { stone: 0, wood: 4, crystal: 0, fibre: 0 });
    land = withThing(land, thing);
    assert.deepEqual(roomOf(thing), [[0, lawn - 1], [1, lawn - 1]]);
    assert.deepEqual(groundOf(thing), [[0, lawn], [1, lawn]]);
    assert.equal(thingAt(land.things, 1, lawn - 1), thing);
    assert.equal(thingAt(land.things, 2, lawn - 1), null);
    assert.ok(bears(land.things, 0, lawn) && !bears(land.things, 2, lawn));
    const refused = standPlan(ground, land, 'basket', [1, lawn - 1]);
    assert.equal(refused.why, 'full', 'never in each other');
    assert.deepEqual({ kind: refused.wanted.kind, x: refused.wanted.x, y: refused.wanted.y }, { kind: 'basket', x: 1, y: lawn - 1 }, 'where it would stand is told all the same');
    let other = relooked(land, thing);
    const seen = new Set([thing.look]);
    for (let n = 1; n < LAND_THINGS.bench.looks.length; n++) { seen.add(other.things[0].look); other = relooked(other, other.things[0]); }
    assert.equal(seen.size, LAND_THINGS.bench.looks.length, 'a tap goes through all its looks');
    assert.deepEqual(other.things, [thing], 'and comes back to the first; it stays where it is');
    assert.deepEqual(validLand(JSON.parse(JSON.stringify(land)), 5), land, 'it is kept');
});

test('never in a wall, never on uneven ground or on a lump; small ones stand on a floor the child built, plants only in earth', () => {
    let land = fresh();
    land = afterBuild(ground, land, 'stone', { sets: [[2, lawn - 1]] });
    assert.equal(standPlan(ground, land, 'bench', [1, lawn - 1]).why, 'full', 'a wall is in its room');
    assert.equal(standPlan(ground, land, 'house', [3, lawn - 1]).why, 'full');
    land = withCell(ground, fresh(), 1, lawn, 'air');
    assert.equal(standPlan(ground, land, 'bench', [0, lawn - 1]).why, 'uneven', 'one of its feet has no ground');
    land = afterBuild(ground, fresh(), 'plank', { sets: [[-1, lawn - 3], [0, lawn - 3], [1, lawn - 3], [2, lawn - 3]] });
    const high = standPlan(ground, land, 'basket', [0, lawn - 6]);
    assert.equal(high.thing.y, lawn - 4, 'a small thing stands on the floor');
    assert.equal(standPlan(ground, land, 'fountain', [0, lawn - 6]).why, 'floor');
    assert.equal(standPlan(ground, land, 'bush', [0, lawn - 6]).why, 'earth');
    assert.ok(standPlan(ground, land, 'bush', [0, lawn - 1]).thing, 'under the floor there is room for a bush');
    assert.equal(standPlan(ground, land, 'tree', [0, lawn - 1]).why, 'full', 'but not for a tree');
    for (const why of ['full', 'uneven', 'floor', 'earth']) assert.ok(CANNOT[why]);
});

test('a dragon can walk through the arch; a lantern stands in it', () => {
    let land = set(fresh(), 'arch', 0);
    const [arch] = land.things;
    assert.ok(!thingAt(land.things, 0, lawn - 1) && thingAt(land.things, arch.x, lawn - 1) && thingAt(land.things, 0, lawn - 5));
    land = set(land, 'lantern', 0);
    assert.equal(land.things.length, 2);
});

test('the shovel takes a thing away whole and gives all of its price back; the ground under it stays, no piece is set into it', () => {
    let land = set(set(fresh(), 'fence', 0), 'lantern', 5);
    const [fence, lantern] = land.things;
    assert.deepEqual(digPlan(ground, land, groundOf(fence)).takes, [], 'the ground that bears it stays');
    assert.equal(buildPlan(ground, land, 'stone', roomOf(fence)).sets.length, 0);
    const plan = digPlan(ground, land, [roomOf(fence)[0], roomOf(fence)[1], roomOf(lantern)[0]]);
    assert.deepEqual(plan.things, [fence, lantern]);
    assert.deepEqual(plan.takes, []);
    assert.deepEqual(plan.back, pricesOf([fence, lantern]));
    assert.deepEqual(plan.back, { stone: 0, wood: 7, crystal: 1, fibre: 0 });
    land = afterDig(ground, land, plan);
    assert.deepEqual(land.things, []);
    assert.ok(roomOf(fence).every(([x, y]) => isFree(cellAt(ground, land, x, y))));
    assert.equal(digPlan(ground, land, groundOf(fence)).takes.length, groundOf(fence).length, 'now the ground can be dug');
});

test('a broken store of things does no harm', () => {
    const kept = validThings([{ kind: 'bench', look: 'wood', x: 0, y: -1 }, { kind: 'bench', look: 'green', x: 1, y: -1 }, { kind: 'gold', look: 'wood', x: 9, y: 0 },
        { kind: 'basket', look: 'purple', x: 5, y: 0 }, { kind: 'basket', look: 'red', x: 5.5, y: 0 }, null, 'x']);
    assert.deepEqual(kept, [{ kind: 'bench', look: 'wood', x: 0, y: -1 }], 'unknown kinds and looks, half cells, and one that stands in another are left out');
    assert.deepEqual(validThings('x'), []);
});
