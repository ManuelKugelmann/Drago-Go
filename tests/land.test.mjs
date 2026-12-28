// The endless land: the ground from a seed, what the child changes in it, building and the sum of a wall, soft corners.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SURROUNDINGS } from '../src/data/surroundings.js';
import { BLOCKS, SEEN_IN, HELD, HELD_PAGES, LAND, LOOKS, LUMPS, PIECES, SUM_FROM, SUM_KINDS, SUM_MOST } from '../src/data/land.js';
import { LAND_THINGS } from '../src/data/landThings.js';
import { RUBBLE } from '../src/data/rubble.js';
import { afterBuild, afterDig, buildPlan, digPlan, nextKind, spanOf, sumOf, sumQuestion } from '../src/land/build.js';
import { cellAt, hitLump, isFree, isGround, lumpGone, validLand, withCell } from '../src/land/cells.js';
import { cornerOf, rimsOf, shapesOf } from '../src/land/corners.js';
import { chance, createGround } from '../src/land/ground.js';
import { swayOf, unswayed } from '../src/land/sway.js';

const SEEDS = [1, 777, 12345, 987654321];
const FIXED = { root: 12, fibre: 7, vein: 6, rock: 96, mark: 412658 }; // what lies under seed 777 between the columns -100 and 100
const areaOf = (shape) => Math.abs(shape.reduce((sum, [x, y], n) => { const [nextX, nextY] = shape[(n + 1) % shape.length]; return sum + x * nextY - nextX * y; }, 0)) / 2;
const lumpsIn = (ground, from, to) => {
    const found = new Map();
    for (let x = from; x < to; x++) for (let y = -6; y < LAND.down; y++) { const lump = ground.lumpAt(x, y); if (lump) found.set(lump.id, lump); }
    return [...found.values()];
};

test('the same seed makes the same land, whoever asks first and from which side', () => {
    for (const seed of SEEDS) {
        const one = createGround(seed), other = createGround(seed);
        for (let x = 200; x > -200; x -= 7) other.lumpAt(x, 12); // asked in another order
        for (let x = -150; x < 150; x++) {
            assert.equal(one.lawnAt(x), other.lawnAt(x));
            for (let y = -6; y < LAND.down + 2; y += 3) {
                assert.equal(one.plainAt(x, y), other.plainAt(x, y));
                assert.deepEqual(one.lumpAt(x, y), other.lumpAt(x, y));
            }
        }
    }
    assert.notDeepEqual([...Array(60)].map((_, x) => createGround(1).lawnAt(x * 5)), [...Array(60)].map((_, x) => createGround(2).lawnAt(x * 5)), 'another seed, another land');
    for (let n = 0; n < 500; n++) { const value = chance(5, n, -n, n * 7); assert.ok(value >= 0 && value < 1); }
});

test('the lawn is level at the gate and never a cliff; under it earth, then clay, then rock nobody digs', () => {
    for (const seed of SEEDS) {
        const ground = createGround(seed);
        for (let x = -LAND.level; x <= LAND.level; x++) assert.equal(ground.lawnAt(x), 0);
        for (let x = -300; x < 300; x++) {
            assert.ok(Math.abs(ground.lawnAt(x) - ground.lawnAt(x + 1)) <= 1, `a step of more than one cell at ${x}`);
            const lawn = ground.lawnAt(x), column = [...Array(LAND.down + 4 - lawn)].map((_, n) => ground.plainAt(x, lawn + n)).join(' ');
            assert.equal(ground.plainAt(x, lawn - 1), 'air');
            assert.match(column, /^(earth ){3,6}(clay )+(deep ?)+$/, `${seed} at ${x}: ${column}`);
        }
    }
});

test('the clay under the earth is one slow wave: never two rows apart from the column beside it, and not level everywhere', () => {
    for (const seed of SEEDS) {
        const ground = createGround(seed), rows = new Set();
        for (let x = -300; x < 300; x++) {
            assert.ok(Math.abs(ground.clayAt(x) - ground.clayAt(x + 1)) <= 1, `${seed}: a step of more than one cell at ${x}`);
            assert.equal(ground.plainAt(x, ground.clayAt(x)), 'clay');
            assert.equal(ground.plainAt(x, ground.clayAt(x) - 1), 'earth');
            rows.add(ground.clayAt(x) - ground.lawnAt(x));
        }
        assert.ok(rows.size >= 3, `${seed}: the earth is ${[...rows]} cells deep`);
    }
});

test('lumps: three to eight cells in one piece, under the lawn, never touching another, the same from every cell, across the border of a chunk too', () => {
    for (const seed of SEEDS) {
        const ground = createGround(seed), lumps = lumpsIn(ground, -4 * LAND.chunk, 4 * LAND.chunk), owner = new Map();
        assert.ok(lumps.length > 60, `${lumps.length} lumps`);
        for (const lump of lumps) {
            assert.ok(lump.cells.length >= LUMPS.cells[0] && lump.cells.length <= LUMPS.cells[1], `${lump.cells.length} cells`);
            assert.ok(RUBBLE[lump.rubble], lump.rubble);
            for (const [x, y] of lump.cells) {
                assert.ok(y > ground.lawnAt(x) && y < LAND.down, 'under the lawn, over the deep rock');
                assert.equal(ground.lumpAt(x, y), lump);
                owner.set(`${x},${y}`, lump.id);
            }
        }
        for (const [key, id] of owner) {
            const [x, y] = key.split(',').map(Number);
            for (const [stepX, stepY] of [[1, 0], [0, 1], [1, 1], [1, -1]]) assert.ok((owner.get(`${x + stepX},${y + stepY}`) ?? id) === id, `two lumps touch at ${key}`);
        }
        assert.equal(new Set(lumps.map(({ id }) => id)).size, lumps.length, 'every lump has a name of its own');
        const looks = new Set(lumps.map(({ look }) => look));
        assert.deepEqual([...looks].sort(), ['fibre', 'rock', 'root', 'vein']);
        for (const lump of lumps.filter(({ look }) => look === 'vein')) assert.ok(lump.cells.every(([, y]) => y >= 12), 'crystal lies deep');
    }
});

test('what the child changes is all that is kept, and a broken store does no harm', () => {
    const ground = createGround(777);
    let land = validLand(null, 777);
    assert.deepEqual(land, { seed: 777, cells: {}, hits: {}, things: [] });
    const lawn = ground.lawnAt(40);
    land = withCell(ground, land, 40, lawn, 'air');
    assert.equal(cellAt(ground, land, 40, lawn).kind, 'air');
    land = withCell(ground, land, 40, lawn, 'stone');
    assert.deepEqual(cellAt(ground, land, 40, lawn), { kind: 'stone', built: true });
    land = withCell(ground, land, -1, -1, 'plank'); // a column left of nought lies in the chunk before it
    assert.deepEqual(Object.keys(land.cells).sort(), ['-1', '1']);
    assert.deepEqual(validLand(JSON.parse(JSON.stringify(land)), 5), land);
    land = withCell(ground, withCell(ground, land, 40, lawn, 'air'), -1, -1, 'air');
    assert.deepEqual(land.cells, { 1: { [`${40 - LAND.chunk},${lawn}`]: 'air' } }, 'air where air was is not kept');
    land = withCell(ground, land, 40, lawn, 'earth');
    assert.deepEqual(land.cells, {}, 'earth filled back where earth was is not kept');
    const broken = validLand({ seed: 'x', cells: { a: { '1,1': 'stone' }, 0: { '99,1': 'stone', '3,2': 'gold', '4,-2': 'plank' }, 2: null }, hits: { '1,2': 2, x: 1, '3,3': -1 } }, 9);
    assert.deepEqual(broken, { seed: 9, cells: { 0: { '4,-2': 'plank' } }, hits: { '1,2': 2 }, things: [] });
    assert.ok(isFree({ kind: 'air' }) && !isGround({ kind: 'air' }) && !isGround({ kind: 'ladder' }) && isGround({ kind: 'plank' }) && isGround({ kind: 'clay' }));
});

test('a lump comes away as a whole after its right answers and gives what its kind gives; earth and clay come away by the shovel for nothing', () => {
    const ground = createGround(12345), [lump] = lumpsIn(ground, 0, 200).filter(({ rubble }) => RUBBLE[rubble].hits === 2);
    let land = validLand(null, 12345), gives = null;
    assert.deepEqual(digPlan(ground, land, lump.cells).takes, [], 'the shovel alone does not take a lump');
    assert.equal(digPlan(ground, land, lump.cells).lump, lump);
    ({ land, gives } = hitLump(land, lump));
    assert.equal(gives, null);
    assert.ok(!lumpGone(land, lump) && cellAt(ground, land, ...lump.cells[0]).lump === lump);
    ({ land, gives } = hitLump(land, lump));
    assert.deepEqual(gives, RUBBLE[lump.rubble].gives);
    assert.ok(lumpGone(land, lump) && lump.cells.every(([x, y]) => isFree(cellAt(ground, land, x, y))));
    assert.deepEqual(hitLump(land, lump).gives, null, 'nothing twice');

    const lawn = ground.lawnAt(3), plan = digPlan(ground, land, spanOf([2, lawn - 1], [4, lawn + 1]).cells);
    assert.equal(plan.takes.length, 6, 'the row of air above is not dug');
    assert.deepEqual(plan.back, { stone: 0, wood: 0, crystal: 0, fibre: 0 });
    assert.deepEqual(digPlan(ground, land, [[0, LAND.down], [0, LAND.down + 3]]).takes, [], 'the deep rock stays');
    const dug = afterDig(ground, land, plan);
    assert.ok(plan.takes.every(([x, y]) => isFree(cellAt(ground, dug, x, y))));
});

test('a piece is set where nothing is and where it holds; it costs its price, and taking it down gives all of it back', () => {
    const ground = createGround(777), land = validLand(null, 777), lawn = ground.lawnAt(0);
    const wall = spanOf([-2, lawn - 4], [3, lawn - 1]), plan = buildPlan(ground, land, 'stone', wall.cells);
    assert.equal(plan.sets.length, 24);
    assert.deepEqual(plan.price, { stone: 24, wood: 0, crystal: 0, fibre: 0 });
    assert.equal(plan.loose, 0);
    assert.ok(plan.sets.slice(0, 6).every(([, y]) => y === lawn - 1), 'the row on the ground first');
    const hanging = buildPlan(ground, land, 'plank', spanOf([-2, lawn - 9], [3, lawn - 6]).cells);
    assert.deepEqual([hanging.sets.length, hanging.loose], [0, 24], 'nothing is set that hangs in the air');
    const half = buildPlan(ground, land, 'plank', spanOf([0, lawn - 2], [2, lawn + 1]).cells);
    assert.equal(half.sets.length, 6, 'only the cells above the ground are free');
    const built = afterBuild(ground, land, 'stone', plan);
    assert.ok(plan.sets.every(([x, y]) => cellAt(ground, built, x, y).kind === 'stone'));
    assert.equal(buildPlan(ground, built, 'plank', wall.cells).sets.length, 0, 'not where something stands');
    assert.equal(buildPlan(ground, built, 'ladder', [[4, lawn - 4]]).sets.length, 1, 'it holds beside a wall');
    const ladders = afterBuild(ground, built, 'ladder', buildPlan(ground, built, 'ladder', spanOf([4, lawn - 6], [4, lawn - 1]).cells));
    assert.equal(buildPlan(ground, ladders, 'plank', [[5, lawn - 6]]).sets.length, 1, 'and a plank holds beside a ladder');
    const down = digPlan(ground, built, wall.cells);
    assert.deepEqual([down.takes.length, down.back], [24, plan.price]);
    assert.deepEqual(afterDig(ground, built, down), land, 'the land is as it was');
    assert.equal(buildPlan(ground, land, 'stone', [[0, -LAND.up - 1]]).sets.length, 0);
    for (const { price } of Object.values(PIECES)) assert.ok(Object.values(price).every((many) => Number.isInteger(many) && many > 0));
});

test('a whole wall of six pieces and more is a sum; its question has the right answer once, and the same wall is never asked the same way twice in a row', () => {
    assert.equal(sumOf(spanOf([0, 0], [4, 0]).cells), null, `fewer than ${SUM_FROM}`);
    assert.deepEqual(sumOf(spanOf([0, 0], [5, 3]).cells), { wide: 6, high: 4, many: 24, left: 0, top: 0 });
    assert.equal(sumOf(spanOf([2, -7], [2, -1]).cells), null, 'a single row is counted, not asked');
    assert.equal(sumOf([...spanOf([0, 0], [5, 3]).cells.slice(1)]), null, 'a wall with a gap is no sum');
    assert.equal(sumOf(spanOf([0, 0], [SUM_MOST, 3]).cells), null, 'eleven in a row are beyond the times tables');
    assert.equal(sumOf(spanOf([0, 0], [1, SUM_MOST]).cells), null);
    assert.equal(sumOf(spanOf([0, 0], [SUM_MOST - 1, SUM_MOST - 1]).cells).many, SUM_MOST ** 2);
    let seed = 3;
    const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (const [wide, high] of [[6, 4], [2, 3], [3, 2], [10, 8], [5, 5]]) {
        for (const kind of SUM_KINDS) {
            for (const answers of [2, 3, 4, 5]) {
                const { text, answers: shown, right, key } = sumQuestion({ wide, high, many: wide * high }, kind, answers, random);
                assert.equal(shown.length, answers, `${kind} ${wide}x${high}: ${shown}`);
                assert.equal(new Set(shown).size, answers, shown.join(' '));
                assert.equal(shown[right], String({ all: wide * high, rows: high, each: wide }[kind]));
                assert.ok(shown.every((one) => Number(one) > 0));
                assert.ok(text.endsWith('?') && key.includes(kind));
            }
        }
    }
    const places = new Set([...Array(40)].map(() => sumQuestion({ wide: 6, high: 4, many: 24 }, 'all', 4, random).right));
    assert.ok(places.size > 2, 'the right answer does not always lie at the same place');
    let last = null;
    const seen = new Set();
    for (let n = 0; n < 60; n++) { const kind = nextKind(last, random); assert.notEqual(kind, last); seen.add(kind); last = kind; }
    assert.equal(seen.size, SUM_KINDS.length);
});

test('every material of the purse can be spent on a piece, and every piece and material has its look', () => {
    for (const material of ['stone', 'wood', 'crystal', 'fibre']) assert.ok(Object.values(PIECES).some(({ price }) => price[material]), material);
    for (const kind of [...Object.keys(PIECES), 'deep', 'clay', 'back', 'lawn', ...LUMPS.kinds.map(({ look }) => look)]) assert.ok(LOOKS[kind]?.fill, kind);
    assert.deepEqual(HELD, ['hand', 'shovel']);
    assert.ok(HELD_PAGES.every((page) => page.length && page.length <= HELD_PAGES[0].length), 'no page holds more than the places of the row');
    assert.deepEqual(HELD_PAGES.flat().sort(), [...Object.keys(PIECES), ...Object.keys(LAND_THINGS)].sort(), 'every piece and every garden thing lies in the row once');
});

test('the push that makes the land uneven is small, smooth and the same every time', () => {
    const push = swayOf(777), again = swayOf(777);
    for (let x = -40; x < 40; x += 0.5) {
        for (let y = -10; y < 20; y += 0.5) {
            const [dx, dy] = push(x, y), [nx, ny] = push(x + 0.5, y);
            assert.deepEqual(again(x, y), [dx, dy]);
            assert.ok(Math.hypot(dx, dy) < 0.36, 'a point stays near its place');
            assert.ok(Math.hypot(nx - dx, ny - dy) < 0.2, 'neighbours stay neighbours');
        }
    }
    assert.notDeepEqual(swayOf(1)(3, 3), swayOf(2)(3, 3));
});

test('soft corners: 16 pieces from four cells; a full piece is whole, an empty one nothing, more cells never less ground, and turned pieces are alike', () => {
    const has = (x, y) => x >= 0 && y >= 0;
    assert.deepEqual([cornerOf(has, 0, 0), cornerOf(has, 1, 0), cornerOf(has, 0, 1), cornerOf(has, 1, 1), cornerOf(has, -1, -1)], [8, 12, 10, 15, 0]);
    const area = (code) => shapesOf(code).reduce((sum, shape) => sum + areaOf(shape), 0);
    assert.equal(area(0), 0);
    assert.ok(Math.abs(area(15) - 1) < 1e-9);
    for (const group of [[1, 2, 4, 8], [3, 5, 10, 12], [6, 9], [7, 11, 13, 14]]) for (const code of group) assert.ok(Math.abs(area(code) - area(group[0])) < 1e-9, `${code}`);
    assert.ok(area(1) < 0.25 && area(1) > 0.2, 'a lone quarter has its corner rounded off');
    assert.ok(Math.abs(area(3) - 0.5) < 1e-9, 'a straight edge');
    assert.ok(Math.abs(area(6) - 2 * area(1)) < 1e-9, 'two that meet at a corner only stay two');
    assert.ok(area(7) > 0.75 && area(7) < 0.8, 'the hollow between two is filled up round');
    for (let code = 0; code < 16; code++) {
        for (const bit of [1, 2, 4, 8]) if (!(code & bit)) assert.ok(area(code | bit) > area(code), `${code} + ${bit}`);
        for (const shape of shapesOf(code)) for (const [x, y] of shape) assert.ok(x >= -1e-9 && x <= 1 + 1e-9 && y >= -1e-9 && y <= 1 + 1e-9);
        const long = rimsOf(code).reduce((sum, line) => sum + line.slice(1).reduce((part, [x, y], n) => part + Math.hypot(x - line[n][0], y - line[n][1]), 0), 0);
        assert.ok(code === 0 || code === 15 ? long === 0 : long > 0.8 && long < 2.1, `the free edge of ${code} is ${long} long`);
    }
});

test('the dragon that goes along stands only where the ground bears it and it has room, and gets everywhere without falling', async () => {
    const { footing, settled, stands, wayBeside, wayTo } = await import('../src/land/roam.js');
    // a level lawn at row 0, a step up of one cell from column 4 on, a pit three deep and three wide at columns 8 to 10, a wall four high at column 14
    const filled = (x, y) => (x >= 8 && x <= 10 ? y >= 3 : x === 14 ? y >= -4 : x >= 4 ? y >= -1 : y >= 0), solid = (x, y) => (filled(x, y) ? 'ground' : 'air');
    assert.ok(stands(solid, 0, -1, 2), 'on the lawn');
    assert.ok(!stands(solid, 0, -2, 2), 'not in the air');
    assert.ok(!stands(solid, 0, 0, 2), 'not in the ground');
    assert.ok(stands(solid, 3, -1, 2), 'beside a step: its tail may lie on it');
    assert.ok(!stands(solid, 13, -2, 3) && !stands(solid, 13, -2, 2), 'not against a wall that is as high as itself');
    assert.equal(footing(solid, 5, 3, 2), -2, 'the nearest row that has room');
    assert.equal(footing(solid, 9, -1, 2), 2, 'down into the pit: in its middle it has room');
    assert.equal(footing(solid, 8, -1, 2), null, 'not squeezed against the pit\'s side');
    assert.equal(footing(solid, 0, 40, 2), null, 'none deep in the ground');
    const way = wayTo(solid, { x: 0, y: -1 }, 12, 2);
    assert.deepEqual(way.slice(0, 4).map(({ x, y, flies }) => [x, y, flies]), [[1, -1, false], [2, -1, false], [3, -1, false], [4, -2, false]], 'a step of one cell is hopped');
    assert.ok(way.find(({ x }) => x === 9).flies && way.find(({ x }) => x === 11).flies, 'into the pit and out of it it flutters');
    assert.equal(way.at(-1).x, 12);
    for (const [n, { x, y }] of way.entries()) assert.ok(stands(solid, x, y, 2), `place ${n} bears it`);
    assert.deepEqual(wayTo(solid, { x: 3, y: -1 }, 3, 2), [], 'already there');
    const over = wayTo(solid, { x: 12, y: -2 }, 16, 2);
    assert.deepEqual(over.map(({ x, y, flies }) => [x, y, flies]), [[14, -5, true], [16, -2, true]], 'no room beside the wall: it flutters onto it and down again');
    // the child works at the bottom of the pit: it comes beside the work from its side, and looks down where it has no room below
    const beside = wayBeside(solid, { x: 0, y: -1 }, [[8, 2]], 2);
    assert.deepEqual(beside.map(({ x, flies }) => [x, flies]), [[6, true]], 'a long way it flies in one go');
    assert.deepEqual(wayBeside(solid, { x: 2, y: -1 }, [[8, -2]], 2).map(({ x, y, flies }) => [x, y, flies]), [[3, -1, false], [4, -2, false], [5, -2, false], [6, -2, false]], 'a short one it walks, up a step');
    const work = wayBeside(solid, { x: 0, y: -1 }, [[2, -1], [3, -1]], 2);
    assert.equal(work.length, 0, 'it stands beside the work already');
    assert.equal(wayBeside(solid, { x: 12, y: -2 }, [[2, -1]], 2).at(-1).x, 4, 'from the right it stays on the right');
    // the ground under it is dug away, or something is set where it stands
    const dug = (x, y) => (x === 0 && y === 0 ? 'air' : solid(x, y));
    assert.deepEqual(settled(dug, { x: 0, y: -1 }, 2), { x: 0, y: 0, flies: true }, 'it flutters down, it does not hang in the air');
    const walled = (x, y) => (x === 0 && y === -1 ? 'ground' : solid(x, y));
    const aside = settled(walled, { x: 0, y: -1 }, 2);
    assert.ok(stands(walled, aside.x, aside.y, 2) && aside.flies);
    assert.deepEqual(settled(solid, { x: 0, y: -1 }, 2), { x: 0, y: -1 }, 'it stays where it can');
    const lamp = (x, y) => (x === 1 && y === -1 ? 'open' : solid(x, y));
    assert.ok(!stands(lamp, 1, -1, 2) && !stands(lamp, 0, -1, 2) && !stands(lamp, 2, -1, 2) && stands(lamp, 3, -1, 2), 'not in a lamp and not with its tail on one');
    assert.deepEqual(wayTo(lamp, { x: -1, y: -1 }, 3, 2).map(({ x, flies }) => [x, flies]), [[3, true]], 'it flutters over the lamp');
});

test('the ground under a seed is fixed: the same lumps of the same kinds in the same cells, so a land that is stored keeps what lies under it', () => {
    // A change of LUMPS, LAND or ground.js that moves these numbers changes the ground under lands that are already stored: such a change needs
    // a version of the stored land (cells.js validLand), not new numbers here.
    const lumps = lumpsIn(createGround(777), -100, 100), count = (look) => lumps.filter((lump) => lump.look === look).length;
    const mark = lumps.reduce((sum, { look, cells }) => (sum + cells.reduce((all, [x, y]) => all + (x + 101) * 131 + y * 7, look.length)) % 1000003, 0);
    assert.deepEqual({ root: count('root'), fibre: count('fibre'), vein: count('vein'), rock: count('rock'), mark }, FIXED);
    assert.ok(count('vein') >= 2, 'the farm needs two crystals once');
});

test('the dragon stays in sight: where the window leaves it behind it comes to the nearest place in it that has room, and stays where there is none', async () => {
    const { inSight, windowOf } = await import('../src/land/roam.js');
    const cellOf = (x, y) => [Math.floor((x - 195) / 48), Math.floor((y - 390) / 48)]; // a window of 390x780 with the land's nought in its middle
    assert.deepEqual(windowOf(cellOf, { left: 0, right: 390, top: 99, bottom: 660 }, 2), { left: -3, right: 2, top: -6, bottom: 4 }, 'in by half its width, under the signs, over the row of things');
    assert.deepEqual(windowOf(cellOf, { left: 0, right: 390, top: 99, bottom: 660 }, 1), { left: -4, right: 3, top: -6, bottom: 4 });
    const level = (x, y) => (y >= 0 ? 'ground' : 'air'), at = { x: 0, y: -1 };
    assert.equal(inSight(level, at, { left: -5, right: 5, top: -6, bottom: 4 }, 2), at, 'in sight it stays');
    assert.deepEqual(inSight(level, at, { left: 6, right: 14, top: -6, bottom: 4 }, 2), { x: 6, y: -1, flies: true }, 'the nearest column of the window');
    assert.deepEqual(inSight(level, at, { left: -20, right: -9, top: -6, bottom: 4 }, 2), { x: -9, y: -1, flies: true });
    assert.equal(inSight(level, at, { left: -5, right: 5, top: 2, bottom: 12 }, 2), null, 'under the lawn there is no room');
    const pit = (x, y) => (x >= 7 && x <= 9 && y < 6 ? 'air' : level(x, y));
    assert.deepEqual(inSight(pit, at, { left: -5, right: 12, top: 2, bottom: 12 }, 2), { x: 8, y: 5, flies: true }, 'into the pit that is in sight');
    assert.equal(inSight(level, at, { left: -5, right: 5, top: -2, bottom: 4 }, 3), at, 'a low window need not hold all of a grown one');
    assert.equal(inSight(level, at, { left: -5, right: 5, top: -1, bottom: 4 }, 3), null, 'a window too low for it');
    assert.equal(inSight(level, at, { left: -5, right: 5, top: -2, bottom: 4, all: true }, 3), null, 'a window that wants its head inside as well has no place for the grown one');
    assert.equal(inSight(level, at, { left: -5, right: 5, top: -3, bottom: 4, all: true }, 3), at);
});

test('the land opens with the lawn in the middle; in a low window lower and aside, so that the dragon stands clear of the signs', async () => {
    const { openingView } = await import('../src/land/opening.js');
    const signs = { right: 242, bottom: 95 }, grown = { x: -3, tall: 3, wide: 3.3 }, young = { x: -3, tall: 2, wide: 2.2 };
    assert.deepEqual(openingView({ wide: 390, high: 780, signs, things: 660, dragon: grown }), { x: -0, y: 0 }, 'an upright phone: the middle');
    assert.deepEqual(openingView({ wide: 1366, high: 700, signs: { right: 279, bottom: 105 }, things: 632, dragon: grown }), { x: -0, y: 0 });
    for (const [wide, high, things] of [[568, 320, 252], [780, 360, 292]]) {
        for (const dragon of [grown, young]) {
            const view = openingView({ wide, high, signs, things, dragon }), level = high / 2 - view.y * 48, middle = wide / 2 - view.x * 48 + (dragon.x + 0.5) * 48;
            const head = level - dragon.tall * 48, left = middle - dragon.wide * 24, right = middle + dragon.wide * 24;
            assert.ok(level === high / 2 || (level > high / 2 && things - level >= 96), `${wide}x${high}: lower than the middle only while two cells of earth stay in sight, the lawn at ${level}`);
            assert.ok(head >= signs.bottom || left >= signs.right, `${wide}x${high}: clear of the signs (head ${head}, left ${left})`);
            assert.ok(right <= wide && left >= 0, `${wide}x${high}: in the window`);
        }
    }
    const narrow = openingView({ wide: 246, high: 437, signs: { right: 238, bottom: 93 }, things: 317, dragon: grown });
    assert.equal(narrow.x, -0, 'no room beside the signs: it is not pushed out of the window');
});

test('rain and snow end at the open sky: the first ground or wall of every column, down to the floor of an open pit', async () => {
    const { skyline, skyPath } = await import('../src/land/skyline.js');
    const solid = (x, y) => (x === 2 ? y >= 3 : x === 4 ? y >= -2 : y >= 0); // a pit at column 2, a wall at column 4
    assert.deepEqual(skyline(solid, { left: 0, right: 5, top: -4, bottom: 5 }), [0, 0, 3, 0, -2, 0]);
    assert.deepEqual(skyline(() => false, { left: 0, right: 1, top: -4, bottom: 5 }), [6, 6], 'open all the way down');
    assert.equal(skyPath([0, 2], 10, (x, y) => [x * 10, y * 10 + 100], 300), 'polygon(0 0, 300px 0, 120px 120px, 110px 120px, 110px 100px, 100px 100px)');
});

test('stepping back and coming near: the place the land flies to comes straight to the middle of the window, and the land has its size at both ends', async () => {
    const { glideAt } = await import('../src/land/glide.js');
    const far = { x: 4, y: 2, near: 0.5 }, near = { x: 10, y: -1, near: 1 };
    assert.deepEqual(glideAt(far, near, 0), far);
    assert.deepEqual(glideAt(far, near, 1), near);
    assert.deepEqual(glideAt(far, near, 2), near, 'never beyond');
    let last = Infinity;
    for (let share = 0; share <= 1.001; share += 0.1) {
        const now = glideAt(far, near, share), off = [(near.x - now.x) * now.near, (near.y - now.y) * now.near], length = Math.hypot(...off);
        assert.ok(length <= last + 1e-9, 'the place comes nearer to the middle all the way');
        assert.ok(Math.abs(off[0] * -1.5 - off[1] * 3) < 1e-9, 'on a straight line'); // (6, -3) * 0.5 at first
        last = length;
    }
    const back = glideAt({ x: 4, y: 2, near: 1 }, { x: 4, y: 2, near: 0.5 }, 0.5);
    assert.deepEqual([back.x, back.y], [4, 2], 'stepping back, the middle stays');
    assert.ok(back.near > 0.5 && back.near < 1);
});

test('a drag at the rim of the free window pulls the land along: nothing in the middle, harder the nearer to the rim, never more than wholly', async () => {
    const { edgePull } = await import('../src/land/edge.js');
    const room = { left: 0, top: 0, right: 390, bottom: 660 }; // the row of things lies under it
    assert.deepEqual(edgePull([195, 390], room, 44), [0, 0]);
    assert.deepEqual(edgePull([44, 616], room, 44), [0, 0], 'the pull begins inside of the edge');
    assert.deepEqual(edgePull([22, 390], room, 44), [-0.5, 0]);
    assert.deepEqual(edgePull([368, 638], room, 44), [0.5, 0.5]);
    assert.deepEqual(edgePull([-30, 700], room, 44), [-1, 1], 'a finger beyond the free window pulls wholly');
});

test('seen from far there is always land in the window: the lawn stays in its upper four fifths, the rock in its lowest third', async () => {
    const { farReach } = await import('../src/land/glide.js');
    const { LAND } = await import('../src/data/land.js');
    for (const [high, things] of [[780, 660], [700, 620], [320, 250], [437, 300]]) {
        const cell = 24, { least, most } = farReach({ high, things, cell }), lawnAt = (y) => high / 2 - y * cell, rockAt = (y) => high / 2 + (LAND.down - y) * cell;
        assert.ok(Math.abs(lawnAt(least) - things * 0.8) < 1e-9, 'moved up wholly, the lawn lies four fifths down');
        assert.ok(Math.abs((things - rockAt(most)) / things - 0.33) < 1e-9, 'moved down wholly, the rock fills a third');
        assert.ok(least < 0 && most > LAND.down - 8 && most < LAND.down + 8);
    }
});

test('every piece that is built solid is a block of the net: it has its joint, its gap and its tones; a drawn one has several', () => {
    for (const kind of Object.keys(PIECES).filter((one) => one !== 'earth' && !PIECES[one].open)) {
        assert.match(LOOKS[kind].joint ?? '', /^#[0-9a-f]{6}$/, kind);
        assert.ok(BLOCKS[kind]?.gap > 0 && BLOCKS[kind].gap < 0.08 && BLOCKS[kind].tints.length >= 2 && BLOCKS[kind].tints.every((tint) => /^rgb\(\d+ \d+ \d+ \/ 0\.[012]\d?\)$/.test(tint)), kind);
        if (!LOOKS[kind].tile) assert.ok(BLOCKS[kind].tints.length >= 3 && BLOCKS[kind].edge > 0 && BLOCKS[kind].hatch > 0, `${kind} is drawn: it needs a body of its own`);
    }
    assert.deepEqual(Object.keys(BLOCKS).filter((kind) => !PIECES[kind] || PIECES[kind].open), []);
});

test('a pushed point is found again: back from where it is drawn to its place in the grid, to a hundredth of a cell', () => {
    for (const seed of SEEDS) {
        const push = swayOf(seed);
        for (let n = 0; n < 400; n++) {
            const x = (chance(seed, 201, n) - 0.5) * 80, y = (chance(seed, 203, n) - 0.5) * 60, [dx, dy] = push(x, y), back = unswayed(push, x + dx, y + dy);
            assert.ok(Math.hypot(back[0] - x, back[1] - y) < 0.01, `${seed}: ${x}, ${y} came back as ${back}`);
            assert.ok(Math.abs(dy) < 0.3 && Math.abs(dx) < 0.36, `${seed}: pushed by ${dx}, ${dy}`);
        }
        // a row stays a row and a column a column: two corners beside one another never change places, nor come nearer than half a cell
        for (let i = -40; i < 40; i++) for (let j = -20; j < 20; j++) {
            const at = (u, v) => { const [dx, dy] = push(u, v); return [u + dx, v + dy]; }, here = at(i, j), right = at(i + 1, j), below = at(i, j + 1);
            assert.ok(right[0] - here[0] > 0.5 && below[1] - here[1] > 0.5, `${seed}: the cell at ${i}, ${j} is pinched`);
        }
    }
});

test('the places whose colours lie on the dragon in the land are known ones', () => {
    for (const name of Object.values(SEEN_IN)) assert.ok(SURROUNDINGS[name], name);
});
