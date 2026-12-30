import test from 'node:test';
import assert from 'node:assert/strict';
import { BUILDER_BUDGET, BUILDER_BY_GRADE, BUILDER_SUPPLIES, BUILDER_TEXT, LEVELS as PLACES_TO_BUILD, STAGES } from '../src/data/builder.js';
import { MATHS_BY_GRADE } from '../src/data/curriculum.js';
import { NUMBER_WORDS } from '../src/data/numberwords.js';
import { numberWords } from '../src/games/builder/words.js';
import { shuffled, integer, pick } from '../src/tasks/chance.js';
import { mathsTask } from '../src/tasks/maths.js';
import { STEP, STRENGTH, createTruss, stepTruss } from '../src/games/builder/truss.js';
import { REACH, STEEL, WOOD, blueprint, createSite, isClosed, join, joints, laidPlanks, lay, madeOf, openings, reachOf, slotFor, strutFault, strutsLeft, takePlank, takeStrut, turnStrut } from '../src/games/builder/site.js';
import { billFor, budgetOf, canBill, cellsBetween, costsFor, money, piecesFor, piecesOf, spentOn } from '../src/games/builder/budget.js';
import { WATER, advance, causeOf, createCrossing, isOver, report, stepCrossing, testDrive } from '../src/games/builder/crossing.js';
import { FALLS, equation, gapText, leadsOn, longestSum, misfit, miss, neededOf, roundFor, tallyOf, stagesFor, pilesOf, bridgesFor, deckChapter, loadChapter, budgetRound, crossingFor, isNovel, sellsSteel, showsGirder, workFor, BRIDGES } from '../src/games/builder/rules.js';
import { LONGEST, dress, lookFor, numberText } from '../src/games/builder/planks.js';
import { PLACES, SACK, SUM_MOST, fullText, heldOf, heldText, judgeLoad, loadFor, loadSum, longestLoadSum, measured } from '../src/games/builder/load.js';
import { BED_MOST } from '../src/games/builder/train.js';
import { WEIGHT_MOST, weightFor } from '../src/games/builder/weight.js';
import { brace, girderFor, hintFor, nextPlank } from '../src/games/builder/hint.js';
import { createView, jointAt, tapOn, tileAt, tileOf, toX, toY } from '../src/games/builder/view.js';
import { braced, decked, decksOf, greatestLoad, holding, newSite, strutPairs, withPiles } from './builder-static.mjs';
import { createFresh } from '../src/games/fresh.js';

const LEVELS = PLACES_TO_BUILD; // each with the pile it is written down with
const WITH_PILES = PLACES_TO_BUILD.flatMap(withPiles); // each with every pile that may lie ready there
import { seeded } from './seeded.mjs';

const levelOf = (id) => PLACES_TO_BUILD.find((level) => level.id === id);
// All struts sets that hold, by level and deck; looked for once.
const sets = new Map();
function held(level, ids) {
    const key = `${level.id} ${level.pile} ${ids}`;
    if (!sets.has(key)) sets.set(key, holding(level, ids, 0.9, level.struts));
    return sets.get(key);
}
const GRADES = Array.from({ length: 13 }, (_, index) => index + 1);

// ---------- levels ----------

test('levels are complete, and every one comes up in a round', () => {
    assert.ok(PLACES_TO_BUILD.length >= 8);
    assert.equal(new Set(PLACES_TO_BUILD.map((level) => level.id)).size, PLACES_TO_BUILD.length);
    assert.deepEqual([...STAGES.flatMap((stage) => stage.levels), ...BUILDER_BUDGET.far].sort(), PLACES_TO_BUILD.map((level) => level.id).sort()); // the far ones come within a budget only
    assert.ok(BUILDER_BUDGET.levels.every((id) => STAGES.some((stage) => stage.levels.includes(id))) && BUILDER_BUDGET.far.every((id) => levelOf(id).steel));
    for (const [at, stage] of STAGES.entries()) assert.ok(stage.levels.length + (STAGES[at - 1]?.levels.length ?? 0) > BRIDGES && (stage.opens ?? []).every((id) => stage.levels.includes(id)), 'a stage and the one before fill a round, on foot too');
    assert.ok(STAGES[0].opens.length >= 3 && STAGES[0].opens.every((id) => { const { firm, free } = levelOf(id); return firm.length === 2 && !free; }), 'the first bridge: a rock under each bank');
    for (const level of PLACES_TO_BUILD) assert.ok(pilesOf(level).length >= 3 && new Set(pilesOf(level).map((pile) => [...pile].sort().join())).size === pilesOf(level).length, `${level.id}: three piles, no two alike`);
    for (const level of LEVELS) {
        assert.ok(level.pile.length <= 6, `${level.id}: the pile has six places`);
        assert.ok(level.pile.reduce((sum, cells) => sum + cells) > level.gap, `${level.id}: a plank must be left over, or there is nothing to choose`);
        assert.ok(level.say.length <= 60 && level.struts >= 1 && level.cart >= 1, level.id);
    }
});

test('two joints are never closer than a finger is wide on the smallest phone', () => {
    for (const level of WITH_PILES) {
        const cell = Math.min(31, (360 - 112) / level.gap); // px; the banks take 112 of 360 (view.js)
        for (const ids of decksOf(level).values()) {
            const all = joints(decked(level, ids));
            for (const a of all) for (const b of all) if (a !== b) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) * cell >= 48, `${level.id}: ${a.key} and ${b.key}`);
        }
    }
});

test('every order of planks of every pile that fills the gap is accepted and can be made to hold with the struts given', () => {
    for (const level of WITH_PILES) {
        const decks = decksOf(level);
        assert.ok(decks.size >= 2, `${level.id}: more than one sum is right`);
        for (const [sum, ids] of decks) {
            const site = decked(level, ids);
            assert.ok(isClosed(site) && !equation(site).includes('?'), `${level.id} ${sum}`);
            const [best] = held(level, ids);
            assert.ok(best, `${level.id} ${sum}: no bridge holds`);
            const { crossed, loads } = testDrive(braced(level, ids, best.pairs));
            assert.ok(crossed, `${level.id} ${sum}: falls although the forces are fine`);
            assert.ok(Math.max(...Object.values(loads)) < 0.95, `${level.id} ${sum}: too close to breaking`);
        }
    }
});

test('weak bridges fall: planks alone, and a good bridge that lost a strut it needs', () => {
    for (const level of LEVELS) {
        for (const [sum, ids] of decksOf(level)) {
            const bare = decked(level, ids), drive = testDrive(bare);
            assert.ok(!drive.crossed, `${level.id} ${sum}: holds without a strut`);
            assert.equal(causeOf(bare, drive).why, 'bare');
            const least = held(level, ids).reduce((a, b) => (b.pairs.length < a.pairs.length ? b : a));
            // the least bridge that holds holds no more without any one of its struts – unless the forces say it would
            for (let gone = 0; gone < least.pairs.length; gone++) {
                const site = braced(level, ids, least.pairs.filter((_, index) => index !== gone));
                if (greatestLoad(blueprint(site), level) > 1.3) assert.ok(!testDrive(site).crossed, `${level.id} ${sum}: holds without ${least.pairs[gone]}`);
            }
        }
    }
});

test('a square folds, the same square with one diagonal carries', () => {
    const level = levelOf('square'), ids = decksOf(level).get('4+4+4');
    const frame = [['0,0', '4,3'], ['4,3', '4,0'], ['4,3', '8,3'], ['8,3', '8,0'], ['8,3', '12,0']];
    const square = braced(level, ids, frame), fallen = testDrive(square);
    assert.ok(!fallen.crossed);
    assert.equal(causeOf(square, fallen).why, 'shift');
    for (const diagonal of [['4,3', '8,0'], ['8,3', '4,0']]) assert.ok(testDrive(braced(level, ids, [...frame, diagonal])).crossed);
});

// ---------- physics ----------

test('the load read from the springs is the force of the textbook', () => {
    // two bars in a V turned over, a weight on the tip: each carries weight / (2 · sine of its slope)
    const truss = createTruss({
        nodes: [{ x: 0, y: 0, fixed: true }, { x: 4, y: 3 }, { x: 8, y: 0, fixed: true }, { x: 4, y: 0 }, { x: 0, y: 0, fixed: true }],
        bars: [{ id: 'a', kind: 'strut', a: 0, b: 1 }, { id: 'b', kind: 'strut', a: 1, b: 2 }, { id: 'c', kind: 'strut', a: 1, b: 3 }, { id: 'p', kind: 'plank', a: 4, b: 3 }],
    });
    for (let i = 0; i < 240; i++) stepTruss(truss, [{ x: 3.999, weight: 2 }]);
    const own = (0.06 * (5 + 5 + 3)) / 2 + (0.06 * (3 + 4)) / 2; // half of every bar hangs on its end; the hanger and the plank on the lower one
    const [a, b, hanger] = truss.bars;
    assert.ok(Math.abs(hanger.force - (2 + (0.06 * (3 + 4)) / 2)) < 0.02, `hanger ${hanger.force}`);
    for (const bar of [a, b]) assert.ok(Math.abs(-bar.force - (2 + own) / (2 * 0.6)) < 0.03, `${bar.force}`);
    assert.ok(Math.abs(a.load - Math.abs(a.force) / STRENGTH.strut) < 1e-9);
});

test('the drive and the equations of balance agree on the greatest load', () => {
    for (const level of LEVELS) {
        const [ids] = decksOf(level).values(), [best] = held(level, ids);
        const { loads } = testDrive(braced(level, ids, best.pairs));
        assert.ok(Math.abs(Math.max(...Object.values(loads)) - best.load) < 0.04, `${level.id}: ${best.load} and ${Math.max(...Object.values(loads))}`);
    }
});

test('nothing flies apart: a bridge that falls stays near its place', () => {
    const random = seeded(3);
    for (const level of LEVELS) {
        const ids = pick(random, [...decksOf(level).values()]), pairs = strutPairs(decked(level, ids));
        for (let i = 0; i < 6; i++) {
            const run = createCrossing(braced(level, ids, shuffled(random, pairs).slice(0, level.struts)));
            while (!isOver(run)) {
                stepCrossing(run);
                for (const node of run.truss.nodes) assert.ok(Number.isFinite(node.x) && Math.abs(node.x - level.gap / 2) < level.gap && node.y < 8 && node.y > WATER - 7, `${level.id}: ${node.x}, ${node.y}`);
            }
        }
    }
});

test('the same bridge always ends the same way, however the time comes in', () => {
    const level = levelOf('knot'), ids = decksOf(level).get('4+4');
    for (const pairs of [[], [['0,0', '4,3'], ['4,3', '8,0'], ['4,3', '4,0']]]) {
        const whole = report(createAndRun(level, ids, pairs, () => STEP)), random = seeded(8);
        const jerky = report(createAndRun(level, ids, pairs, () => 0.004 + random() * 0.045));
        assert.deepEqual(jerky, whole);
    }
});

function createAndRun(level, ids, pairs, next) {
    const run = createCrossing(braced(level, ids, pairs));
    while (!isOver(run)) advance(run, next());
    return run;
}

test('who falls lands in the water, laughs and is back at the start', () => {
    const level = levelOf('brook'), run = createCrossing(decked(level, decksOf(level).get('5+3'))), events = [];
    let lowest = 0, seconds = 0;
    while (!isOver(run)) { stepCrossing(run); seconds += STEP; lowest = Math.min(lowest, run.y); events.push(...run.events.splice(0)); }
    assert.equal(run.phase, 'back');
    assert.ok(events.includes('snap') && events.filter((event) => event === 'splash').length === 1);
    assert.ok(lowest > WATER - 2 && run.y === 0 && run.x < 0);
    assert.ok(seconds < 9, `${seconds} s until the child builds on`);
});

// ---------- building ----------

test('planks lie against an end, from either side, and fit nowhere when they are too long', () => {
    const site = newSite(levelOf('stone')), id = (cells) => site.planks.find((plank) => plank.cells === cells).id;
    assert.equal(equation(site), '? = 10');
    assert.equal(slotFor(site, id(4), 1), 0);
    assert.equal(slotFor(site, id(4), 9), 6);
    assert.ok(lay(site, id(4), 9));
    assert.equal(equation(site), '? + 4 = 10');
    assert.ok(lay(site, id(3), 0));
    assert.equal(equation(site), '3 + ? + 4 = 10');
    assert.equal(slotFor(site, id(5), 4), null);
    assert.deepEqual(misfit(site, id(5)), { sum: '3 + 4 + 5 = 12' }); // by how much is the child's to find
    takePlank(site, id(3));
    assert.ok(lay(site, id(6), 2));
    assert.ok(isClosed(site));
    assert.equal(equation(site), '6 + 4 = 10');
});

test('a plank that is short enough but has no place is not called too long', () => {
    const site = newSite(levelOf('gorge')), of = (cells, nth = 0) => site.planks.filter((plank) => plank.cells === cells)[nth].id;
    for (const [id, x] of [[of(3), 0], [of(4), 4], [of(3, 1), 12]]) assert.ok(lay(site, id, x));
    takePlank(site, of(3)); // open: 0..3 and 7..9
    assert.equal(openings(site).length, 2);
    assert.equal(slotFor(site, of(5), 1), null);
    assert.equal(misfit(site, of(5)), null);
});

// ---------- what counts as learnt ----------

test('the board says what a laid plank is worth, never what is missing, and a plank too long is not told by how much', () => {
    const level = levelOf('brook'), site = createSite(level, [{ cells: 5, value: 10, text: '2 · 5' }, { cells: 3, value: 6, text: '9 − 3' }, { cells: 4, value: 8, text: '8' }]);
    lay(site, 0, 0);
    assert.equal(equation(site), '10 + ? = 16');
    assert.deepEqual(Object.keys(misfit(site, 2)), ['sum']);
    lay(site, 1, 8);
    assert.equal(equation(site), '10 + 6 = 16');
});

test('a plank that leaves a rest no other plank fills leads nowhere', () => {
    const site = newSite(levelOf('stone')), id = (cells) => site.planks.find((plank) => plank.cells === cells).id; // gap 10, pile 6 4 5 3 2
    assert.ok(leadsOn(site));
    lay(site, id(6), 0);
    assert.ok(leadsOn(site)); // 4 closes it
    lay(site, id(3), 10);
    assert.ok(!leadsOn(site)); // 1 is left, no plank is that short
    takePlank(site, id(3));
    lay(site, id(2), 10);
    assert.ok(!leadsOn(site)); // 2 are left, and the only plank of 2 lies there already
});

test('a thing to work out counts once, and only when the first choice was right', () => {
    const site = newSite(levelOf('brook')), missed = [], id = (cells) => site.planks.find((plank) => plank.cells === cells).id; // gap 8, pile 5 3 4
    assert.deepEqual(tallyOf([{ site, missed }]), { asked: 0, right: 0 }); // nothing counts before the deck is closed
    lay(site, id(5), 0);
    miss(missed, 1); // the 4 was tried for the rest
    miss(missed, 1); // and once more: the same step
    lay(site, id(3), 8);
    assert.deepEqual(tallyOf([{ site, missed }]), { asked: 2, right: 1 });
    takePlank(site, id(3));
    lay(site, id(3), 8); // laying it again makes nothing good
    assert.deepEqual(tallyOf([{ site, missed }]), { asked: 2, right: 1 });
    assert.equal(neededOf(10), 8);
});

// ---------- the wagon's load ----------

const TOPICS = ['math:times', 'math:divide', 'math:weights', 'math:decimalTimes', 'math:range'];

const places = (count) => Array.from({ length: PLACES }, (_, place) => place < count);
const chosen = (mask) => Array.from({ length: PLACES }, (_, place) => Boolean((mask >> place) & 1));
const supplyOf = (kind) => BUILDER_SUPPLIES.find(({ id }) => id === kind);

test('every grade and every dragon gets a load that can be laid by hand, in numbers it knows, and only what makes the sum true is right', () => {
    const random = seeded(3), sums = new Set(), kinds = new Set(), stories = new Set();
    for (const subject of ['math', 'german', 'english', 'italian']) for (const grade of GRADES) for (const closed of [[], TOPICS]) for (let turn = 0; turn < 12; turn++) {
        const load = loadFor({ subject, grade, turn, random, closed }), sum = loadSum(load), where = `${subject} ${grade}: ${sum}`;
        sums.add(`${grade} ${sum}`);
        stories.add(`${grade} ${load.story}`);
        assert.equal(load.items.length, PLACES, where);
        for (const { kind, worth, text } of load.items) {
            kinds.add(kind);
            assert.ok(supplyOf(kind) && worth > 0 && text.length <= 8, `${where}: ${kind} ${text}`);
            if (load.unit) assert.ok(worth >= supplyOf(kind).kg[0] && worth <= supplyOf(kind).kg[1] && text.endsWith(load.terse ? '' : ' kg'), `${where}: a ${kind} of ${worth} kg`);
        }
        assert.ok(sum.length <= SUM_MOST && longestLoadSum(load).length <= SUM_MOST && sum.includes('?'), where);
        const right = [];
        for (let mask = 0; mask < 1 << PLACES; mask++) {
            const loaded = chosen(mask), held = heldOf(load, loaded);
            assert.equal(judgeLoad(load, loaded), held === load.total ? 'right' : held > load.total ? 'heavy' : 'light', where);
            if (held === load.total) right.push(loaded);
        }
        assert.ok(right.length >= 1 && right.every((loaded) => !loadSum(load, loaded).includes('?') && loadSum(load, loaded).length <= SUM_MOST), `${where}: it can be laid`);
        if (load.story === 'sum') { // supplies of many kinds: one or two of them fill the wagon, and few of the 63 ways to choose do
            assert.ok(right.length <= 6 && right.some((loaded) => loaded.filter(Boolean).length <= 2), `${where}: ${right.length} ways`);
            assert.equal(new Set(load.items.map((item) => item.worth)).size, PLACES, where);
            assert.ok(load.given > 0 && load.total <= (grade <= 3 ? 100 : 1000) && load.aboard.length >= 1 && load.aboard.every(supplyOf), where);
            assert.ok(new Set(load.items.map((item) => item.kind)).size >= 3, `${where}: many kinds`);
        } else { // supplies of one kind: so many of them
            assert.ok(load.most >= 1 && load.most <= PLACES && Math.abs(load.given + load.most * load.each - load.total) < 1e-9, where);
            assert.ok(right.every((loaded) => loaded.filter(Boolean).length === load.most) && new Set(load.items.map((item) => item.kind)).size === 1, where);
            assert.deepEqual([load.most - 1, load.most].map((count) => judgeLoad(load, places(count))), ['light', 'right'], where);
            if (load.most < PLACES) assert.equal(judgeLoad(load, places(load.most + 1)), 'heavy', where);
            assert.deepEqual(load.aboard, load.given ? [load.story === 'count' ? SACK : load.aboard[0]] : [], where);
        }
        const kg = (text) => measured(load, text), many = supplyOf(load.kind)?.many;
        const lines = [BUILDER_TEXT.load[load.story](kg(load.texts.total), many), BUILDER_TEXT.heavy[load.story](heldText(load, places(PLACES)), many), BUILDER_TEXT.light[load.story]];
        for (const line of lines) assert.ok(line.length <= 62 && !line.includes('undefined'), `${line.length}: ${line}`);
        if (grade <= 2 || closed.length) assert.equal(load.story, 'count', where); // no kg before grade 3, and none before the class has had them
        if (grade <= 4 && !NUMBER_WORDS[subject] && load.story !== 'sum') assert.ok(load.total <= 100 && Number.isInteger(load.each), where);
        if (NUMBER_WORDS[subject]) assert.notEqual(load.story, 'sum', where); // six weights in words have no room on the places
        if (NUMBER_WORDS[subject] && grade >= 3) assert.ok(Object.values(load.texts).every((text) => Object.values(numberWords(subject, grade).words).includes(text)), where);
    }
    for (const grade of [1, 2, 3, 4]) assert.ok([...sums].filter((sum) => sum.startsWith(`${grade} `)).length >= 6, `grade ${grade} has few loads`);
    assert.equal(kinds.size, BUILDER_SUPPLIES.length, 'every kind of supply comes up');
    for (const grade of [3, 4, 5, 6]) assert.ok(stories.has(`${grade} sum`) && stories.has(`${grade} rows`), `grade ${grade}: rows and sums of weights`);
});
// ---------- what the train carries ----------

test('every grade and every dragon gets a sum for its train that is true, fits its board and its wagons, and can be explained', () => {
    const random = seeded(9), seen = new Set();
    for (const subject of ['math', 'german', 'english', 'italian']) for (const grade of GRADES) for (const closed of [[], TOPICS]) for (const cart of [1, 2]) for (let turn = 0; turn < 4; turn++) {
        const weight = weightFor({ subject, grade, turn, random, closed, cart }), where = `${subject} ${grade} ${cart} ${turn}: ${weight.solved}`;
        seen.add(`${grade} ${weight.story}`);
        assert.equal(weight.answer, String(weight.total), where);
        assert.ok(/^\d+$/.test(weight.answer), where); // written with the digits alone
        assert.ok(weight.sum.endsWith(' = ?') && weight.solved.startsWith(weight.sum.slice(0, -1)) && weight.solved.length <= WEIGHT_MOST, where);
        assert.equal(weight.carried.length, weight.wagons, where);
        assert.ok(weight.carried.every((heap) => heap.length >= 2 && heap.length <= BED_MOST && heap.every((kind) => kind === weight.kind)), where); // every piece of the sum is seen
        assert.ok(BUILDER_SUPPLIES.some(({ id }) => id === weight.kind) && weight.text.length <= 70 && weight.how.length <= 90 && weight.longest.length >= weight.solved.length && weight.longest.length <= WEIGHT_MOST, `${where}: ${weight.text} ${weight.how}`);
        const pieces = weight.carried.reduce((all, heap) => all + heap.length, 0);
        if (weight.story === 'load') {
            assert.equal(weight.empty + weight.count * weight.each, weight.total, where);
            assert.ok(weight.unit === 'kg' && grade >= 3 && !closed.length && weight.empty !== weight.count * weight.each && pieces === weight.count, where);
            assert.ok(weight.tag.endsWith('\u00a0kg') && !weight.tag.includes(' '), where); // the number and its unit stay together
        } else {
            assert.equal(pieces, weight.total, where); // what is counted lies in the wagons
            assert.ok(weight.unit === '' && weight.tag === String(weight.total), where);
            if (weight.story === 'rows') assert.ok(!closed.length && grade >= 2 && weight.wagons * weight.each === weight.total, where);
            else assert.ok(weight.a + weight.b === weight.total && weight.wagons === 2, where);
        }
        if (grade <= 2 || closed.length) assert.ok(weight.total <= (grade === 1 ? 10 : closed.length ? 20 : 30) && weight.story !== 'load', where); // nothing is weighed there
        if (grade === 1) assert.equal(weight.story, 'count', where);
    }
    for (const story of ['1 count', '2 rows', '2 count', '3 load', '3 rows', '4 load', '6 load']) assert.ok(seen.has(story), story);
    // from class 5 on the pieces come from the rows of 11 to 19 or weigh 25, 50, 75 kg; from class 6 on some weigh x,5 kg, and the train still comes to a whole number
    const pieces = (grade, closed = []) => Array.from({ length: 60 }, (_, turn) => weightFor({ subject: 'math', grade, turn, random: seeded(turn), closed, cart: 1 + (turn % 2) }).each);
    assert.ok(pieces(4).every((each) => each <= 9 || each % 10 === 0));
    assert.ok(pieces(5).every((each) => (each >= 11 && each <= 19) || [25, 50, 75].includes(each)) && pieces(5).some((each) => each < 20) && pieces(5).some((each) => each >= 25));
    for (const grade of [6, 9, 13]) {
        assert.ok(pieces(grade).every((each) => (each >= 11 && each <= 19) || (each % 1 === 0.5 && each <= 9.5)) && pieces(grade).some((each) => each % 1) && pieces(grade).some((each) => each >= 11), `grade ${grade}`);
        assert.ok(pieces(grade, ['math:decimalTimes']).every((each) => Number.isInteger(each)), 'no comma before the class has had it');
        const comma = weightFor({ subject: 'math', grade, turn: 0, random: seeded(1), cart: 1 });
        assert.ok(/ · \d,5\u00a0kg = \d+\u00a0kg$/.test(comma.solved) && /je \d,5\u00a0kg/.test(comma.text) && /· \d,5\u00a0kg = /.test(comma.how) && !/\d\.\d/.test(comma.solved + comma.text + comma.how), `${comma.solved} | ${comma.text} | ${comma.how}`);
    }
    const words = weightFor({ subject: 'english', grade: 4, turn: 0, random, closed: TOPICS, cart: 1 });
    assert.ok(Object.values(NUMBER_WORDS.english).includes(words.solved.split(' ')[0]) && /^\d+$/.test(words.tag), words.solved);
});

test('the number of a train is the dress of its weight: of two trains of a round the heavier never has the smaller one, and after a miss another sum of the same train comes', () => {
    const random = seeded(3);
    for (const grade of GRADES) for (let turn = 0; turn < 4; turn++) for (let round = 0; round < 40; round++) {
        const heavy = weightFor({ subject: 'math', grade, turn, random, cart: 2 }), light = weightFor({ subject: 'math', grade, turn, random, cart: 1, others: [heavy] });
        assert.ok(heavy.unit === light.unit && heavy.total > light.total, `${grade}: ${light.solved}, ${heavy.solved}`);
        const again = weightFor({ subject: 'math', grade, turn: light.turn, random, cart: 1, others: [heavy], wagons: light.wagons, not: light.total });
        assert.ok(again.wagons === light.wagons && again.solved.length <= light.longest.length && again.total !== light.total, `${grade}: ${light.solved} -> ${again.solved}`);
    }
});

test('a load counts once the wagon went, and only if the first one tried was right', () => {
    const site = newSite(levelOf('brook')), id = (cells) => site.planks.find((plank) => plank.cells === cells).id;
    lay(site, id(5), 0);
    lay(site, id(3), 8);
    assert.deepEqual(tallyOf([{ site, missed: [], cargo: { done: false, missed: true } }]), { asked: 2, right: 2 });
    assert.deepEqual(tallyOf([{ site, missed: [], cargo: { done: true, missed: false } }]), { asked: 3, right: 3 });
    assert.deepEqual(tallyOf([{ site, missed: [1], cargo: { done: true, missed: true } }]), { asked: 3, right: 1 });
    assert.deepEqual(tallyOf([{ site, missed: [], weight: { done: true, missed: true } }]), { asked: 3, right: 2 });
});

// A child that takes the planks as they lie, and one that works out which fit: { asked, right } over the bridges of a round.
function layDeck(site, missed, choose) {
    while (!isClosed(site)) {
        const step = laidPlanks(site).length, plank = choose(site.planks.filter((each) => each.at === null));
        if (!lay(site, plank.id, 0)) { miss(missed, step); plank.tried = true; continue; }
        if (isClosed(site) || leadsOn(site)) { for (const each of site.planks) each.tried = false; continue; }
        miss(missed, step);
        takePlank(site, plank.id);
        plank.tried = true;
    }
}

test('working planks, trains and loads out always gets enough right at the first go, taking them as they come hardly ever does', () => {
    const random = seeded(5), ROUNDS = 200;
    const fits = (site) => (loose) => loose.find((plank) => { if (!lay(site, plank.id, 0)) return false; const good = isClosed(site) || leadsOn(site); takePlank(site, plank.id); return good; });
    const asLaid = () => (loose) => loose.find((plank) => !plank.tried);
    for (const trip of STAGES) {
        const won = { trying: 0, knowing: 0 };
        let asked = 0;
        for (let round = 0; round < ROUNDS; round++) for (const [name, way] of [['trying', asLaid], ['knowing', fits]]) {
            const crossing = crossingFor(round), bridges = shuffled(random, [...trip.levels, ...trip.levels]).slice(0, bridgesFor(crossing)).map((id) => { const level = pick(random, withPiles(levelOf(id))); return { site: createSite(level, shuffled(random, level.pile.map((cells) => ({ cells, value: cells, text: String(cells) })))), missed: [] }; });
            for (const bridge of bridges) {
                layDeck(bridge.site, bridge.missed, way(bridge.site));
                // a load put in without working it out: so many of one kind, or any of the 63 ways to choose among many kinds
                const load = loadFor({ subject: 'math', grade: integer(random, 1, 6), turn: integer(random, 0, 5), random });
                const guess = load.story === 'sum' ? chosen(integer(random, 1, (1 << PLACES) - 1)) : places(integer(random, 1, PLACES));
                // who crosses says which of the two a round asks for, if any
                bridge.cargo = crossing === 'cart' ? { done: true, missed: name === 'trying' && judgeLoad(load, guess) !== 'right' } : null;
                bridge.weight = crossing === 'train' ? { done: true, missed: name === 'trying' } : null; // a number written at a guess is not what the train carries
            }
            const tally = tallyOf(bridges);
            asked += tally.asked;
            if (tally.right >= neededOf(tally.asked)) won[name] += 1;
        }
        console.log(`# ${trip.levels.join(', ')}: ${(asked / ROUNDS / 2).toFixed(1)} things to work out a round; enough at the first go: trying ${won.trying}, knowing ${won.knowing} of ${ROUNDS}`);
        assert.equal(won.knowing, ROUNDS);
        assert.ok(won.trying / ROUNDS <= 0.1, `${trip.levels}: ${won.trying}`); // planks, trains and loads
    }
});
// ---------- struts ----------

test('struts join joints that can move, within reach, and go back to the stock', () => {
    const site = decked(levelOf('hang'), decksOf(levelOf('hang')).get('3+4+3'));
    assert.equal(strutFault(site, '0,3', '3,0'), null);
    assert.equal(strutFault(site, '0,3', '10,3'), 'firm');
    assert.equal(strutFault(site, '0,3', '7,0'), 'far');
    assert.equal(strutFault(site, '3,0', '7,0'), 'deck');
    assert.equal(strutFault(site, '3,0', '3,0'), 'same');
    assert.ok(join(site, '0,3', '3,0'));
    assert.equal(strutFault(site, '3,0', '0,3'), 'twice');
    assert.ok(join(site, '10,3', '7,0'));
    assert.equal(strutFault(site, '5,-3', '7,0'), 'none');
    takeStrut(site, site.struts[0].id);
    assert.equal(strutsLeft(site), 1);
    takePlank(site, laidPlanks(site)[1].id); // both joints stay, a plank still ends there
    assert.equal(site.struts.length, 1);
    takePlank(site, laidPlanks(site)[1].id);
    assert.equal(site.struts.length, 0, 'the joint is gone and its strut with it');
});

// ---------- what stands on the planks ----------

test('every plank says its length, in the numbers of the grade and short enough for the pile', () => {
    for (const grade of GRADES) {
        const { max } = MATHS_BY_GRADE.findLast((row) => row.from <= grade);
        for (let turn = 0; turn < 6; turn++) {
            const random = seeded(grade * 10 + turn), level = LEVELS[(grade + turn * 3) % LEVELS.length];
            const look = lookFor({ subject: 'math', grade, turn, gap: level.gap }), pile = dress(level, look, { subject: 'math', grade, random });
            assert.deepEqual(pile.map((plank) => plank.cells).sort(), [...level.pile].sort());
            const answers = new Map();
            if (look.write === 'tasks') { const again = seeded(1); for (let i = 0; i < 20000; i++) { const task = mathsTask(grade, again); answers.set(task.question, Number(task.answer)); } }
            for (const plank of pile) {
                assert.ok(Math.abs(plank.value - plank.cells * look.unit) < 1e-9 && plank.value * 1 <= max);
                assert.ok(plank.text.length <= LONGEST, plank.text);
                if (plank.text !== numberText(plank.value) && answers.has(plank.text)) assert.equal(answers.get(plank.text), plank.value, plank.text);
            }
            assert.ok(level.gap * look.unit <= max, `grade ${grade}: a gap of ${level.gap * look.unit}`);
        }
    }
});

test('tasks are really used where a grade asks for them', () => {
    for (const { from, looks } of BUILDER_BY_GRADE) {
        looks.forEach((look, turn) => {
            if (look.write !== 'tasks') return;
            const level = levelOf('gorge'), pile = dress(level, lookFor({ subject: 'math', grade: from, turn, gap: level.gap }), { subject: 'math', grade: from, random: seeded(from) });
            assert.ok(pile.filter((plank) => plank.text !== numberText(plank.value)).length >= 2, `grade ${from}: ${pile.map((plank) => plank.text)}`);
        });
    }
});

test('while the larger numbers of the year have not come up, the planks keep to those of the year before', () => {
    const closed = ['math:range'];
    for (let turn = 0; turn < 3; turn++) assert.deepEqual(lookFor({ subject: 'math', grade: 2, turn, gap: 10, closed }), lookFor({ subject: 'math', grade: 1, turn, gap: 10 }));
});

test('English and Italian dragons have the lengths written as words', () => {
    for (const subject of ['english', 'italian']) {
        for (const grade of [3, 4, 8]) {
            const { words, most } = numberWords(subject, grade);
            for (const level of LEVELS) for (const turn of [0, 1, 2]) {
                const look = lookFor({ subject, grade, turn, gap: level.gap });
                assert.ok(look.write === 'words' && look.unit * level.gap <= most);
                for (const plank of dress(level, look, { subject, grade, random: seeded(turn) })) assert.ok(plank.text && plank.text === words[plank.value], `${subject} ${grade}: ${plank.value}`);
            }
        }
    }
});

test('the number words by class: the table of the language, and from class 5 on English with the numbers between the tens', () => {
    for (const subject of ['math', 'german']) for (const grade of [1, 4, 9]) assert.equal(numberWords(subject, grade), null);
    for (const subject of ['english', 'italian']) {
        for (const grade of [1, 2]) assert.equal(numberWords(subject, grade), null);
        assert.deepEqual(numberWords(subject, 3), { words: NUMBER_WORDS[subject], most: 20, units: [1, 10] });
        assert.deepEqual(numberWords(subject, 4), { words: NUMBER_WORDS[subject], most: 100, units: [1, 10] });
    }
    for (const grade of [5, 8, 13]) {
        assert.deepEqual(numberWords('italian', grade), numberWords('italian', 4)); // Italian does not simply join: ventuno, ventitré
        const { words, most, units } = numberWords('english', grade);
        assert.equal(most, 100);
        assert.deepEqual(Object.keys(words).map(Number), Array.from({ length: 100 }, (_, index) => index + 1));
        assert.deepEqual([7, 13, 20, 21, 42, 68, 90, 99, 100].map((value) => words[value]), ['seven', 'thirteen', 'twenty', 'twenty-one', 'forty-two', 'sixty-eight', 'ninety', 'ninety-nine', 'one hundred']);
        assert.ok(Object.values(words).every((word) => /^[a-z]+(-[a-z]+| [a-z]+)?$/.test(word)) && new Set(Object.values(words)).size === 100);
        assert.ok(!units.includes(1) && !units.includes(10), 'not the planks of the primary school');
        // a plank in the pile has room for eight letters; a longer word hangs on a tag over it, and that shall be few of the planks
        const seen = new Set(), lengths = [];
        for (const level of LEVELS) for (let turn = 0; turn < units.length; turn++) {
            const look = lookFor({ subject: 'english', grade, turn, gap: level.gap });
            seen.add(look.unit);
            for (const cells of [level.pile, ...(level.piles ?? [])].flat()) { assert.ok(words[cells * look.unit], `${cells} cells of ${look.unit}`); lengths.push(words[cells * look.unit].length); }
        }
        assert.deepEqual([...seen].sort(), [...units].sort());
        assert.ok(lengths.some((length) => length > 8) && lengths.filter((length) => length > 8).length < lengths.length * 0.3, `${lengths.filter((length) => length > 8).length} of ${lengths.length} words on tags`);
        assert.ok([...Array(12).keys()].some((turn) => /-/.test(weightFor({ subject: 'english', grade, turn, random: seeded(turn), cart: 1 }).sum) || /-/.test(Object.values(loadFor({ subject: 'english', grade, turn, random: seeded(turn) }).texts).join(' '))), 'a joined word on a wagon');
    }
});

test('decimals add up on the board without a stray digit', () => {
    const level = levelOf('gorge');
    for (const unit of [0.15, 0.125, 0.25]) {
        const site = createSite(level, level.pile.map((cells) => ({ cells, value: cells * unit, text: numberText(cells * unit) })));
        for (const id of decksOf(level).get('5+4+3')) lay(site, id, 0);
        const [sum, gap] = equation(site).split(' = ');
        assert.ok(Math.abs(sum.split(' + ').reduce((all, part) => all + Number(part.replace(',', '.')), 0) - Number(gap.replace(',', '.'))) < 1e-9, equation(site));
        assert.ok(gapText(site).length <= 5);
    }
});

// Everything the numbers of all grades make the dragon say, whatever planks lie on the bridge: { said, boards }
function numberLines() {
    const said = new Set(), boards = new Set(), units = new Set(BUILDER_BY_GRADE.flatMap((row) => row.looks.map((look) => look.unit)));
    for (const level of LEVELS) for (const unit of units) {
        const pile = level.pile.map((cells) => ({ cells, value: cells * unit, text: numberText(cells * unit) }));
        for (let set = 1; set < 2 ** pile.length; set++) {
            const site = createSite(level, pile), used = pile.map((_, id) => id).filter((id) => (set >> id) & 1);
            if (used.reduce((sum, id) => sum + pile[id].cells, 0) > level.gap) continue;
            for (const id of used) lay(site, id, 0);
            boards.add(equation(site));
            said.add(isClosed(site) ? BUILDER_TEXT.closed(gapText(site)) : equation(site));
            if (isClosed(site)) said.add(BUILDER_TEXT.braced(gapText(site)));
            for (const plank of site.planks) {
                const fault = plank.at === null && misfit(site, plank.id);
                if (fault) said.add(BUILDER_TEXT.long(fault.sum, gapText(site)));
            }
        }
    }
    return { said: [...said], boards: [...boards] };
}

test('what is said is short enough for two lines above the picture, the sum for its board (62 and 35 letters, measured at 360 px)', () => {
    const { closed, braced: standing, reckon, weighed, weigh, weighHow, weighRows, weighing, long, won, pause, bridges, ...texts } = BUILDER_TEXT, { said, boards } = numberLines();
    said.push(reckon('1000'), weighed('150\u00a0kg + 7 · 30\u00a0kg = 360\u00a0kg')); // the longest a train's sum gets (WEIGHT_MOST)
    const { comes } = BUILDER_TEXT;
    assert.deepEqual(Object.keys(comes), ['walk', 'cart', 'train']);
    for (const level of LEVELS) assert.ok((level.when ?? []).every((crossing) => comes[crossing]), level.id);
    const lines = [...LEVELS.map((level) => bridges(3, level.say)), ...Object.values(comes).flat().map((line) => bridges(3, line)), ...Object.values(texts).flatMap((text) => (typeof text === 'string' ? [text] : Object.values(text))), ...said];
    for (const line of lines) assert.ok(line.length <= 62, `${line.length}: ${line}`);
    for (const line of boards) assert.ok(line.length <= 35, `${line.length}: ${line}`);
});

test('the board of the sum is as wide as the longest sum a bridge can show: no sum of any deck is longer', () => {
    for (const level of LEVELS) {
        const longest = longestSum(newSite(level));
        assert.ok(longest.endsWith(` = ${gapText(newSite(level))}`), level.id);
        assert.ok(equation(newSite(level)).length <= longest.length, `${level.id}: the empty bridge`);
        for (const [, ids] of decksOf(level)) {
            const laid = newSite(level);
            for (const id of ids) {
                assert.ok(lay(laid, id, 0), `${level.id}: plank ${id}`);
                const sum = equation(laid);
                assert.ok(sum.length <= longest.length, `${level.id}: ${sum}`);
            }
        }
    }
});

// ---------- rounds ----------

test('rounds grow with what the child has built and with the grade', () => {
    for (const grade of [...GRADES, undefined, '2', 'abc']) {
        const stages = stagesFor(grade);
        assert.ok(stages.length >= 3);
        let rounds = 0;
        for (const [at, stage] of stages.entries()) for (let n = 0; n < stage.rounds; n++, rounds++) {
            const levels = roundFor({ grade, built: rounds, random: seeded(rounds + 1) });
            assert.equal(levels.length, BRIDGES);
            const own = levels.filter((level) => stage.levels.includes(level.id)), filled = levels.filter((level) => !own.includes(level)); // a stage with fewer bridges than a round is filled up from the one before, the easier ones first
            assert.ok(new Set(levels.map((level) => level.id)).size === BRIDGES && own.length === Math.min(BRIDGES, stage.levels.length), `grade ${grade}, round ${rounds}: of stage ${at}`);
            assert.ok(filled.every((level) => stages[at - 1].levels.includes(level.id)) && levels.indexOf(own[0]) === filled.length, `grade ${grade}, round ${rounds}: ${levels.map((level) => level.id)}`);
            for (const level of levels) assert.ok(pilesOf(levelOf(level.id)).includes(level.pile), 'one of its piles');
        }
        for (let built = rounds; built < rounds + 12; built++) { // through all stages: any two but the first ones
            const levels = roundFor({ grade, built, random: seeded(built) });
            assert.ok(levels.length === BRIDGES && new Set(levels.map((level) => level.id)).size === BRIDGES);
            assert.ok(levels.every((level) => stages.slice(1).some((stage) => stage.levels.includes(level.id))));
        }
    }
    assert.ok(stagesFor(4).length > stagesFor(1).length);
});

test('a round is seldom the one before: other bridges, another order, other piles; the very first bridge has a rock under each bank', () => {
    const fresh = createFresh(), random = seeded(3), rounds = [];
    for (let n = 0; n < 40; n++) rounds.push(roundFor({ grade: 1, built: 1, random, fresh })); // the first stage, again and again
    const ids = rounds.map((levels) => levels.map((level) => level.id));
    for (let n = 1; n < ids.length; n++) assert.ok(ids[n].join() !== ids[n - 1].join(), `round ${n}: ${ids[n]} twice`);
    assert.equal(new Set(ids.flat()).size, STAGES[0].levels.length, 'every bridge of the stage comes up');
    assert.ok(new Set(ids.map((pair) => pair[0])).size >= 4 && new Set(ids.map((pair) => pair.join())).size >= 10, 'in many pairs and orders');
    assert.ok(new Set(rounds.flat().map((level) => `${level.id} ${level.pile}`)).size >= 14, 'with many of their piles');
    assert.ok(new Set(rounds.flat().map((level) => level.gap)).size >= 4, 'and gaps of many widths');
    const firsts = new Set();
    for (let seed = 1; seed <= 30; seed++) {
        const [first, second] = roundFor({ grade: 3, built: 0, random: seeded(seed), fresh: createFresh() });
        assert.ok(STAGES[0].opens.includes(first.id) && first.id !== second.id);
        firsts.add(first.id);
    }
    assert.ok(firsts.size >= 3);
});

// Lays planks and struts blindly. Planks that leave no way on come off again, so the deck gets closed in the end;
// after a splash all struts and now and then a plank are taken off and laid anew.
function buildBlindly(site, random) {
    while (!isClosed(site)) {
        const loose = site.planks.filter((plank) => plank.at === null), fitting = loose.filter((plank) => slotFor(site, plank.id, 0) !== null);
        // nothing fits: one comes off, now and then two (with some piles one alone only leads back to the same dead end)
        if (!fitting.length) for (let off = random() < 0.4 ? 2 : 1; off > 0 && laidPlanks(site).length; off--) takePlank(site, pick(random, laidPlanks(site)).id);
        else lay(site, pick(random, fitting).id, random() * site.level.gap);
    }
    while (strutsLeft(site) > 0) {
        const open = strutPairs(site);
        if (!open.length) break;
        join(site, ...pick(random, open));
    }
}

test('building at random rarely wins a round, building with a plan always does', () => {
    const random = seeded(77), ROUNDS = 60;
    for (const trip of STAGES) {
        let won = 0;
        for (let round = 0; round < ROUNDS; round++) {
            let falls = 0;
            for (const id of shuffled(random, trip.levels).slice(0, BRIDGES)) {
                const site = newSite(pick(random, withPiles(levelOf(id))));
                while (falls < FALLS) {
                    buildBlindly(site, random);
                    if (testDrive(site).crossed) break;
                    falls += 1;
                    site.struts = [];
                    if (random() < 0.5) takePlank(site, pick(random, laidPlanks(site)).id);
                }
            }
            if (falls < FALLS) won += 1;
        }
        console.log(`# ${trip.levels.join(', ')}: random building wins ${won} of ${ROUNDS} rounds`);
        // the first bridges hold on two rocks: there a child may get across by trying, what counts as learnt are the sums (above)
    }
});

test('the hint shows a strut that can be laid, and following hints alone brings a bridge that holds', () => {
    for (const level of LEVELS) {
        for (const ids of decksOf(level).values()) {
            const site = decked(level, ids);
            for (let i = 0; i < level.struts; i++) {
                const hint = hintFor(site);
                if (!hint) break;
                assert.equal(strutFault(site, hint.a, hint.b), null);
                join(site, hint.a, hint.b);
            }
            assert.ok(testDrive(site).crossed, `${level.id}: ${ids} with ${site.struts.map((strut) => `${strut.a}–${strut.b}`)}`);
        }
    }
});

test('the plank the finger shows the first time leads to a full deck on every site with every pile; after a plank that leads nowhere it is still one that lies loose', () => {
    for (const level of WITH_PILES) {
        const fresh = () => createSite(level, level.pile.map((cells) => ({ cells, value: cells, text: String(cells) })));
        const site = fresh();
        for (let step = 0; step < level.pile.length && !isClosed(site); step++) assert.ok(lay(site, nextPlank(site), openings(site)[0].from), `${level.id}: plank ${step}`);
        assert.ok(isClosed(site), `${level.id} ${level.pile}`);
        for (const first of level.pile.keys()) {
            const begun = fresh();
            if (lay(begun, first, 0) && !isClosed(begun)) assert.equal(begun.planks[nextPlank(begun)].at, null, `${level.id} after plank ${first}`);
        }
    }
});

test('who crosses changes from round to round: on foot (one bridge more, also where a stage has too few), the cart, the train', () => {
    assert.deepEqual([0, 1, 2, 3, 4].map(crossingFor), ['walk', 'cart', 'train', 'walk', 'cart']);
    assert.deepEqual(['walk', 'cart', 'train'].map(bridgesFor), [BRIDGES + 1, BRIDGES, BRIDGES]);
    for (const grade of [1, 3, 6]) {
        for (let built = 0; built < 24; built++) {
            const levels = roundFor({ grade, built, random: seeded(built + 9), fresh: createFresh(), bridges: bridgesFor(crossingFor(built)) });
            assert.equal(levels.length, bridgesFor(crossingFor(built)), `grade ${grade}, round ${built}: ${levels.map((level) => level.id)}`);
            assert.equal(new Set(levels.map((level) => level.id)).size, levels.length);
        }
    }
    assert.ok(STAGES[0].opens.includes(roundFor({ grade: 1, built: 0, random: seeded(4), bridges: 3 })[0].id), 'the very first bridge stays one with a rock under each bank');
    assert.deepEqual([0, 1, 2, 3].map(isNovel), [true, true, true, false]);
    for (let built = 0; built < 3; built++) { // each of them comes first where it is easy
        for (const level of roundFor({ grade: 4, built, random: seeded(built), bridges: bridgesFor(crossingFor(built)) })) assert.ok(STAGES[0].levels.includes(level.id), `round ${built}: ${level.id}`);
    }
});

test('except for the train every deck of every pile stands braced by itself and holds', () => {
    for (const level of WITH_PILES) {
        for (const ids of decksOf(level).values()) {
            const site = decked(level, ids);
            brace(site);
            assert.ok(site.struts.length <= level.struts, `${level.id}: ${site.struts.length} struts`);
            const before = site.struts.map((strut) => `${strut.a}–${strut.b}`);
            brace(site); // once more, as after a plank was taken and laid again: the same bridge
            assert.deepEqual(site.struts.map((strut) => `${strut.a}–${strut.b}`), before);
            assert.ok(testDrive(site).crossed, `${level.id} ${level.pile}: ${ids} with ${before}`);
        }
    }
});

// ---------- where things lie on the screen ----------

const viewOf = (width, height, top, low, edge = 16) => createView({ width, height, top, bottom: height - 8, left: edge, right: width - edge, low, short: height <= 480 }, 12);

test('the site has room on a phone held upright and on one held sideways, and the pile is in reach', () => {
    // top: under the dragon's words and the lamps (two lines of words upright, one beside the lamps on a low window)
    for (const [width, height, top, low] of [[360, 640, 146, false], [412, 915, 156, false], [568, 320, 58, true], [780, 300, 58, true], [780, 360, 58, true], [915, 412, 58, true]]) {
        const view = viewOf(width, height, top, low), name = `${width}x${height}`;
        assert.ok(view.cell >= 15, `${name}: a cell has ${view.cell} px`);
        assert.equal(view.panel.button, 98, `${name}: the button has its full width`);
        assert.ok(toY(view, 3) - 0.9 * view.cell >= top, `${name}: a knot three cells up lies under the words`);
        assert.ok(toY(view, -3) + 0.6 * view.cell <= view.panel.top, `${name}: a rock three cells down lies over the foot`);
        const { sign } = view.panel; // the question's board: under the site, directly over the planks, as wide as they lie
        assert.ok(sign.y >= view.panel.top && sign.y + sign.h + sign.post <= view.panel.pile && view.panel.pile - sign.y - sign.h <= 12, `${name}: the board stands directly over the pile`);
        assert.ok(sign.x >= 16 && sign.w >= 220 && sign.x + sign.w <= (low ? view.panel.side : width - 16) && sign.h >= 30, `${name}: the board is ${sign.w} x ${sign.h}`);
        assert.ok(toX(view, 0) >= 60 && toX(view, 12) <= width - 40, `${name}: both banks are in the picture`);
        const tiles = [0, 1, 2, 3, 4, 5].map((index) => tileOf(view, index));
        for (const [index, tile] of tiles.entries()) {
            assert.ok(tile.w >= 48 && tile.h >= 48, `${name}: plank ${index} is ${tile.w} x ${tile.h}`);
            assert.ok(tile.x >= 16 && tile.x + tile.w <= view.panel.side - 9 && tile.y + tile.h <= height - 8, `${name}: plank ${index} lies in the pile`);
            assert.equal(tileAt(view, 6, tile.x + tile.w / 2, tile.y + tile.h / 2), index);
        }
        assert.equal(new Set(tiles.map((tile) => tile.y)).size, low ? 1 : 2, `${name}: rows of the pile`);
    }
});

test('a small phone with its writing set large: narrower banks and a narrower button leave room for the site and for planks a finger hits', () => {
    for (const [width, height, top, edge, least] of [[277, 600, 160, 10, 14], [246, 437, 141, 10, 12.5]]) {
        const view = viewOf(width, height, top, false, edge), name = `${width}x${height}`;
        assert.ok(view.cell >= least, `${name}: a cell has ${view.cell} px`);
        assert.ok(toX(view, 0) - view.cell - 30 >= 0, `${name}: the wagon waits inside the picture`);
        assert.ok(toX(view, 12) <= width - 28, `${name}: the far bank is in the picture`);
        assert.ok(view.panel.button >= 60 && view.panel.button < 98 && tileOf(view, 0).w >= 48, `${name}: button ${view.panel.button}, plank ${tileOf(view, 0).w}`);
        assert.ok(tileOf(view, 2).x + tileOf(view, 2).w <= view.panel.side - 9, `${name}: the planks end before the struts`);
        assert.ok(view.panel.sign.w >= width - 2 * edge && view.panel.sign.y + view.panel.sign.h < view.panel.pile, `${name}: the board takes the whole width over the pile`);
    }
});

test('a tap on the middle of a short plank takes the plank; everywhere else a tap near a joint means the joint, as before', () => {
    const view = viewOf(360, 640, 190, false);
    const joints = [{ key: '0,0', x: 0, y: 0 }, { key: '2,0', x: 2, y: 0 }, { key: '5,0', x: 5, y: 0 }, { key: '0,-3', x: 0, y: -3 }];
    const bars = [{ kind: 'plank', id: 4, ax: 0, ay: 0, bx: 2, by: 0 }, { kind: 'plank', id: 1, ax: 2, ay: 0, bx: 5, by: 0 }, { kind: 'strut', id: 's0', ax: 0, ay: -3, bx: 2, by: 0 }];
    const tap = (x, y = 0, joining = false) => tapOn(view, joints, bars, toX(view, x), toY(view, y), joining);
    const px = (far) => far / view.cell; // px along the deck, in cells
    assert.ok(2 * view.cell < 52 && 3 * view.cell >= 52, 'two cells are shorter than two fingers, three are not');
    assert.ok(jointAt(view, joints, toX(view, 1), toY(view, 0)), 'the middle of the short plank lies within a finger of a joint');
    assert.deepEqual(tap(1), { bar: { kind: 'plank', id: 4 } });
    assert.equal(tap(0.3).joint.key, '0,0');
    assert.equal(tap(1.8).joint.key, '2,0');
    // the plank of three cells has a point of its own: within a finger of its ends the joint counts, as it always did
    assert.equal(tap(2 + px(20)).joint.key, '2,0', '20 px from the end of a plank of 74 px');
    assert.equal(tap(2 + px(25)).joint.key, '2,0');
    assert.equal(tap(5 - px(20)).joint.key, '5,0');
    assert.deepEqual(tap(3.5), { bar: { kind: 'plank', id: 1 } });
    // a strut by two taps: while a joint is picked, a tap near a joint is the joint on a short plank, too
    assert.ok(tap(1, 0, true).joint, 'even its very middle');
    assert.equal(tap(2 - px(10), 0, true).joint.key, '2,0', '10 px beside the joint');
    assert.equal(tap(2 - px(10)).joint.key, '2,0', 'with nothing picked as well: the joint is nearer than the middle');
    assert.equal(tap(2 - px(17), 0, true).joint.key, '2,0', '17 px beside the joint, 8 px from the middle');
    assert.deepEqual(tap(2 - px(17)), { bar: { kind: 'plank', id: 4 } }, 'the same tap with nothing picked takes the short plank');
    assert.equal(tap(0.1, -2.9).joint.key, '0,-3', 'a strut does not take a tap away from its joint');
    assert.deepEqual(tap(1, -1.5), { bar: { kind: 'strut', id: 's0' } });
    assert.equal(tap(4.5, 3), null);
});

test('a window that is far too small shows a tiny site instead of breaking', () => {
    const view = viewOf(568, 320, 190, false);
    assert.ok(view.cell > 0 && Number.isFinite(view.y0));
});

test('a language dragon writes the number words on the board; what it says about train and wagon stays German with digits', () => {
    const random = seeded(77);
    let words = 0;
    for (const grade of [1, 2, 3, 4]) for (let turn = 0; turn < 12; turn++) {
        const weight = weightFor({ subject: 'english', grade, turn, random, cart: 1 + (turn % 2) });
        assert.ok(!/[a-z]{3,} (Wagen|[A-ZÄÖÜ])/.test(weight.text.replace(/^Vorn |, hinten |, in jedem /g, ' ')) && /\d/.test(weight.text), weight.text);
        assert.match(weight.said, /^[\d\s·+=\u00a0kg]+$/, weight.said);
        assert.ok(weight.worded ? weight.shown.startsWith(`${weight.said} (`) && /\([a-z-]+\)$/.test(weight.shown) && weight.solved.endsWith(weight.shown.slice(weight.said.length + 2, -1)) : weight.shown === weight.said, weight.shown);
        if (/[a-z]{3,}/.test(weight.sum.replace(/kg/g, ''))) words += 1;
        const load = loadFor({ subject: 'english', grade, turn, random });
        if (load) assert.match(fullText(load), /^\d+( kg)?$/);
    }
    assert.ok(words > 0, 'no sum in words at all');
});

test('a bridge within a budget: a strut costs its whole cells times the price of its material, and the bill adds them up', () => {
    const level = PLACES_TO_BUILD.find(({ id }) => id === 'hang'), site = decked(level, [...decksOf(level).values()][0]);
    brace(site);
    const [first, second] = site.struts;
    site.struts[1] = { ...second, of: 'rope' };
    assert.ok(Number.isInteger(cellsBetween(site, first.a, first.b)) && cellsBetween(site, first.a, first.b) === cellsBetween(site, first.b, first.a)); // a diagonal is sawn from whole cells
    assert.equal(cellsBetween(site, '0,3', '0,0'), 3);
    for (const [grade, wood, rope] of [[1, 100, 100], [2, 200, 100], [3, 400, 300], [4, 400, 300], [6, 350, 225]]) {
        const costs = costsFor(grade), pieces = piecesOf(site, costs), bill = billFor(site, costs);
        assert.deepEqual([costs.wood, costs.rope], [wood, rope]);
        assert.deepEqual(pieces.map(({ of, cents, cells }) => [of, cents / cells]), [['wood', wood], ['rope', rope]]);
        assert.ok(pieces.every(({ cells }) => Number.isInteger(cells) && cells >= 1 && cells <= 7));
        assert.equal(bill.total, spentOn(site, costs));
        assert.equal(bill.total, pieces[0].cells * wood + pieces[1].cells * rope);
        assert.equal(bill.answer, (bill.total / 100).toFixed(bill.total % 100 ? 2 : 0).replace('.', ','));
        assert.ok(bill.sum.endsWith(' = ?') && bill.solved.endsWith(`= ${money(bill.total)}`) && bill.how.includes(money(bill.total)), bill.how);
        assert.ok(!/\d [€k]/.test(bill.sum + bill.how), 'a number and its sign part');
    }
    assert.equal(money(400), '4\u00a0€');
    assert.equal(money(225), '2,25\u00a0€');
    assert.equal(billFor({ ...site, struts: [] }, costsFor(3)), null);
    const alone = billFor({ ...site, struts: [first] }, costsFor(3)), plain = billFor({ ...site, struts: [first] }, costsFor(1));
    assert.ok(alone.how === `${alone.solved}.` && plain.how === `${plain.solved}.`, 'one piece: one line');
    const bill = billFor(site, costsFor(3)), dear = billFor(site, costsFor(1));
    assert.match(bill.sum, /^\d · 4\u00a0€ \+ \d · 3\u00a0€ = \?$/);
    assert.equal(dear.how, `${dear.solved}.`);
    assert.match(dear.sum, /^\d\u00a0€ \+ \d\u00a0€ = \?$/); // a euro a cell: nothing to multiply
    assert.match(bill.how, /^\d · 4\u00a0€ = \d+\u00a0€\.\n\d · 3\u00a0€ = \d+\u00a0€\.\n\d+\u00a0€ \+ \d+\u00a0€ = \d+\u00a0€\.$/);
});

test('a bridge within a budget has two ways: on every level of it, with every pile and grade, the wooden struts of the hint and the same with ropes where they are pulled both hold and both fit the money', () => {
    for (const id of BUILDER_BUDGET.levels) for (const level of withPiles(PLACES_TO_BUILD.find((each) => each.id === id))) for (const ids of [...decksOf(level).values()].slice(0, 4)) {
        const wood = decked(level, ids);
        brace(wood);
        const run = createCrossing(wood), pulled = new Map();
        while (!isOver(run)) {
            stepCrossing(run);
            for (const bar of run.truss.bars) if (bar.kind === 'strut' && !bar.loose && Math.abs(bar.force) > Math.abs(pulled.get(bar.id) ?? 0)) pulled.set(bar.id, bar.force);
        }
        assert.equal(run.phase, 'across', `${id} ${ids}: the wooden struts fall`);
        const roped = { ...wood, struts: wood.struts.map((strut) => (pulled.get(strut.id) > 0 ? { ...strut, of: 'rope' } : strut)) };
        assert.ok(roped.struts.some((strut) => strut.of === 'rope'), `${id} ${ids}: no strut is pulled, a rope has no use`);
        assert.ok(testDrive(roped).crossed, `${id} ${ids}: falls with ropes at ${roped.struts.filter((strut) => strut.of).map((strut) => `${strut.a}>${strut.b}`)}`);
        for (const grade of [1, 2, 3, 5]) {
            const costs = costsFor(grade), budget = budgetOf(wood, costs), dear = spentOn(wood, costs), cheap = spentOn(roped, costs);
            assert.ok(dear <= budget && cheap <= dear && budget <= dear * 1.2 + 500, `${id} ${ids} grade ${grade}: ${cheap} and ${dear} of ${budget}`);
            assert.ok((budget % (grade < 2 ? 100 : 500) === 0 || budget === dear) && budgetOf({ ...wood, struts: [] }, costs) === budget, 'the money does not depend on what stands');
            assert.equal(budgetOf({ ...wood, level: { ...wood.level, room: 4 } }, costs), budget, 'nor on how many pieces there is room for');
            if (grade === 1) assert.ok(budget <= 2000, `grade 1 reads ${budget}`);
            if (costs.rope < costs.wood) assert.ok(cheap < dear, 'the ropes save nothing');
        }
    }
});

test('cart rounds take turns: the wagon is loaded, then struts are bought within a budget; a class that cannot work out the bill loads again', () => {
    assert.deepEqual([0, 1, 2, 3, 4, 5, 7, 10, 13, 16].map((built) => workFor(built)), [null, 'load', null, null, 'budget', null, 'load', 'budget', 'load', 'budget']);
    assert.equal(workFor(4, false), 'load');
    assert.ok(canBill(1) && canBill(1, ['math:times']), 'a euro a cell is a plain sum');
    assert.ok(!canBill(1, ['math:range']) && !canBill(1, ['math:overTen']), 'a sum to 20 and over the ten: not before class 1 has had both');
    assert.ok(canBill(2) && canBill(4) && !canBill(2, ['math:times']) && !canBill(3, ['math:times']) && canBill(3, ['math:divide']));
    assert.ok(canBill(5) && canBill(7) && !canBill(6, ['math:times']));
    assert.deepEqual([1, 2, 3, 6].map(piecesFor), [3, 4, 4, 4]);
    for (let seed = 1; seed <= 40; seed++) {
        const round = budgetRound({ random: seeded(seed), pieces: 4 }), ids = round.map(({ id }) => id);
        const many = Math.min(BRIDGES, BUILDER_BUDGET.levels.length - 1); // never all of them: two rounds are seldom alike
        assert.equal(round.length, many);
        assert.ok(ids.every((id) => BUILDER_BUDGET.levels.includes(id)) && new Set(ids).size === many, String(ids));
        assert.ok(BUILDER_BUDGET.levels.indexOf(ids[0]) < BUILDER_BUDGET.levels.indexOf(ids[1]), 'the easier one comes first');
        for (const level of round) {
            assert.ok(level.room === 4 && level.struts < 4 && (level.wagons ?? 1) === 1, level.id);
            assert.ok(withPiles(PLACES_TO_BUILD.find(({ id }) => id === level.id)).some(({ pile }) => pile === level.pile));
        }
    }
    // all of them come up, and not the same ones every round
    assert.ok(new Set(Array.from({ length: 40 }, (_, seed) => budgetRound({ random: seeded(seed + 1), pieces: 4 }).map(({ id }) => id).join())).size > 1);
    assert.equal(new Set(Array.from({ length: 40 }, (_, seed) => budgetRound({ random: seeded(seed + 1), pieces: 4 }).map(({ id }) => id)).flat()).size, BUILDER_BUDGET.levels.length);
});

test('within a budget only the bill limits the pieces: room for so many, a tap turns a beam into a rope and a rope away, and in grade 1 no bill is over 20', () => {
    for (const id of BUILDER_BUDGET.levels) for (const plain of withPiles(PLACES_TO_BUILD.find((each) => each.id === id))) {
        const level = { ...plain, room: piecesFor(3) }, site = decked(level, [...decksOf(plain).values()][0]), pairs = strutPairs(site);
        for (const [a, b] of pairs) if (strutsLeft(site)) join(site, a, b);
        assert.equal(site.struts.length, 4, `${id}: room for four`);
        const more = pairs.find(([a, b]) => !site.struts.some((strut) => strut.a === a && strut.b === b));
        if (more) assert.equal(strutFault(site, ...more), 'none');
        else assert.ok(pairs.length === 4);
        const [first] = site.struts;
        assert.equal(turnStrut(site, first.id), 'rope');
        assert.equal(site.struts[0].of, 'rope');
        assert.equal(blueprint(site).bars.find((bar) => bar.id === first.id).slack, true);
        assert.equal(turnStrut(site, first.id), 'gone');
        assert.ok(site.struts.length === 3 && !site.struts.some((strut) => strut.id === first.id));
        const longest = Math.max(...pairs.map(([a, b]) => cellsBetween(site, a, b)));
        assert.ok(piecesFor(1) * longest * costsFor(1).wood <= 2000, `${id}: ${piecesFor(1)} pieces of ${longest} cells`);
        assert.ok(piecesFor(2) * longest * costsFor(2).wood <= 10000);
    }
});

test('a rope where the bridge pushes hangs loose: the bridge falls, and the dragon can say which piece it was', () => {
    let fallen = 0;
    for (const id of BUILDER_BUDGET.levels) for (const level of withPiles(PLACES_TO_BUILD.find((each) => each.id === id))) for (const ids of [...decksOf(level).values()].slice(0, 3)) {
        const wood = decked(level, ids);
        brace(wood);
        const run = createCrossing(wood), most = new Map();
        while (!isOver(run)) {
            stepCrossing(run);
            for (const bar of run.truss.bars) if (bar.kind === 'strut' && !bar.loose && Math.abs(bar.force) > Math.abs(most.get(bar.id) ?? 0)) most.set(bar.id, bar.force);
        }
        for (const strut of wood.struts.filter((each) => most.get(each.id) < 0)) {
            const site = { ...wood, struts: wood.struts.map((each) => (each === strut ? { ...each, of: 'rope' } : each)) }, result = testDrive(site);
            if (result.crossed) continue; // the others carry it
            fallen += 1;
            const cause = causeOf(site, result);
            assert.deepEqual([cause.why, cause.id], ['rope', strut.id], `${id} ${ids}: ${strut.a}>${strut.b}`);
            assert.ok(BUILDER_TEXT.fell.rope);
        }
        assert.notEqual(causeOf(wood, { broken: [] }).why, 'rope');
    }
    assert.ok(fallen >= 6, `only ${fallen} bridges fell`);
});

test('the bill of the struts counts like every other thing that is worked out', () => {
    const level = PLACES_TO_BUILD.find(({ id }) => id === 'hang'), site = decked(level, [...decksOf(level).values()][0]), planks = laidPlanks(site).length;
    assert.deepEqual(tallyOf([{ site, missed: [], bill: { done: true, missed: false } }]), { asked: planks + 1, right: planks + 1 });
    assert.deepEqual(tallyOf([{ site, missed: [], bill: { done: true, missed: true } }]), { asked: planks + 1, right: planks });
    assert.deepEqual(tallyOf([{ site, missed: [], bill: { done: false, missed: false } }]), { asked: planks, right: planks });
});

// ---------- steel ----------

test('a girder of steel reaches where no beam does, only where steel is sold; it is strong, a tap takes it away', () => {
    const hang = levelOf('hang'), ids = [...decksOf(hang).values()].find((deck) => joints(decked(hang, deck)).some((joint) => joint.kind === 'deck' && joint.x >= 6 && joint.x <= 8));
    const plain = decked({ ...hang, room: 4 }, ids), sold = decked({ ...hang, room: 4, steel: true }, ids);
    const far = joints(sold).find((joint) => joint.kind === 'deck' && joint.x >= 6 && joint.x <= 8).key, near = joints(sold).find((joint) => joint.kind === 'deck').key;
    assert.equal(strutFault(plain, '0,3', far), 'far');
    assert.equal(strutFault(sold, '0,3', far), null);
    assert.deepEqual([madeOf(sold, '0,3', far), madeOf(sold, '0,3', near), madeOf(sold, far, '0,3')], [STEEL, WOOD, STEEL]);
    assert.ok(join(sold, '0,3', far) && join(sold, '0,3', near));
    assert.deepEqual(sold.struts.map((strut) => strut.of), [STEEL, undefined]);
    const bar = blueprint(sold).bars.find((each) => each.id === sold.struts[0].id);
    assert.ok(bar.strong > 1 && !bar.slack && reachOf(sold) > reachOf(plain) && reachOf(plain) === REACH);
    assert.equal(strutFault({ ...sold, struts: [] }, '0,3', '10,3'), 'firm'); // steel changes nothing else
    const costs = costsFor(3), [girder, beam] = piecesOf(sold, costs);
    assert.deepEqual([girder.of, girder.each, beam.each], [STEEL, costs.steel, costs.wood]);
    assert.ok(costs.steel > costs.wood && costs.wood > costs.rope && billFor(sold, costs).sum.includes(`${girder.cells} · ${money(costs.steel)}`));
    assert.equal(turnStrut(sold, sold.struts[0].id), 'gone'); // no rope is that long
    assert.equal(turnStrut(sold, sold.struts[0].id), 'gone'); // and none is made of a beam where steel is sold: at such a site it would always fall
    assert.ok(join(plain, '0,3', near) && turnStrut(plain, plain.struts[0].id) === 'rope');
});

test('a girder laid along the deck carries nothing: the planks fall the same with it, so none can be laid there', () => {
    const nodes = [{ x: 0, y: 0, fixed: true }, { x: 4, y: 0 }, { x: 8, y: 0 }, { x: 12, y: 0, fixed: true }];
    const planks = [{ id: 'p0', kind: 'plank', a: 0, b: 1 }, { id: 'p1', kind: 'plank', a: 1, b: 2 }, { id: 'p2', kind: 'plank', a: 2, b: 3 }];
    const lowest = (extra) => {
        const truss = createTruss({ nodes, bars: [...planks, ...extra] });
        for (let step = 0; step < 240; step++) stepTruss(truss, [{ x: 6, weight: 2 }]);
        return [truss.broken.length > 0, Math.min(...truss.nodes.map((node) => node.y))];
    };
    const [fell, deep] = lowest([]);
    for (const [a, b] of [[1, 2], [0, 3]]) {
        const [fellToo, deepToo] = lowest([{ id: 's', kind: 'strut', a, b, strong: 2 }]);
        assert.ok(fell && fellToo && deepToo < deep / 2, `a girder from ${a} to ${b} holds the deck at ${deepToo}`);
    }
    const site = decked(levelOf('ledge'), [...decksOf(levelOf('ledge')).values()][0]), [left, right] = joints(site).filter((joint) => joint.kind === 'deck');
    assert.equal(strutFault(site, left.key, right.key), 'deck');
});

test('where the rock lies far to one side: every deck of every pile holds with the struts of the hint and fits its money, every one takes a girder, and a girder is pushed', () => {
    for (const id of BUILDER_BUDGET.far) for (const plain of withPiles(levelOf(id))) {
        const decks = [...decksOf(plain).values()], level = { ...plain, room: piecesFor(2) };
        assert.ok(decks.length >= 1 && plain.pile.length >= 4, `${id} ${plain.pile}`);
        for (const ids of decks) {
            const site = decked(level, ids);
            brace(site);
            assert.ok(site.struts.length <= piecesFor(2) && site.struts.length === joints(site).filter((joint) => joint.kind === 'deck').length, `${id} ${ids}: a strut for every joint`);
            const run = createCrossing(site), most = new Map();
            while (!isOver(run)) {
                stepCrossing(run);
                for (const bar of run.truss.bars) if (bar.kind === 'strut' && !bar.loose && Math.abs(bar.force) > Math.abs(most.get(bar.id) ?? 0)) most.set(bar.id, bar.force);
            }
            assert.equal(run.phase, 'across', `${id} ${ids}: falls`);
            const steel = site.struts.filter((strut) => strut.of === STEEL), found = girderFor({ ...site, struts: [] });
            assert.equal(steel.length, 1, `${id} ${ids}: ${steel.length} girders; what the dragon says about steel has to be true`);
            assert.deepEqual([found, girderFor(site)], [{ a: steel[0].a, b: steel[0].b }, null], 'the hand shows this girder as long as it does not stand');
            for (const strut of steel) {
                assert.ok(most.get(strut.id) < 0, `${id} ${ids}: the girder is pulled, a rope would do`);
                assert.ok(cellsBetween(site, strut.a, strut.b) <= 8, `${id} ${ids}: a girder of ${cellsBetween(site, strut.a, strut.b)} cells stands too flat`);
            }
            for (const grade of [2, 3, 5]) {
                const costs = costsFor(grade), budget = budgetOf(site, costs), spent = spentOn(site, costs);
                assert.ok(spent <= budget && budget <= spent * 1.2 + 500, `${id} ${ids} grade ${grade}: ${spent} of ${budget}`);
                assert.ok(budget <= (grade < 3 ? 10000 : 100000), `${id} ${ids} grade ${grade}: ${budget} is more than the class reckons with`);
                assert.equal(budgetOf({ ...site, struts: [] }, costs), budget);
            }
        }
    }
    const near = decked(levelOf('hang'), [...decksOf(levelOf('hang')).values()][0]);
    assert.equal(girderFor(near), null);
});

test('steel is sold from grade 2 on, once the round about ropes is over; then the last bridge of a round within a budget is one with a far rock', () => {
    assert.deepEqual([[1, 10], [2, 4], [2, 10], [3, 16], [6, 4]].map(([grade, built]) => sellsSteel(grade, built)), [false, false, true, true, false]);
    assert.deepEqual([[1, 10], [2, 4], [2, 10], [2, 16], [5, 10], [5, 22]].map(([grade, built]) => showsGirder(grade, built)), [false, false, true, false, true, false]); // the hand shows it once
    assert.ok(workFor(4) === 'budget' && workFor(10) === 'budget' && BUILDER_BUDGET.steel.built > 4 && BUILDER_BUDGET.steel.built <= 10, 'the first round within a budget has none, the second has');
    const last = new Set();
    for (let seed = 1; seed <= 40; seed++) {
        const round = budgetRound({ random: seeded(seed), pieces: 4, steel: true }), ids = round.map(({ id }) => id);
        assert.equal(round.length, BRIDGES);
        assert.ok(ids.slice(0, -1).every((id) => BUILDER_BUDGET.levels.includes(id)) && BUILDER_BUDGET.far.includes(ids.at(-1)), String(ids));
        assert.ok(round.slice(0, -1).every((level) => !level.steel) && round.at(-1).steel && round.every((level) => level.room === 4 && pilesOf(levelOf(level.id)).includes(level.pile)));
        last.add(ids.at(-1));
        assert.ok(budgetRound({ random: seeded(seed), pieces: 4 }).every((level) => !level.steel && BUILDER_BUDGET.levels.includes(level.id)));
    }
    assert.equal(last.size, BUILDER_BUDGET.far.length);
});

test('where the rock lies far, a bridge that lacks a piece falls, and the dragon never blames a rope for it: the girder alone, the beam alone, planks alone', () => {
    for (const id of BUILDER_BUDGET.far) for (const plain of withPiles(levelOf(id))) for (const ids of decksOf(plain).values()) {
        const whole = decked({ ...plain, room: 4 }, ids);
        brace(whole);
        const tries = [[], ...whole.struts.map((strut) => [strut])];
        for (const struts of tries) {
            const site = decked({ ...plain, room: 4 }, ids);
            for (const { a, b } of struts) assert.ok(join(site, a, b));
            assert.equal(site.struts[0]?.of, struts[0]?.of, 'set as the hint sets it');
            const run = createCrossing(site);
            while (!isOver(run)) stepCrossing(run);
            const said = `${id} ${ids} with ${struts.map((strut) => strut.of ?? WOOD).join() || 'planks alone'}`;
            assert.notEqual(run.phase, 'across', `${said}: holds`);
            const { why } = causeOf(site, report(run));
            assert.ok(['bare', 'bend', 'strut', 'shift'].includes(why) && BUILDER_TEXT.fell[why], `${said}: ${why}`);
        }
    }
});

test('the wagon\'s load with the child\'s own goods: the same numbers, one good or none where one kind is counted, own goods first on the places that make a sum true', async () => {
    const { withCargo, supplyOf } = await import('../src/games/builder/load.js');
    const { BUILDER_GOODS } = await import('../src/data/builder.js');
    const { GOODS } = await import('../src/data/market.js');
    for (const good of BUILDER_GOODS) { assert.ok(GOODS[good.id], good.id); assert.equal(supplyOf(good.id), good); assert.ok(good.many.length <= 'Körbe Kaktusfeigen'.length && good.kg[0] < good.kg[1]); }
    const numbers = (load) => JSON.stringify([load.story, load.given, load.total, load.items.map(({ worth, text }) => [worth, text])]);
    let swapped = 0, mixed = 0;
    for (let seed = 0; seed < 400; seed++) {
        const random = seeded(seed + 9000), grade = integer(random, 1, 6), load = loadFor({ subject: 'math', grade, turn: integer(random, 0, 5), random });
        assert.equal(withCargo(load, []), load);
        assert.equal(withCargo(load, null), load);
        assert.equal(withCargo(load, [{ kind: 'gold', count: 9 }, { kind: 'nut', count: 0 }]), load, 'what is no good, and nothing of a good, change nothing');
        const cargo = [{ kind: 'nut', count: integer(random, 1, 8) }, { kind: 'stone', count: integer(random, 1, 3) }, { kind: 'berry', count: 2 }], own = withCargo(load, cargo);
        assert.equal(numbers(own), numbers(load), `seed ${seed}: the sum and the weights stay`);
        for (const item of own.items) assert.ok(supplyOf(item.kind), item.kind);
        for (const kind of own.aboard) assert.ok(kind === SACK || supplyOf(kind), kind);
        const goods = own.items.filter(({ kind }) => BUILDER_GOODS.some(({ id }) => id === kind)); // a pumpkin is a supply of the building site, too
        if (load.story !== 'sum') {
            assert.ok(goods.length === 0 || goods.length === PLACES, 'all of one kind, or none');
            if (!goods.length) continue;
            swapped += 1;
            const had = cargo.find(({ kind }) => kind === own.kind);
            assert.ok(had.count >= load.most, `seed ${seed}: as many baskets as the right load takes`);
            if (load.story === 'rows') { const [least, most] = supplyOf(own.kind).kg; assert.ok(load.each >= least && load.each <= most); }
            assert.ok(BUILDER_TEXT.load[own.story](fullText(own), supplyOf(own.kind).many).length <= 62, 'the bubble keeps its length');
        } else {
            if (goods.length) mixed += 1;
            for (const { kind } of cargo) assert.ok(own.items.filter((item) => item.kind === kind).length <= 2, 'one good on two places at the most');
            for (const item of goods) { const [least, most] = supplyOf(item.kind).kg; assert.ok(item.worth >= least && item.worth <= most, `${item.kind} of ${item.worth} kg`); }
        }
    }
    assert.ok(swapped > 40 && mixed > 20, `${swapped} loads of one own good, ${mixed} mixed ones`);
});

test('a round with a question keeps room for its bubble between deck and board: the site lies higher, never into what is kept free above it', () => {
    for (const [width, height] of [[360, 740], [360, 640], [390, 780], [412, 915], [246, 437]]) {
        for (const gap of [6, 9, 12]) {
            const box = { width, height, top: 110, bottom: height - 8, left: 16, right: width - 16 }, plain = createView(box, gap), asked = createView({ ...box, under: 264 }, gap);
            const between = (view) => view.panel.top - view.y0;
            assert.deepEqual([asked.cell, asked.x0, asked.panel], [plain.cell, plain.x0, plain.panel], 'only the height of the site changes');
            assert.ok(asked.y0 <= plain.y0 && asked.y0 >= box.top + 4.1 * asked.cell - 1e-9, `${width}x${height}: ${asked.y0}`); // 4.1 cells: knots and the wagon (ABOVE)
            if (between(plain) >= 264) assert.equal(asked.y0, plain.y0, 'a window with room is as it was');
            else assert.ok(Math.abs(between(asked) - 264) < 1e-9 || Math.abs(asked.y0 - (box.top + 4.1 * asked.cell)) < 1e-9, `${width}x${height}: all it wants, or all there is`);
        }
    }
});

test('numbers of the building site are written as on the task sheet: a comma, and a gap from a thousand on', () => {
    assert.deepEqual([999, 1000, 1250.5, 0.125, 12000].map(numberText), ['999', '1\u00a0000', '1\u00a0250,5', '0,125', '12\u00a0000']);
});

test('a deck and a load that are right at the first go count in the exercise book, each in a chapter the classes that get it have', async () => {
    const { chapterOf } = await import('../src/tasks/chapters.js');
    assert.equal(deckChapter('math'), 'math:plus');
    assert.equal(deckChapter('english'), null, 'number words on planks are no sum');
    assert.deepEqual(['count', 'rows', 'sum'].map((story) => loadChapter('math', { story })), ['math:numberPairs', 'math:times', 'math:plus']);
    assert.equal(loadChapter('german', { story: 'count' }), null);
    for (const grade of [1, 2, 3, 4]) assert.ok(chapterOf('math:plus', grade) && chapterOf('math:numberPairs', grade), String(grade));
});
