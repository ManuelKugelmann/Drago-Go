import test from 'node:test';
import assert from 'node:assert/strict';
import { BEAMS, BEAM_WORDS, HELD_PAGES } from '../src/data/land.js';
import { beamQuestion, beamSums } from '../src/land/beam-sums.js';
import { beamHolds, beamNear, beamPlan, beamPrice, beamRise, beamTapped, beamUnder, bearsBeam, holds, jointAt, rests, withBeam, withoutBeam } from '../src/land/beams.js';
import { afterBuild, buildPlan, digPlan } from '../src/land/build.js';
import { validLand, withCell } from '../src/land/cells.js';
import { walkerSees } from '../src/land/garden.js';
import { createGround } from '../src/land/ground.js';
import { wayTo } from '../src/land/roam.js';
import { beamOf, longOf, validBeams } from '../src/land/joints.js';

const ground = createGround(777), lawn = ground.lawnAt(0), top = lawn - 1, fresh = () => validLand(null, 777); // the lawn is level beside the gate; top: the row over it
/** The land with a ditch: the columns from..to dug out, `deep` rows deep. */
const ditch = (land, from, to, deep = 3) => { let next = land; for (let x = from; x <= to; x++) for (let y = lawn; y < lawn + deep; y++) next = withCell(ground, next, x, y, 'air'); return next; };
const lay = (land, from, to) => { const plan = beamPlan(ground, land, from, to); assert.equal(plan.why, undefined, `${from} to ${to}: ${plan.why}`); return withBeam(land, plan.beam); };
const field = { at: () => 1 };

test('a beam runs from joint to joint: a tap on ground means the place on top of it, and its ends are always in the same order', () => {
    const land = fresh();
    assert.deepEqual(jointAt(ground, land, [0, lawn]), [0, top], 'on top of the lawn');
    assert.deepEqual(jointAt(ground, land, [0, top - 2]), [0, top - 2], 'in the air where the finger is');
    assert.equal(jointAt(ground, land, [0, lawn + 2]), null, 'not inside the ground');
    assert.ok(rests(ground, land, [0, top]) && !rests(ground, land, [0, top - 1]));
    assert.deepEqual(beamOf([3, 1], [0, 1]), { a: [0, 1], b: [3, 1] });
    assert.deepEqual(beamOf([2, 4], [2, 1]), { a: [2, 1], b: [2, 4] }, 'of a post the upper end first');
    assert.deepEqual(beamPlan(ground, land, [3, lawn], [0, top]).beam, beamPlan(ground, land, [0, top], [3, top]).beam, 'drawn either way, and from the ground or over it');
});

test('a beam costs a piece of wood for every two cells that were begun', () => {
    const wood = (across, up) => beamPrice(beamOf([0, 0], [across, up])).wood;
    assert.deepEqual([wood(1, 0), wood(2, 0), wood(3, 0), wood(4, 0), wood(6, 0), wood(3, 4), wood(2, 2)], [1, 1, 2, 2, 3, 3, 2]);
    assert.deepEqual(Object.keys(beamPrice(beamOf([0, 0], [2, 0]))).sort(), ['crystal', 'fibre', 'stone', 'wood'], 'as a whole purse');
});

test('where a beam cannot lie, the plan says why, in words the dragon has', () => {
    const land = ditch(fresh(), 1, 3);
    const why = (from, to, on = land) => beamPlan(ground, on, from, to).why;
    assert.equal(why([0, top], [0, top]), 'drag', 'a tap is no beam');
    assert.equal(why([-4, top], [4, top]), 'far');
    assert.equal(why([0, top - 3], [2, top - 4]), 'loose', 'in the air');
    assert.equal(why([1, lawn + 1], [-2, lawn - 2]), 'through', 'through the bank of the ditch');
    assert.equal(why([0, top], [4, top]), undefined, 'over the ditch, from bank to bank');
    assert.equal(why([0, top], [4, top], lay(land, [0, top], [4, top])), 'twice');
    assert.equal(why([-3, top], [-1, top]), undefined, 'one may lie on the ground');
    assert.equal(why([0, top], [2, top]), 'falls', 'it would stick out over the ditch with nothing under its end');
    assert.equal(why([0, top], [0, top - 3]), undefined, 'a post stands');
    assert.equal(why([0, top], [2, top - 2]), 'falls', 'a beam that leans on nothing');
    for (const key of ['drag', 'far', 'loose', 'through', 'twice', 'falls']) assert.ok(BEAM_WORDS[key], key);
    assert.ok(longOf(beamPlan(ground, land, [0, top], [4, top]).beam) <= BEAMS.most);
});

test('what sticks out holds with a strut under it; two rafters hold one another; a long bridge needs a post', () => {
    const land = ditch(fresh(), -2, 2, 4), floor = lawn + 3; // five cells wide, its floor four rows down
    assert.equal(beamPlan(ground, land, [-3, top], [-1, top]).why, 'falls');
    const post = lay(land, [-1, floor], [-1, top]);
    assert.equal(beamPlan(ground, post, [-3, top], [-1, top]).why, undefined, 'its end lies on a post that stands in the ditch');
    const half = lay(post, [-3, top], [-1, top]);
    assert.equal(beamPlan(ground, half, [-1, top], [3, top]).why, undefined, 'and the next beam goes on to the far bank');
    // two rafters over the lawn
    const one = beamPlan(ground, fresh(), [-3, top], [-1, top - 2]);
    assert.equal(one.why, 'falls', 'one rafter alone falls over');
    const gable = [beamOf([-3, top], [-1, top - 2]), beamOf([-1, top - 2], [1, top])];
    assert.ok(holds(ground, fresh(), gable), 'two of them hold one another');
    assert.ok(!holds(ground, fresh(), [beamOf([0, top - 2], [2, top - 2])]), 'what touches no ground holds nothing');
});

test('taking a beam down takes along what hung on it, and all the wood comes back', () => {
    const land = ditch(fresh(), -2, 2, 4), floor = lawn + 3;
    const built = lay(lay(lay(land, [-1, floor], [-1, top]), [-3, top], [-1, top]), [-1, top], [3, top]);
    const post = built.beams[0], deck = built.beams[2];
    assert.equal(beamNear(built.beams, [-0.2, top + 3]), post, 'the shovel beside the post means the post');
    assert.equal(beamNear(built.beams, [1.5, top + 1.2]), deck);
    assert.equal(beamNear(built.beams, [1.5, top + 2.5]), null, 'too far from any');
    const alone = withoutBeam(ground, built, deck);
    assert.deepEqual([alone.gone.length, alone.land.beams.length, alone.back.wood], [1, 2, 2], 'the far deck comes away alone');
    const all = withoutBeam(ground, built, post);
    assert.deepEqual([all.gone.length, all.land.beams.length], [3, 0], 'without the post neither deck holds: both lay on it');
    const near = withoutBeam(ground, built, built.beams[1]);
    assert.deepEqual([near.gone.length, near.land.beams.length], [1, 2], 'the post stands without the near deck, and bears the far one');
    assert.equal(all.back.wood, all.gone.reduce((sum, beam) => sum + beamPrice(beam).wood, 0));
});

test('the ground under a joint is not dug away, and the dragon walks on a beam that lies flat', () => {
    const land = lay(ditch(fresh(), 1, 3), [0, top], [4, top]);
    assert.ok(bearsBeam(land.beams, 0, lawn) && bearsBeam(land.beams, 4, lawn) && !bearsBeam(land.beams, 5, lawn));
    assert.deepEqual(digPlan(ground, land, [[0, lawn], [-1, lawn]]).takes, [[-1, lawn]], 'the shovel leaves the bank that bears it');
    assert.ok(beamUnder(land.beams, 2, top) && !beamUnder(land.beams, 2, top - 1) && !beamUnder(land.beams, 5, top));
    assert.equal(walkerSees(ground, land, 2, lawn, field), 'ground', 'over the ditch the beam is ground to the dragon');
    assert.equal(walkerSees(ground, ditch(fresh(), 1, 3), 2, lawn, field), 'air');
    assert.equal(walkerSees(ground, land, 2, top, field), 'air', 'and it walks in the row over it');
    assert.equal(beamRise(land.beams, 2.4, top), BEAMS.wide / 2);
    assert.equal(beamRise(land.beams, 6.4, top), 0);
    const post = lay(fresh(), [0, top], [0, top - 3]);
    assert.ok(!beamUnder(post.beams, 0, top), 'a post is no floor');
    const over = wayTo((x, y) => walkerSees(ground, land, x, y, field), { x: -1, y: top }, 5, 2), down = wayTo((x, y) => walkerSees(ground, ditch(fresh(), 1, 3), x, y, field), { x: -1, y: top }, 5, 2);
    assert.ok(over.every(({ y, flies }) => y === top && !flies), 'it walks over the ditch on the beam, without a flutter');
    assert.ok(down.some(({ y, flies }) => y !== top || flies), 'without the beam it has to go down or flutter');
});

test('what is built in cells holds on a beam: straw on two rafters, boards on a beam over a ditch', () => {
    const bare = fresh(), frame = lay(lay(lay(bare, [-4, top], [-4, top - 2]), [-6, top], [-4, top - 2]), [-4, top - 2], [-2, top]);
    const onRafters = [[-5, top], [-5, top - 1], [-4, top - 1], [-3, top - 1], [-3, top]]; // cells the two rafters go through, from the lawn up to the ridge and down again
    for (const [x, y] of onRafters) assert.ok(beamHolds(frame.beams, x, y), `${x},${y - top} over the lawn`);
    assert.ok(!beamHolds(frame.beams, -6, top - 2) && !beamHolds(frame.beams, -5, top - 2) && !beamHolds(frame.beams, 0, top - 1), 'not beside them');
    const plan = buildPlan(ground, frame, 'thatch', onRafters);
    assert.equal(plan.sets.length, onRafters.length, 'straw lies in all of them');
    assert.equal(buildPlan(ground, bare, 'thatch', onRafters.filter(([, y]) => y < top - 1)).sets.length, 0, 'without the rafters it would hang in the air');
    const bridged = lay(ditch(fresh(), 1, 3), [0, top], [4, top]), wall = [[2, top], [2, top - 1]];
    assert.equal(buildPlan(ground, bridged, 'plank', wall).sets.length, 2, 'a board stands on the beam, and the next one on it');
    assert.equal(buildPlan(ground, ditch(fresh(), 1, 3), 'plank', wall).sets.length, 0);
    const walled = afterBuild(ground, bridged, 'plank', { sets: wall });
    assert.equal(walled.beams, bridged.beams, 'the beams stay as they are');
    const [beam] = bridged.beams;
    assert.equal(beamTapped(ground, bridged, [2, top]), beam, 'the shovel on the free cell over the beam means the beam');
    assert.equal(beamTapped(ground, bridged, [2, lawn]), beam, 'and so does one on the ditch under it');
    assert.equal(beamTapped(ground, walled, [2, top]), null, 'what is built on it goes first');
    assert.equal(beamTapped(ground, bridged, [-1, lawn]), null, 'and the ground beside it is dug, not the beam taken');
    assert.equal(beamTapped(ground, bridged, [2, top - 1]), null, 'a cell farther away means no beam');
    assert.equal(beamPlan(ground, walled, [1, top - 1], [3, top - 1]).why, 'through', 'no beam goes through what was built');
});

test('stored beams: junk is thrown away, old lands have none, and a land keeps its beams', () => {
    assert.deepEqual(validLand(null, 1).beams, []);
    assert.deepEqual(validLand({ seed: 1, cells: {} }, 1).beams, [], 'a land stored before there were beams');
    const kept = validBeams([{ a: [3, 1], b: [0, 1] }, { a: [0, 1], b: [3, 1] }, { a: [0, 0], b: [0, 0] }, { a: [0, 0], b: [40, 0] }, { a: [0, 0.5], b: [1, 0] }, { a: [0, 0] }, null, 'beam', { a: [0, -999], b: [0, -998] }]);
    assert.deepEqual(kept, [{ a: [0, 1], b: [3, 1] }], 'in order, once, whole numbers, no longer than a beam, inside the land');
    const land = lay(ditch(fresh(), 1, 3), [0, top], [4, top]);
    assert.deepEqual(validLand(JSON.parse(JSON.stringify(land)), 1).beams, land.beams);
    assert.ok(HELD_PAGES.some((page) => page.includes('beam')), 'the beam lies in the row of things');
});

test('the dragon asks about a beam what its class can reckon, never the same kind twice, and the answer is not in the question', () => {
    const flat = beamOf([0, 0], [6, 0]), odd = beamOf([0, 0], [5, 0]), slant = beamOf([0, 0], [3, 4]), short = beamOf([0, 0], [2, 0]);
    const kinds = (beam, grade, wood = 5000) => beamSums({ beam, have: { wood }, grade }).map(({ kind }) => kind);
    assert.deepEqual(kinds(short, 4, 10), [], 'one piece of wood is no sum');
    assert.deepEqual(kinds(flat, 1, 12), ['left'], 'class 1 takes away within twenty');
    assert.deepEqual(kinds(flat, 1, 30), []);
    assert.deepEqual(kinds(flat, 2), ['wood']);
    assert.deepEqual(kinds(odd, 2), [], 'a rest comes in class 3');
    assert.deepEqual(kinds(odd, 3), ['wood']);
    assert.deepEqual(kinds(slant, 8), []);
    assert.deepEqual(kinds(slant, 9), ['slant']);
    assert.deepEqual(kinds(beamOf([0, 0], [2, 2]), 9), [], 'only where the length is a whole number');
    const sums = [...beamSums({ beam: flat, have: { wood: 40 }, grade: 2 }), ...beamSums({ beam: odd, have: { wood: 40 }, grade: 3 }), ...beamSums({ beam: slant, have: { wood: 40 }, grade: 9 })];
    assert.deepEqual(sums.map(({ kind, wanted }) => [kind, wanted]), [['wood', 3], ['left', 37], ['wood', 3], ['left', 37], ['slant', 5], ['left', 37]]);
    for (const { wanted, text, line } of sums) {
        assert.ok(!text.match(/\d+/g).includes(String(wanted)) && text.endsWith('?'), text);
        assert.ok(line.includes(String(wanted)), line);
    }
    let last = null;
    for (let n = 0; n < 12; n++) {
        const question = beamQuestion({ beam: flat, have: { wood: 40 }, grade: 2 }, last, () => (n % 5) / 5);
        assert.ok(question.typed && question.answers.length === 1 && question.kind !== last && question.key.startsWith('land beam'));
        last = question.kind;
    }
    assert.equal(beamQuestion({ beam: short, have: { wood: 40 }, grade: 2 }, null, Math.random), null);
});
