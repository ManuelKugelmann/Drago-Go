import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CATEGORIES } from '../src/data/dragons.js';
import { FINALE, ISLANDS } from '../src/data/islands.js';
import { STORY } from '../src/data/story.js';
import { pathNextTo } from '../src/adventure/path.js';
import { SAVE_VERSION, WELL_LEVELS, approach, complete, crystalsBrought, newState, readIsland, restore, savedFinished, wellLevel } from '../src/adventure/rules.js';
import { finaleChoice, mapPieces, mapPlaces, withKeepsake } from '../src/adventure/story.js';

const IDS = ISLANDS.map((level) => level.id);
const MAP = mapPlaces(ISLANDS);
const summit = readIsland(FINALE);
const save = (finished, states = {}) => ({ version: SAVE_VERSION, count: Object.keys(finished).length, states, secrets: {}, finished });

// Plays like a child who tries everything in reach, from `state` for `turns` tasks and other visits at most. order: the kinds of thing in the order of the stops
function play(island, dragon, state = newState(island), turns = 400) {
    let tasks = 0, steps = 0;
    const order = [];
    for (let turn = 0; turn < turns && !state.finished; turn++) {
        const open = island.things
            .map((each) => ({ each, way: pathNextTo(island, state, each), plan: approach(island, state, each, dragon) }))
            .filter(({ way, plan }) => way && plan.can)
            .sort((a, b) => a.way.length - b.way.length)[0];
        if (!open) break;
        const there = open.way.at(-1);
        steps += open.way.length;
        if (there) state = { ...state, x: there.x, y: there.y };
        if (open.plan.ask) tasks += 1;
        if (!state.steps[open.each.id]) order.push(open.each.kind); // the tasks of a run are one stop
        state = complete(island, state, open.each, dragon).state;
    }
    return { state, tasks, steps, order };
}

test('every place and the finale have two short story lines a first-grader can read', () => {
    assert.deepEqual(Object.keys(STORY.places).sort(), [...IDS, FINALE.id].sort());
    for (const [id, lines] of Object.entries(STORY.places)) {
        for (const line of [lines.start, lines.end]) {
            assert.ok(line.length <= 100, `${id}: ${line.length} letters`);
            assert.ok(line.match(/[.!?]/g).length <= 2, `${id}: two sentences at most`);
        }
    }
});

test('a place finished by any dragon gives its piece of the map, with its ember light; all six open the finale', () => {
    assert.deepEqual(mapPieces(undefined, MAP), {});
    const book = { a: save({ [MAP[0]]: true, [MAP[1]]: true }), b: save({ [MAP[1]]: true, [MAP[2]]: true }), c: { version: 1, count: 1 } };
    assert.deepEqual(Object.keys(mapPieces(book, MAP)).sort(), MAP.slice(0, 3).sort());
    let choice = finaleChoice(book, 'a', MAP, FINALE);
    assert.deepEqual([choice.pieces, choice.total, choice.open, choice.finished, choice.begun], [3, 6, false, false, false]);
    const full = { ...book, d: save(Object.fromEntries(MAP.slice(3).map((id) => [id, true])), { [FINALE.id]: newState(summit) }) };
    choice = finaleChoice(full, 'd', MAP, FINALE);
    assert.deepEqual([choice.pieces, choice.open, choice.finished, choice.begun], [6, true, false, true]);
    assert.equal(finaleChoice(full, 'a', MAP, FINALE).begun, false);
    // an old save that only counted, however high, is never a finished finale
    assert.equal(finaleChoice({ old: { version: SAVE_VERSION, count: 9, states: {} } }, 'old', MAP, FINALE).finished, false);
    assert.equal(finaleChoice({ ...full, e: save({ [FINALE.id]: true }) }, 'a', MAP, FINALE).finished, true);
    // an outing is no piece: it neither closes an open way to the finale nor stands in for a missing piece
    const outings = IDS.filter((id) => !MAP.includes(id)), done = (ids) => ({ a: save(Object.fromEntries(ids.map((id) => [id, true]))) });
    assert.ok(MAP.length === 6 && outings.length > 0);
    assert.equal(finaleChoice(done(MAP), 'a', MAP, FINALE).open, true);
    choice = finaleChoice(done([...MAP.slice(1), ...outings]), 'a', MAP, FINALE);
    assert.deepEqual([choice.pieces, choice.open], [5, false]);
});

test('the finished finale stays noted when another level is saved, and is no place of the row', () => {
    const saved = save({ [IDS[0]]: true, [FINALE.id]: true });
    assert.deepEqual(savedFinished(saved, IDS), { [IDS[0]]: true });
    assert.deepEqual(savedFinished(saved, IDS, [FINALE.id]), { [IDS[0]]: true, [FINALE.id]: true });
    assert.ok(!IDS.includes(FINALE.id));
});

test('the keepsake is given once', () => {
    const first = withKeepsake(undefined, STORY.keepsake);
    assert.deepEqual(first, { keepsakes: { [STORY.keepsake]: true }, fresh: true });
    const again = withKeepsake(first.keepsakes, STORY.keepsake);
    assert.equal(again.fresh, false);
    assert.equal(again.keepsakes, first.keepsakes);
});

test('the finale has one spot for every kind of dragon and is finished by each of them, and by none, in 25 to 32 minutes', () => {
    assert.match(FINALE.rows.join(''), /^[~,.TR=@SCbDBGFP]+$/);
    assert.ok(FINALE.rows.every((row) => row.length === FINALE.rows[0].length));
    assert.deepEqual(summit.things.filter((each) => each.kind === 'power').map((each) => each.needs).sort(), Object.keys(CATEGORIES).sort());
    assert.equal(summit.things.filter((each) => each.kind === 'chest').length, FINALE.chests.length);
    for (const category of [undefined, ...Object.keys(CATEGORIES)]) {
        const dragon = category && { name: 'Testdrache', category };
        const { state, tasks, steps, order } = play(summit, dragon);
        assert.ok(state.finished, `with ${category}: got as far as ${order.join(', ')}`);
        assert.equal(state.placed, summit.gems);
        const minutes = (tasks * 25 + order.length * 4 + steps * 2 * 0.17) / 60;
        assert.ok(minutes >= 25 && minutes <= 32, `with ${category}: ${tasks} tasks, ${steps} steps, about ${minutes.toFixed(1)} minutes`);
    }
});

test('the well of embers on the summit fills with the solved tasks and reaches its rim when all ember crystals are found', () => {
    assert.equal(summit.well, true);
    const well = summit.things.find((each) => each.kind === 'shrine'), shrine = readIsland(ISLANDS[0]);
    assert.match(approach(summit, { ...newState(summit), x: well.x, y: well.y + 1 }, well).text, /^Im Glutbrunnen fehlen noch 6 Glutkristalle\.$/);
    assert.match(approach(shrine, newState(shrine), shrine.things.find((each) => each.kind === 'shrine')).text, /Schrein/);
    assert.equal(ISLANDS.some((level) => readIsland(level).well), false);
    assert.equal(wellLevel(summit, newState(summit)), 0);
    const found = (state) => state.gems + state.placed >= summit.gems;
    for (const category of [undefined, ...Object.keys(CATEGORIES)]) {
        const dragon = category && { name: 'Testdrache', category }, seen = new Set();
        let state = newState(summit), before = 0;
        for (let turns = 1; !state.finished && turns < 400; turns++) { // one visit at a time
            state = play(summit, dragon, state, 1).state;
            const level = wellLevel(summit, state);
            assert.ok(level >= before, `with ${category}: the well never sinks (${before} -> ${level})`);
            assert.equal(level === WELL_LEVELS, found(state), `with ${category}: at the rim exactly when all crystals are found`);
            seen.add(before = level);
        }
        assert.ok(state.finished);
        assert.deepEqual([...seen].sort(), Array.from({ length: WELL_LEVELS + 1 }, (_, level) => level), `with ${category}: every step of the well is seen on the way`);
        assert.equal(wellLevel(summit, restore(summit, JSON.parse(JSON.stringify(state)))), 0); // played again, it begins empty
    }
    // a thing that is done counts with all its tasks, whatever is stored of its steps; more than a run is never counted
    const chest = summit.things.find((each) => each.kind === 'chest'), all = Object.fromEntries(summit.things.map((each) => [each.id, 99]));
    assert.equal(wellLevel(summit, { ...newState(summit), steps: all }), WELL_LEVELS - 1);
    assert.equal(wellLevel(summit, { ...newState(summit), done: { [chest.id]: true } }), wellLevel(summit, { ...newState(summit), steps: { [chest.id]: summit.run } }));
});

test('the finale can be left mid-way and finished from the save', () => {
    const half = play(summit, undefined, newState(summit), 25).state;
    assert.equal(half.finished, false);
    const back = restore(summit, JSON.parse(JSON.stringify(half)));
    assert.deepEqual(back, half);
    assert.ok(play(summit, undefined, back).state.finished);
});

test('the story knows no stars: the void, the great fire, ember lights and the spark Funkel', () => {
    const lines = Object.values(STORY.places).flatMap(({ start, end }) => [start, end]);
    for (const line of lines) assert.doesNotMatch(line, /Stern|Himmel|Edelstein|Glitzer/, line);
    assert.match(STORY.places[ISLANDS[0].id].start, /Leere.*Funke/);
    assert.ok(lines.filter((line) => /Glutlicht/.test(line)).length >= 8 && /feuer.*Laterne/.test(STORY.places[FINALE.id].end));
});

test('a finished place gives ember crystals for the purse: as many as its shrine holds, five at most, and one when it is played again', () => {
    for (const island of [...ISLANDS, FINALE].map(readIsland)) {
        const first = crystalsBrought(island, false);
        assert.ok(first >= 1 && first <= 5 && first === Math.min(5, island.gems), `${island.id}: ${first}`);
        assert.equal(crystalsBrought(island, true), 1);
    }
    assert.equal(crystalsBrought({ gems: 0 }, false), 1);
});

test('the story rules stay pure', () => {
    const source = readFileSync(new URL('../src/adventure/story.js', import.meta.url), 'utf8');
    assert.ok(!/Math\.random|Date\.now|document\.|window\./.test(source));
});
