import test from 'node:test';
import assert from 'node:assert/strict';
import { MATERIALS } from '../src/care/materials.js';
import { GARDEN_ART } from '../src/data/gardenArt.js';
import { STEPS } from '../src/data/garden.js';
import { BRIDGE_ART, CANNOT, LAND_THINGS, THING_SUMS } from '../src/data/landThings.js';
import { SIZES } from '../src/data/sizes.js';
import { afterBuild, afterDig, buildPlan, digPlan } from '../src/land/build.js';
import { cellAt, isFree, validLand, withCell } from '../src/land/cells.js';
import { bears, deckRise, freePlace, pricesOf, relooked, rowPlan, spanPlan, standPlan, thingAt, walkerSees, walksOn, withThing } from '../src/land/garden.js';
import { isAsked, sumsFor, thingQuestion } from '../src/land/garden-sums.js';
import { createGround } from '../src/land/ground.js';
import { wayTo } from '../src/land/roam.js';
import { columnsOf, deckOf, groundOf, roomOf, validThings } from '../src/land/room.js';

const ground = createGround(777), lawn = ground.lawnAt(0), fresh = () => validLand(null, 777); // the lawn is level beside the gate
const set = (land, kind, column, row = lawn - 3) => { const plan = standPlan(ground, land, kind, [column, row]); assert.ok(plan.thing, `${kind}: ${plan.why}`); return withThing(land, plan.thing); };

test('every garden thing has a picture, looks, a price out of the purse, and a foot on the ground', () => {
    for (const [kind, { name, tall, boxes, price, looks, glows, shines, plank }] of Object.entries(LAND_THINGS)) {
        assert.ok(name && tall > 0 && GARDEN_ART[kind], kind);
        assert.ok(looks.length > 1, `${kind} has looks`);
        assert.ok(Object.keys(price).length && Object.entries(price).every(([material, many]) => MATERIALS.includes(material) && many > 0), `${kind} costs something`);
        assert.ok(boxes.some(([, up]) => !up) && boxes.every(([, up, wide, high]) => up >= 0 && wide > 0 && high > 0), `${kind} stands`);
        const top = Math.max(...boxes.map(([, up, , high]) => up + high));
        assert.ok(top >= tall * 2 && top < tall * 2 + 1, `${kind} is ${tall} m tall and takes ${top} cells of height`);
        const [first, end] = columnsOf(kind), wide = GARDEN_ART[kind][2] / GARDEN_ART[kind][3] * tall * 2; // cells its picture is wide
        if (plank) assert.ok(end - first === plank.least * plank.long && plank.most > plank.least && plank.thick > 0, `${kind}: its boxes are those of the shortest one`);
        else assert.ok(Math.abs(end - first - wide) < 1.3, `${kind}: its room (${end - first}) is as wide as its picture (${wide.toFixed(1)})`);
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

test('a thing that is taken in hand is shown where it has room, away from the dragon', () => {
    const land = set(fresh(), 'bench', 0);
    assert.deepEqual(freePlace(ground, land, 'basket', [0, lawn], 4, [-4, -3]), [-1, lawn], 'the nearest free column');
    assert.deepEqual(freePlace(ground, land, 'basket', [0, lawn], 4, [-2, -1]), [2, lawn], 'not where the dragon stands');
    assert.deepEqual(freePlace(ground, fresh(), 'basket', [0, lawn], 4, [-4, -3]), [0, lawn]);
    assert.equal(freePlace(ground, land, 'basket', [0, lawn], 1, [-1, 2]), null, 'no room within reach');
});

test('a broken store of things does no harm', () => {
    const kept = validThings([{ kind: 'bench', look: 'wood', x: 0, y: -1 }, { kind: 'bench', look: 'green', x: 1, y: -1 }, { kind: 'gold', look: 'wood', x: 9, y: 0 },
        { kind: 'basket', look: 'purple', x: 5, y: 0 }, { kind: 'basket', look: 'red', x: 5.5, y: 0 }, null, 'x']);
    assert.deepEqual(kept, [{ kind: 'bench', look: 'wood', x: 0, y: -1 }], 'unknown kinds and looks, half cells, and one that stands in another are left out');
    assert.deepEqual(validThings('x'), []);
});

test('a drag with a thing in hand sets as many as fit side by side; a tap or a narrow drag sets one under the finger', () => {
    const land = fresh(), wide = columnsOf('bench')[1] - columnsOf('bench')[0];
    const row = rowPlan(ground, land, 'bench', [-3, lawn - 1], [2, lawn - 2]);
    assert.equal(row.things.length, 3, 'six columns hold three benches of two');
    assert.deepEqual(row.things.map(({ x }) => x), [-3, -1, 1]);
    assert.deepEqual({ span: row.span, each: row.each }, { span: 6, each: wide });
    assert.deepEqual(row.price, { stone: 0, wood: 12, crystal: 0, fibre: 0 });
    assert.deepEqual(rowPlan(ground, land, 'bench', [2, lawn - 2], [-3, lawn - 1]).things, row.things, 'from the right it is the same row');
    assert.equal(rowPlan(ground, land, 'bench', [-3, lawn - 1], [1, lawn - 1]).things.length, 2, 'five columns hold two');
    const one = rowPlan(ground, land, 'bench', [0, lawn - 1], [0, lawn - 1]);
    assert.deepEqual(one.things, [standPlan(ground, land, 'bench', [0, lawn - 1]).thing]);
    assert.equal(rowPlan(ground, land, 'fence', [-1, lawn - 1], [2, lawn - 1]).things.length, 1, 'a drag narrower than two of them is one under the finger');
    const walled = afterBuild(ground, land, 'stone', { sets: [[-1, lawn - 1]] }), partly = rowPlan(ground, walled, 'bench', [-3, lawn - 1], [2, lawn - 1]);
    assert.deepEqual([partly.things.length, partly.not.length, partly.why], [2, 1, 'uneven'], 'one that cannot stand is left out, the others stand');
    assert.deepEqual(partly.price, { stone: 0, wood: 8, crystal: 0, fibre: 0 });
});

test('several things at once are a sum, one alone only if it costs ten pieces and more; the sums fit the grade', () => {
    let seed = 11;
    const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const price = (kind, many = 1) => pricesOf(Array(many).fill({ kind })), have = { stone: 9, wood: 40, crystal: 2, fibre: 30 };
    assert.ok(!isAsked(1, price('bench')) && !isAsked(1, price('fountain')) && isAsked(1, price('tree')) && isAsked(1, price('house')) && isAsked(2, price('basket', 2)));
    assert.equal(THING_SUMS.single, 10);

    const fences = { many: 3, each: 6, span: 18, one: price('fence'), have, grade: 3 };
    assert.deepEqual(sumsFor(fences).map(({ kind, wanted }) => [kind, wanted]), [['fit', 3], ['cost', 15], ['left', 25]]);
    assert.deepEqual(sumsFor({ ...fences, span: 19 }).map(({ kind }) => kind), ['cost', 'left'], 'what does not go without a rest is not divided');
    assert.deepEqual(sumsFor({ ...fences, grade: 1 }), [], 'no times tables in the first class, and 40 is beyond its numbers');
    assert.deepEqual(sumsFor({ ...fences, grade: 1, have: { ...have, wood: 18 } }).map(({ kind, wanted }) => [kind, wanted]), [['left', 3]]);
    assert.deepEqual(sumsFor({ ...fences, have: { ...have, wood: 12 } }).map(({ kind }) => kind), ['fit', 'cost'], 'nothing is left of what the purse does not hold');
    const tree = { many: 1, each: 10, span: 1, one: price('tree'), have, grade: 2 };
    assert.deepEqual(sumsFor(tree).map(({ kind, wanted }) => [kind, wanted]), [['left', 32], ['left', 26], ['sum', 12]]);

    let last = null;
    const kinds = new Set();
    for (let n = 0; n < 40; n++) {
        const question = thingQuestion(fences, last, 2 + n % 4, random);
        assert.notEqual(question.kind, last, 'never the same kind of sum twice in a row');
        assert.ok(question.answers.length >= 2 && question.answers.length <= THING_SUMS.answers && question.answers.length === Math.min(4, 2 + n % 4));
        assert.equal(new Set(question.answers).size, question.answers.length);
        const wanted = { fit: 3, cost: 15, left: 25 }[question.kind];
        assert.equal(Number(question.answers[question.right]), wanted);
        assert.ok(question.line.endsWith(`= ${wanted}`) && question.text.endsWith('?') && question.key);
        kinds.add(question.kind);
        last = question.kind;
    }
    assert.equal(kinds.size, 3);
    assert.equal(thingQuestion({ ...fences, grade: 1 }, null, 3, random), null, 'nothing fits this child: they are simply set');
    assert.match(thingQuestion({ ...tree, have: { ...have, wood: 500, fibre: 500 } }, null, 3, random).text, /^8 Holz und 4 Fasern\. Wie viele Stücke zusammen\?$/);
    assert.match(thingQuestion({ many: 1, each: 7, span: 1, one: price('house'), have: { stone: 2000, wood: 2000, crystal: 0, fibre: 2000 }, grade: 3 }, null, 3, random).text, /^6 Steine, 12 Holz und 4 Fasern\./);
});

/** A land with a ditch: the lawn's columns from..to dug so many rows deep. */
const ditch = (from, to, deep = 2, land = fresh()) => afterDig(ground, land, { takes: Array.from({ length: to - from + 1 }, (_, n) => from + n).flatMap((x) => Array.from({ length: deep }, (_, row) => [x, lawn + row])) });

test('a bridge lies over a ditch from bank to bank, as long as whole planks make it, and no further than planks reach', () => {
    const { plank } = LAND_THINGS.bridge, L = -5; // the left bank's last column
    for (let x = -6; x <= 5; x++) assert.equal(ground.lawnAt(x), lawn, 'the lawn is level here');
    for (const [gap, wide] of [[1, 4], [2, 4], [3, 6], [4, 6], [5, 8], [6, 8]]) {
        const land = ditch(L + 1, L + gap), plan = spanPlan(ground, land, 'bridge', [L + 1, lawn - 4]);
        assert.equal(plan.why, null, `a ditch of ${gap}`);
        assert.deepEqual({ ...plan.things[0], look: 0 }, { kind: 'bridge', look: 0, x: L, y: lawn - 1, wide }, `a ditch of ${gap}`);
        assert.deepEqual([plan.many, plan.span, plan.each], [wide / plank.long, wide, plank.long]);
        assert.deepEqual(plan.price, { stone: 0, wood: 2 * wide / plank.long, crystal: 0, fibre: 0 });
        assert.deepEqual(spanPlan(ground, land, 'bridge', [L + gap, lawn + 1]).things, plan.things, 'wherever the ditch is tapped, and in it too');
        assert.ok(L + wide - 1 >= L + gap + 1, 'an end on each bank');
    }
    const far = spanPlan(ground, ditch(L + 1, L + 7), 'bridge', [L + 3, lawn - 2]);
    assert.deepEqual([far.things.length, far.why, far.not[0].wide], [0, 'far', plank.least * plank.long]);
    const level = spanPlan(ground, fresh(), 'bridge', [0, lawn - 2]); // the lawn lies between two rises, further apart than planks reach
    assert.deepEqual([level.things.length, level.why, level.not[0].y], [0, 'far', lawn - 1], 'level ground has no ditch to lie over');
    assert.equal(spanPlan(ground, ditch(L + 1, 14), 'bridge', [L + 2, lawn - 2]).why, 'ditch', 'nor has a ditch without another bank');
    const dug = ditch(L + 1, L + 2), R = L + 3;
    assert.equal(spanPlan(ground, afterBuild(ground, dug, 'earth', { sets: [[R, lawn - 1]] }), 'bridge', [L + 1, lawn - 3]).why, 'banks', 'both banks at one height');
    assert.equal(spanPlan(ground, afterBuild(ground, dug, 'stone', { sets: [[L + 1, lawn - 1]] }), 'bridge', [L + 2, lawn - 3]).why, 'full', 'no wall in its way');
    assert.equal(spanPlan(ground, set(dug, 'basket', R), 'bridge', [L + 1, lawn - 3]).why, 'full', 'nor a thing where its end lies');
    const floored = afterBuild(ground, ditch(R, R, 1, dug), 'plank', { sets: [[R, lawn]] });
    assert.equal(spanPlan(ground, floored, 'bridge', [L + 1, lawn - 3]).why, 'floor', 'its ends lie on firm ground');
});

test('a bridge bears the dragon, lies on its two ends, and comes away whole with all its planks', () => {
    const L = -4, R = 1; // the banks' columns beside a ditch of four
    let land = ditch(L + 1, R - 1);
    const [bridge] = spanPlan(ground, land, 'bridge', [-2, lawn - 2]).things;
    land = withThing(land, bridge);
    assert.deepEqual([bridge.x, bridge.wide], [L, 6]);
    assert.deepEqual(groundOf(bridge), [[L, lawn], [R, lawn]]);
    assert.equal(deckOf(bridge).length, 6);
    assert.ok(bears(land.things, L, lawn) && bears(land.things, R, lawn) && !bears(land.things, -2, lawn));
    assert.ok(walksOn(land.things, -2, lawn) && !walksOn(land.things, -2, lawn - 1) && !walksOn(land.things, R + 1, lawn));
    assert.equal(thingAt(land.things, -1, lawn - 2), bridge, 'its rail is in the way of walls and things');
    assert.equal(buildPlan(ground, land, 'stone', [[-2, lawn - 1], [-1, lawn - 2]]).sets.length, 0);
    assert.equal(standPlan(ground, land, 'basket', [R, lawn - 3]).why, 'full');

    const what = (x, y) => walkerSees(ground, land, x, y);
    assert.deepEqual([what(-2, lawn), what(-2, lawn - 1), what(-2, lawn + 1), what(-2, lawn + 2)], ['ground', 'air', 'air', 'ground'], 'planks bear, between the rails is room, under them the ditch');
    const way = wayTo(what, { x: L - 1, y: lawn - 1 }, R + 2, 2);
    assert.equal(way.at(-1).x, R + 2);
    assert.ok(way.length >= 7 && way.every(({ y, flies }) => y === lawn - 1 && !flies), 'it walks over, level, without a flutter');
    const through = wayTo((x, y) => walkerSees(ground, ditch(L + 1, R - 1), x, y), { x: L - 1, y: lawn - 1 }, R + 2, 2);
    assert.ok(through.some(({ y, flies }) => y > lawn - 1 || flies), 'without the bridge it goes through the ditch, or flutters over');
    const thick = LAND_THINGS.bridge.plank.thick * 2, rise = (x, y = lawn - 1) => deckRise(land.things, x, y);
    assert.deepEqual([rise(L - 0.5), rise(L), rise(-1), rise(-1, lawn - 2), rise(R + 1.2)], [0, 0, thick, 0, 0]);
    assert.ok(rise(L + 0.25) > 0 && rise(L + 0.25) < thick && rise(R + 0.9) > 0 && rise(R + 0.9) < thick, 'a foot comes up onto the planks at the ends');

    const dig = digPlan(ground, land, [[-1, lawn - 1], [L, lawn], [R, lawn], [R + 1, lawn]]);
    assert.deepEqual(dig.things, [bridge]);
    assert.deepEqual(dig.back, { stone: 0, wood: 6, crystal: 0, fibre: 0 }, 'three planks come back');
    assert.deepEqual(dig.takes, [[R + 1, lawn]], 'the ground its ends lie on stays');
    assert.deepEqual(pricesOf([bridge, { kind: 'bench' }]), { stone: 0, wood: 10, crystal: 0, fibre: 0 });
    assert.equal(afterDig(ground, land, dig).things.length, 0);

    const again = relooked(land, bridge).things[0];
    assert.ok(again.look !== bridge.look && again.wide === 6, 'another look, as long as it was');
    assert.deepEqual(validLand(JSON.parse(JSON.stringify(land)), 1).things, [bridge], 'it is kept as long as it was laid');
    for (const wide of [undefined, 5, 2, 10, '6']) assert.equal(validThings([{ ...bridge, wide }]).length, 0, `a bridge ${wide} long is none`);
    assert.deepEqual(validThings([{ kind: 'bench', look: LAND_THINGS.bench.looks[0], x: 0, y: 0, wide: 6 }]), [{ kind: 'bench', look: LAND_THINGS.bench.looks[0], x: 0, y: 0 }]);
});

test('the painted pieces of a bridge lie in their pictures, and no two posts or planks side by side are the same piece', () => {
    const { fence, rail, board } = BRIDGE_ART, { plank, looks } = LAND_THINGS.bridge, fenceLooks = STEPS.find(({ id }) => id === 'fence').looks.map(({ id }) => id);
    for (const look of looks) assert.ok(fenceLooks.includes(rail[look]), `the rail of a ${look} bridge is one of the fence's pictures`);
    assert.equal(plank.thick, SIZES.plankThick);
    assert.ok(fence.top >= 0 && fence.top < fence.foot && fence.foot <= fence.high);
    for (const [x, wide] of [...fence.posts, ...fence.rails]) assert.ok(x >= 0 && wide > 0 && x + wide <= 633);
    const taken = [...fence.posts, ...fence.rails].sort(([a], [b]) => a - b);
    taken.slice(1).forEach(([x], n) => assert.ok(x >= taken[n][0] + taken[n][1], 'no piece is cut out of another'));
    for (const [y, high] of fence.bars) assert.ok(y > fence.top && y + high < fence.foot);
    assert.ok(fence.posts.length >= plank.most + 1, 'a post of its own at both ends and at every joint');
    assert.ok(fence.rails.length >= plank.most * fence.bars.length, 'a piece of its own for every rail between two posts');
    assert.ok(board.bands.length >= plank.most && board.bands.every((y) => y >= board.down && y + board.band <= board.size - board.down));
    assert.ok(board.corner[1] * 2 < plank.thick * 96, 'the rim leaves room for the grain');
});

test('a bridge is always a sum: how many planks, what they cost, what is left', () => {
    let seed = 5;
    const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const have = { stone: 9, wood: 40, crystal: 2, fibre: 30 }, bridge = { many: 3, each: 2, span: 6, one: pricesOf([{ kind: 'bridge', wide: 2 }]), have, grade: 3, planks: true };
    assert.ok(isAsked(2, pricesOf([{ kind: 'bridge', wide: 4 }])), 'the shortest one too');
    assert.deepEqual(sumsFor(bridge).map(({ kind, wanted, line }) => [kind, wanted, line]), [['planks', 3, '6 : 2 = 3'], ['boards', 6, '3 · 2 = 6'], ['left', 34, '40 − 6 = 34']]);
    assert.deepEqual(sumsFor({ ...bridge, grade: 1, have: { ...have, wood: 12 } }).map(({ kind, wanted }) => [kind, wanted]), [['left', 6]], 'the first class takes away');
    const texts = new Set();
    for (let n = 0, last = null; n < 30; n++) { const question = thingQuestion(bridge, last, 3, random); assert.notEqual(question.kind, last); last = question.kind; texts.add(question.text); }
    assert.deepEqual([...texts].sort(), ['3 Bretter, jedes kostet 2 Holz. Wie viel Holz ist das?', 'Der Steg wird 6 lang, ein Brett ist 2 lang. Wie viele Bretter?', 'Du hast 40 Holz. Das kostet 6. Wie viel Holz bleibt?']);
});
