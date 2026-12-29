import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ABILITIES } from '../src/data/abilities.js';
import { CATEGORIES } from '../src/data/dragons.js';
import { FINALE, ISLANDS } from '../src/data/islands.js';
import { PLACES } from '../src/data/meetings.js';
import { VAULT } from '../src/data/vault.js';
import { taskPlace } from '../src/adventure/light.js';
import { placeOf } from '../src/encounter/place.js';
import { SAVE_VERSION, tasksOf, tasksLeft, readIsland, newState, thingAt, passable, approach, complete, restore, savedStates, savedSecrets, savedFinished, levelChoices, withSecretTaken } from '../src/adventure/rules.js';
import { pathTo, pathNextTo } from '../src/adventure/path.js';
import { heldDragon } from '../src/adventure/held.js';
import { SPECIES } from '../src/data/dragons.js';

const islands = ISLANDS.map(readIsland);

test('every place names the painted place its tasks are asked in, and a cave has no hour', () => {
    for (const data of [...ISLANDS, FINALE]) {
        const island = readIsland(data), { id, vaulted } = placeOf(island.meets);
        assert.ok(PLACES[id], `${data.id}: ${data.meets}`);
        if (vaulted) assert.ok(VAULT[id], `${data.id}: no vault over ${id}`);
        for (const time of ['day', 'dusk', 'night']) assert.deepEqual(taskPlace(island, time), { scene: data.meets, time: island.theme === 'cave' ? 'day' : time });
    }
    assert.deepEqual(['forest', 'oasis', 'sea', 'snow', 'summit'].map((id) => [...ISLANDS, FINALE].find((data) => data.id === id).meets), ['forest', 'desert', 'water', 'ice', 'mountain']);
});
const first = islands[0];
// A bridge next to the secret leads nowhere else.
const sideBridge = (island, each) => each.kind === 'bridge' && island.things.some((other) => other.kind === 'secret' && Math.abs(other.x - each.x) + Math.abs(other.y - each.y) === 1);
const thing = (island, kind, nth = 0) => island.things.filter((each) => each.kind === kind)[nth];

test('every island is well formed', () => {
    assert.equal(new Set(ISLANDS.map((data) => data.id)).size, ISLANDS.length);
    for (const [index, island] of islands.entries()) {
        const data = ISLANDS[index];
        assert.ok(data.rows.every((row) => row.length === island.width), `${island.id}: rows of one width`);
        assert.ok(data.rows.every((row) => /^[~,.TR=@SCbDBGFEXP]+$/.test(row)), `${island.id}: known signs only`);
        assert.ok(island.start && passable(island, newState(island), island.start.x, island.start.y));
        assert.equal(island.things.filter((each) => each.kind === 'shrine').length, 1);
        assert.equal(island.things.filter((each) => each.kind === 'chest').length, data.chests.length);
        assert.ok(island.things.filter((each) => each.kind === 'bush').length >= island.wish);
        // the sea surrounds it, so nothing walks off the map
        for (let x = 0; x < island.width; x++) assert.ok(island.tiles[0][x] === 'sea' && island.tiles[island.height - 1][x] === 'sea');
        for (let y = 0; y < island.height; y++) assert.ok(island.tiles[y][0] === 'sea' && island.tiles[y][island.width - 1] === 'sea');
    }
});

test('a task on the way is something the dragon looks forward to, never an order or a price', () => {
    for (const island of islands) {
        const state = newState(island);
        for (const each of island.things) {
            for (const dragon of [undefined, { name: 'Seerosenschweif', category: 'water' }]) {
                const plan = approach(island, state, each, dragon);
                if (!plan.ask) continue;
                assert.doesNotMatch(plan.text, /Löse|musst|brauchst|erst wenn/, `${island.id}, ${each.kind}: ${plan.text}`);
                assert.ok(plan.text.length <= 90, `${island.id}, ${each.kind}: three rows on a narrow phone – ${plan.text.length} letters`);
                if (each.kind === 'chest' || each.kind === 'secret') assert.ok(plan.text.includes(dragon?.name ?? 'Dein Drache'), plan.text);
            }
        }
    }
});

/** Every task of a thing's run is solved. -> { state, text } of the last one */
function solve(island, state, each, dragon) {
    let result = { state, text: '' };
    for (let n = tasksLeft(island, state, each); n > 0; n--) result = complete(island, result.state, each, dragon);
    return result;
}
/** Minutes a place takes a child: a task with reading and typing 25 s, each stop 4 s of reading, and twice the shortest way at a walk, because a child wanders. */
const minutesOf = ({ tasks, steps, order }) => (tasks * 25 + order.length * 4 + steps * 2 * 0.17) / 60;
const LENGTH = { least: 10, most: 20 }; // minutes: three quarters of them and more are tasks

// Plays an island like a child who tries everything in reach. -> { state, tasks, steps, order: the kinds of thing in the order of the stops }
// `curious`: also goes for the secret and the bridge that only leads to it. `dragon`: who plays ({ name, category }). `from`: a state to go on from.
function play(island, curious = false, dragon = undefined, from = null) {
    let state = from ?? (curious ? newState(island) : withSecretTaken(island, newState(island)));
    let tasks = 0, steps = 0;
    const order = [];
    for (let turn = 0; turn < 200 && !state.finished; turn++) {
        const open = island.things
            .map((each) => ({ each, way: pathNextTo(island, state, each), plan: approach(island, state, each, dragon) }))
            .filter(({ each, way, plan }) => way && plan.can && (curious || !sideBridge(island, each)))
            .sort((a, b) => a.way.length - b.way.length)[0];
        if (!open) break;
        const there = open.way.at(-1);
        steps += open.way.length;
        if (there) state = { ...state, x: there.x, y: there.y };
        if (open.plan.ask) { // its whole run, in one stop
            tasks += tasksLeft(island, state, open.each);
            state = solve(island, state, open.each, dragon).state;
        } else state = complete(island, state, open.each, dragon).state;
        order.push(open.each.kind);
    }
    return { state, tasks, steps, order };
}

test('every island can be finished, with a sensible number of tasks and steps', () => {
    for (const island of islands) {
        const { state, tasks, steps, order } = play(island);
        assert.ok(state.finished, `${island.id} finishes (got as far as ${order.join(', ')})`);
        assert.equal(state.placed, island.gems);
        const minutes = minutesOf({ tasks, steps, order });
        assert.ok(minutes >= LENGTH.least && minutes <= LENGTH.most, `${island.id}: ${tasks} tasks, ${steps} steps, about ${minutes.toFixed(1)} minutes`);
        assert.ok(tasks * 25 >= 0.75 * minutes * 60, `${island.id}: ${Math.round((100 * tasks * 25) / (minutes * 60))} % of the time are tasks`);
        assert.ok(state.keys >= 0 && state.berries >= 0 && state.gems === 0);
    }
});

test('nothing behind a gate, the river or the void is reachable before it is opened', () => {
    const state = newState(first);
    for (const kind of ['gate', 'bridge', 'void']) {
        const blocker = thing(first, kind);
        assert.equal(passable(first, state, blocker.x, blocker.y), false);
        assert.equal(passable(first, { ...state, done: { [blocker.id]: true } }, blocker.x, blocker.y), true);
    }
    const reachable = first.things.filter((each) => pathNextTo(first, state, each)).map((each) => each.id);
    const chests = first.things.filter((each) => each.kind === 'chest');
    assert.deepEqual(chests.filter((chest) => reachable.includes(chest.id)).map((chest) => chest.holds), ['key']);
    assert.ok(!reachable.includes(thing(first, 'captive').id));
});

test('walking: the shortest way, around things, and no way into the sea', () => {
    const state = newState(first);
    assert.deepEqual(pathTo(first, state, state.x, state.y), []);
    const way = pathTo(first, state, state.x + 3, state.y - 1);
    assert.equal(way.length, 4);
    for (const [index, step] of way.entries()) {
        const before = index ? way[index - 1] : state;
        assert.equal(Math.abs(step.x - before.x) + Math.abs(step.y - before.y), 1);
        assert.ok(passable(first, state, step.x, step.y));
    }
    assert.equal(pathTo(first, state, 0, 0), null);
    const shrine = thing(first, 'shrine');
    assert.equal(pathTo(first, state, shrine.x, shrine.y), null);
    const next = pathNextTo(first, state, shrine).at(-1);
    assert.equal(Math.abs(next.x - shrine.x) + Math.abs(next.y - shrine.y), 1);
    assert.equal(thingAt(first, shrine.x, shrine.y), shrine);
});

test('chest, gate and bush: a run of tasks opens the chest, the key and a run open the gate, a task at a bush gives one berry', () => {
    let state = newState(first);
    const gate = thing(first, 'gate'), bush = thing(first, 'bush');
    const keyChest = first.things.find((each) => each.holds === 'key');
    assert.deepEqual({ ...approach(first, state, gate), text: '' }, { can: false, ask: false, text: '' });
    assert.equal(approach(first, state, keyChest).ask, true);
    for (let left = tasksOf(first, 'chest'); left > 0; left--) {
        assert.deepEqual([state.keys, tasksLeft(first, state, keyChest), approach(first, state, keyChest).ask], [0, left, true]); // nothing is taken out before the last task
        state = complete(first, state, keyChest).state;
    }
    assert.equal(state.keys, 1);
    assert.equal(approach(first, state, keyChest).can, false);
    assert.deepEqual({ ...approach(first, state, gate), text: '' }, { can: true, ask: true, text: '' });
    state = solve(first, state, gate).state;
    assert.equal(state.keys, 0);
    assert.ok(state.done[gate.id]);
    assert.deepEqual([approach(first, state, bush).ask, tasksOf(first, 'bush'), tasksOf(first, 'shrine')], [true, 1, 0]);
    state = complete(first, state, bush).state;
    assert.equal(state.berries, 1);
    assert.equal(approach(first, state, bush).can, false);
});

test('bridge and void take a run of three tasks each, which goes on where it was put away; to free the held dragon the berries come first', () => {
    let state = newState(first);
    for (const kind of ['bridge', 'void']) {
        const each = thing(first, kind), told = [approach(first, state, each).text];
        assert.equal(tasksOf(first, kind), 3);
        for (let left = 2; left > 0; left--) {
            const result = complete(first, state, each);
            state = result.state;
            assert.ok(!state.done[each.id] && approach(first, state, each).ask);
            assert.equal(tasksLeft(first, state, each), left);
            assert.equal(approach(first, state, each).text, result.text, 'who comes back reads how far the run is');
            assert.match(result.text, left === 1 ? /Noch eine Aufgabe!$/ : /Noch 2 Aufgaben!$/);
            told.push(result.text);
        }
        assert.equal(new Set(told).size, 3, kind);
        state = complete(first, state, each).state;
        assert.ok(state.done[each.id] && !approach(first, state, each).can);
        assert.equal(tasksLeft(first, state, each), 0);
    }
    // a place says how long its runs are: the finale has twice the things and runs of two
    const summit = readIsland(FINALE), gate = thing(summit, 'void');
    assert.deepEqual([tasksOf(summit, 'void'), tasksOf(summit, 'bush'), tasksLeft(summit, complete(summit, newState(summit), gate).state, gate)], [2, 1, 1]);
    const held = thing(first, 'captive');
    assert.equal(approach(first, state, held).can, false);
    assert.match(approach(first, state, held).text, /3 Beeren/);
    state = { ...state, berries: first.wish };
    assert.equal(approach(first, state, held).ask, true);
    const freed = solve(first, state, held);
    assert.deepEqual([freed.state.berries, freed.state.gems], [0, 1]);
    assert.match(freed.text, /frei.*Glutkristall/);
});

test('the shrine takes the gems the dragon carries and finishes the island at the last one', () => {
    const shrine = thing(first, 'shrine');
    let state = newState(first);
    assert.equal(approach(first, state, shrine).can, false);
    state = complete(first, { ...state, gems: first.gems - 1 }, shrine).state;
    assert.deepEqual([state.gems, state.placed, state.finished], [0, first.gems - 1, false]);
    state = complete(first, { ...state, gems: 1 }, shrine).state;
    assert.equal(state.finished, true);
    assert.equal(approach(first, state, shrine).can, false);
});

test('rules never change the state they are given', () => {
    const state = newState(first);
    const frozen = JSON.stringify(state);
    for (const each of first.things) { approach(first, state, each); complete(first, state, each); }
    assert.equal(JSON.stringify(state), frozen);
});

test('a stored adventure continues where it was; a broken or finished one starts the island again', () => {
    const bush = thing(first, 'bush', 1);
    const played = { ...complete(first, newState(first), bush).state, x: 5, y: 8 };
    const stored = JSON.parse(JSON.stringify(played));
    assert.deepEqual(restore(first, stored), played);
    const fresh = newState(first);
    for (const broken of [null, undefined, 'x', {}, { ...stored, island: 'other' }, { ...stored, keys: -1 }, { ...stored, berries: 'viele' }, { ...stored, done: null },
        { ...stored, done: { 'chest-99-99': true } }, { ...stored, finished: true }]) {
        assert.deepEqual(restore(first, broken), fresh);
    }
    // a position inside a tree or off the map falls back to the start, the rest is kept
    const moved = restore(first, { ...stored, x: 0, y: 0 });
    assert.deepEqual([moved.x, moved.y, moved.berries], [fresh.x, fresh.y, 1]);
});

// Until the end of 2026 a stone guardian slept where the void lies now, and a hungry creature waited where a dragon is held.
const before = (id) => id.replace(/^void-/, 'guardian-').replace(/^captive-/, 'creature-');
test('a save from before the void goes on where it was: every level and the finale open with it and can be finished', () => {
    for (const island of [...islands, readIsland(FINALE)]) {
        const changed = island.things.filter(({ kind }) => kind === 'void' || kind === 'captive');
        assert.ok(changed.some(({ kind }) => kind === 'void') && changed.some(({ kind }) => kind === 'captive'), island.id);
        const fresh = withSecretTaken(island, newState(island));
        // put away in the middle of every run, with the berries for the creature already picked
        const begun = JSON.parse(JSON.stringify({ ...fresh, berries: island.wish, steps: Object.fromEntries(changed.map(({ id }) => [before(id), 1])) }));
        const half = restore(island, begun);
        assert.equal(half.berries, island.wish, island.id);
        for (const each of changed) assert.equal(tasksLeft(island, half, each), island.run - 1, `${island.id}: ${each.id}`);
        assert.ok(play(island, false, undefined, half).state.finished, `${island.id}: finishes from a run that was begun`);
        // every guardian awake, every creature fed and its gem carried
        const given = changed.filter(({ kind }) => kind === 'captive').length;
        const done = Object.fromEntries(changed.map(({ id }) => [before(id), true])), steps = Object.fromEntries(changed.map(({ id }) => [before(id), island.run]));
        const woken = restore(island, JSON.parse(JSON.stringify({ ...fresh, gems: given, done: { ...fresh.done, ...done }, steps })));
        for (const each of changed) assert.ok(woken.done[each.id] && !approach(island, woken, each).can, `${island.id}: ${each.id} stays done`);
        assert.equal(woken.gems, given);
        const end = play(island, false, undefined, woken).state;
        assert.ok(end.finished && end.placed >= island.gems, `${island.id}: finishes with what was done before`);
    }
});

test('the void holds one dragon in every place: of the place\'s kind, for everybody the same, and not of the child\'s own species', () => {
    for (const island of [...islands, readIsland(FINALE)]) {
        const held = heldDragon(island);
        assert.ok(CATEGORIES[island.held], `${island.id}: ${island.held}`);
        assert.equal(held.category, island.held, island.id);
        assert.ok(SPECIES.some(({ id, category }) => id === held.species && category === island.held), island.id);
        assert.deepEqual(heldDragon(island), held);
        const others = SPECIES.filter(({ category }) => category === island.held).length > 1;
        if (others) assert.notEqual(heldDragon(island, held.species).species, held.species, island.id);
    }
    assert.equal(heldDragon({ id: 'x' }), null);
});

test('nothing in the words of a level is a star, a gem, a guardian or a hungry creature any more', () => {
    for (const island of [...islands, readIsland(FINALE)]) {
        let state = newState(island);
        const said = [];
        for (let round = 0; round < 3; round++) {
            for (const each of island.things) {
                for (const dragon of [undefined, { name: 'Seerosenschweif', category: 'water' }]) said.push(approach(island, state, each, dragon).text);
                const next = complete(island, { ...state, keys: 1, gems: 1, berries: island.wish }, each, { name: 'Seerosenschweif', category: each.needs });
                said.push(next.text);
                if (round === 1) state = { ...next.state, x: state.x, y: state.y };
            }
        }
        for (const text of said) assert.doesNotMatch(text, /Stern|Edelstein|Glitzer|Steinwächter|Hunger|hungrig|satt|undefined|NaN/, `${island.id}: ${text}`);
        assert.ok(said.some((text) => /Leere/.test(text)) && said.some((text) => /Glutkristall/.test(text)), island.id);
    }
});

test('in every level the gate, the water and the void really close something off', () => {
    for (const island of islands) {
        const state = newState(island);
        const reachable = new Set(island.things.filter((each) => pathNextTo(island, state, each)).map((each) => each.id));
        const chests = island.things.filter((each) => each.kind === 'chest');
        assert.deepEqual(chests.filter((chest) => reachable.has(chest.id)).map((chest) => chest.holds), ['key'], island.id);
        assert.ok(!reachable.has(island.things.find((each) => each.kind === 'captive').id), island.id);
        assert.ok(island.things.filter((each) => each.kind === 'bush' && reachable.has(each.id)).length >= 1, island.id);
    }
});

test('a cave is left through its exit, which opens when the shrine is full', () => {
    const cave = islands.find((island) => island.id === 'sea');
    const exit = cave.things.find((each) => each.kind === 'exit'), shrine = cave.things.find((each) => each.kind === 'shrine');
    let state = newState(cave);
    assert.equal(approach(cave, state, exit).can, false);
    const filled = complete(cave, { ...state, gems: cave.gems }, shrine);
    assert.deepEqual([filled.state.placed, filled.state.finished], [cave.gems, false]);
    assert.match(filled.text, /nach oben/);
    assert.equal(approach(cave, filled.state, shrine).can, false);
    assert.deepEqual({ ...approach(cave, filled.state, exit), text: '' }, { can: true, ask: false, text: '' });
    assert.equal(complete(cave, filled.state, exit).state.finished, true);
    for (const island of islands) assert.equal(island.things.some((each) => each.kind === 'exit'), island.theme === 'cave', island.id);
    for (const island of islands) assert.ok(['island', 'cave', 'forest', 'snow', 'desert'].includes(island.theme), island.id + ' has a theme the painter knows');
    assert.deepEqual(play(cave).order.slice(-2), ['shrine', 'exit']);
});

test('every level hides one large ember crystal that nobody needs, behind a harder task', () => {
    for (const island of islands) {
        const secrets = island.things.filter((each) => each.kind === 'secret');
        assert.equal(secrets.length, 1, island.id);
        const plain = play(island), curious = play(island, true);
        assert.ok(plain.state.finished && !plain.order.includes('secret'), island.id + ' finishes without the secret');
        assert.ok(curious.state.finished && curious.order.includes('secret'), island.id + ': the secret can be reached');
        assert.ok(curious.tasks > plain.tasks);
        const fresh = newState(island);
        assert.deepEqual({ ...approach(island, fresh, secrets[0]), text: '' }, { can: true, ask: true, hard: true, text: '' });
        assert.equal(tasksOf(island, 'secret'), 1);
        const taken = complete(island, fresh, secrets[0]).state;
        assert.equal(approach(island, taken, secrets[0]).can, false);
        assert.deepEqual(withSecretTaken(island, fresh).done, taken.done);
        assert.equal(withSecretTaken(island, taken), taken);
    }
    const sea = islands.find((island) => island.id === 'sea');
    const side = sea.things.find((each) => sideBridge(sea, each)), main = sea.things.find((each) => each.kind === 'bridge' && !sideBridge(sea, each));
    const visited = withSecretTaken(sea, newState(sea));
    assert.deepEqual(approach(sea, visited, side), { can: false, ask: false, text: 'Hier ist nichts mehr.' });
    assert.equal(approach(sea, visited, main).ask, true);
    assert.equal(approach(sea, newState(sea), side).ask, true);
    assert.deepEqual(savedSecrets({ version: SAVE_VERSION, secrets: { sea: true, cavern: false, x: 'yes' } }), { sea: true });
    for (const empty of [undefined, {}, { version: 1, secrets: { sea: true } }, { version: SAVE_VERSION, secrets: null }]) assert.deepEqual(savedSecrets(empty), {});
});

test('a cave level names its own berries', () => {
    const cave = islands.find((island) => island.theme === 'cave');
    assert.equal(first.theme, 'island');
    const bush = cave.things.find((each) => each.kind === 'bush'), creature = cave.things.find((each) => each.kind === 'captive');
    assert.match(complete(cave, newState(cave), bush).text, /eine Glühbeere\./);
    assert.match(approach(cave, newState(cave), creature).text, /3 Glühbeeren/);
    assert.match(approach(first, newState(first), thing(first, 'captive')).text, /3 Beeren/);
});

test('stored states are kept per level, and an older save keeps its one state', () => {
    const state = newState(first);
    assert.deepEqual(savedStates({ version: SAVE_VERSION, count: 2, states: { sea: { island: 'sea' } } }), { sea: { island: 'sea' } });
    assert.deepEqual(savedStates({ version: 1, count: 0, state }), { [first.id]: state });
    for (const empty of [undefined, null, {}, { version: 1, count: 1, state: null }, { version: SAVE_VERSION, states: null }, { version: 9, states: { a: 1 } }]) assert.deepEqual(savedStates(empty), {});
});

test('the adventure rules stay pure', () => {
    for (const file of ['rules.js', 'path.js']) {
        const source = readFileSync(new URL(`../src/adventure/${file}`, import.meta.url), 'utf8');
        assert.ok(!/Math\.random|Date\.now|document\.|window\./.test(source), file);
    }
});

test('the chooser opens the next place, begun and finished ones, and hides the rest', () => {
    const levels = [{ id: 'a', name: 'A', theme: 'island' }, { id: 'b', name: 'B', theme: 'cave' }, { id: 'c', name: 'C' }];
    const pick = (saved) => levelChoices(levels, saved).map((place) => [place.open, place.next, place.finished, place.begun, place.crystal].map(Number).join(''));
    assert.deepEqual(pick(undefined), ['11000', '00000', '00000']);
    assert.equal(levelChoices(levels, undefined)[2].theme, 'island');
    // a level entered by another way (a tunnel) before its turn stays open
    assert.deepEqual(pick({ version: SAVE_VERSION, count: 0, states: { c: { island: 'c' } }, secrets: {}, finished: {} }), ['11000', '00000', '10010']);
    assert.deepEqual(pick({ version: SAVE_VERSION, count: 2, states: {}, secrets: { b: true }, finished: { b: true } }), ['11000', '10101', '00000']);
    assert.deepEqual(pick({ version: SAVE_VERSION, count: 1, states: {}, secrets: {}, finished: { a: true } }), ['10100', '11000', '00000']);
    // everything finished: the turn goes round by the count
    assert.deepEqual(pick({ version: SAVE_VERSION, count: 4, states: {}, secrets: {}, finished: { a: true, b: true, c: true } }), ['10100', '11100', '10100']);
    // saves from before finished levels were noted played in order
    assert.deepEqual(savedFinished({ version: SAVE_VERSION, count: 2, states: {} }, ['a', 'b', 'c']), { a: true, b: true });
    assert.deepEqual(savedFinished({ version: 1, state: { island: 'a' } }, ['a', 'b']), {});
    assert.deepEqual(savedFinished({ version: SAVE_VERSION, count: 9, finished: { c: true, gone: true, a: 'yes' } }, ['a', 'b', 'c']), { c: true });
    assert.equal(levelChoices(islands, undefined).filter((place) => place.open).length, 1);
});

test('every kind of dragon has one ability, and every level one or two spots that are never the only way', () => {
    assert.deepEqual(Object.keys(ABILITIES).sort(), Object.keys(CATEGORIES).sort());
    for (const ability of Object.values(ABILITIES)) {
        assert.ok(['river', 'grass'].includes(ability.ground) && ability.who && ability.see && ability.done);
        assert.match(ability.can, /drachen .+\.$/);
        assert.match(ability.use, /\{name\}/);
    }
    const used = new Set();
    for (const island of islands) {
        const spots = island.things.filter((each) => each.kind === 'power');
        assert.ok(spots.length >= 1 && spots.length <= 2, island.id);
        const secret = island.things.find((each) => each.kind === 'secret');
        for (const spot of spots) {
            used.add(spot.needs);
            assert.ok(spot.needs in ABILITIES, island.id);
            assert.equal(island.tiles[spot.y][spot.x], ABILITIES[spot.needs].ground);
            assert.ok(Math.abs(spot.x - secret.x) + Math.abs(spot.y - secret.y) > 1, island.id + ': not next to the secret');
        }
        // no dragon and every kind of dragon finish the level, in a sensible time
        for (const category of [undefined, ...Object.keys(CATEGORIES)]) {
            const dragon = category && { name: 'Testdrache', category };
            const { state, tasks, steps, order } = play(island, false, dragon);
            assert.ok(state.finished, `${island.id} with ${category}`);
            assert.equal(order.filter((kind) => kind === 'power').length, spots.filter((spot) => spot.needs === category).length, `${island.id} with ${category}`);
            const minutes = minutesOf({ tasks, steps, order });
            assert.ok(minutes >= LENGTH.least && minutes <= LENGTH.most, `${island.id} with ${category}: about ${minutes.toFixed(1)} minutes`);
        }
    }
    assert.deepEqual([...used].sort(), Object.keys(CATEGORIES).sort());
});

test('a spot can be used: a way through has ground to stand on at both ends, one with berries at one', () => {
    for (const island of [...islands, readIsland(FINALE)]) {
        for (const spot of island.things.filter((each) => each.kind === 'power')) {
            // everything else is open, the spot itself is not: where can the dragon get to?
            const state = { ...newState(island), done: Object.fromEntries(island.things.filter((each) => each !== spot).map((each) => [each.id, true])) };
            const seen = new Set([`${island.start.x},${island.start.y}`]), next = [island.start];
            while (next.length) {
                const { x, y } = next.pop();
                for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
                    const key = `${x + dx},${y + dy}`;
                    if (seen.has(key) || !passable(island, state, x + dx, y + dy)) continue;
                    seen.add(key);
                    next.push({ x: x + dx, y: y + dy });
                }
            }
            const ends = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => seen.has(`${spot.x + dx},${spot.y + dy}`)).length;
            assert.ok(ends >= (spot.berries ? 1 : 2), `${island.id}: the spot for ${spot.needs} at ${spot.x},${spot.y} has ${ends} ends`);
        }
    }
});

test('a power spot opens for its kind of dragon and tells the others who could help', () => {
    const island = islands.find((each) => each.id === 'four-stones'), cavern = islands.find((each) => each.id === 'cavern');
    const ice = island.things.find((each) => each.needs === 'ice'), vine = cavern.things.find((each) => each.needs === 'forest');
    const fresh = newState(island);
    for (const dragon of [undefined, { name: 'Glut', category: 'fire' }]) {
        const plan = approach(island, fresh, ice, dragon);
        assert.deepEqual([plan.can, plan.ask], [false, false]);
        assert.match(plan.text, /Hier könnte ein Eisdrache helfen\./);
    }
    const frost = { name: 'Frosti', category: 'ice' };
    assert.deepEqual({ ...approach(island, fresh, ice, frost), text: '' }, { can: true, ask: true, text: '' });
    assert.equal(passable(island, fresh, ice.x, ice.y), false);
    const frozen = complete(island, fresh, ice, frost);
    assert.match(frozen.text, /^Frosti pustet/);
    assert.equal(passable(island, frozen.state, ice.x, ice.y), true);
    assert.equal(approach(island, frozen.state, ice, frost).can, false);
    assert.deepEqual(restore(island, { ...frozen.state }).done, frozen.state.done);
    // a spot with berries pays them and stays a dead end
    const grown = complete(cavern, newState(cavern), vine, { name: 'Farni', category: 'forest' });
    assert.equal(grown.state.berries, 2);
    assert.match(grown.text, /Dahinter liegen 2 Glühbeeren!/);
    assert.equal(passable(cavern, grown.state, vine.x, vine.y), false);
});

test('a place another friend has finished is open on the chooser for every dragon', () => {
    const levels = [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }, { id: 'c', name: 'C' }];
    const other = { version: SAVE_VERSION, count: 2, states: {}, secrets: { b: true }, finished: { a: true, b: true } };
    const places = levelChoices(levels, undefined, [other]);
    assert.deepEqual(places.map((place) => [place.open, place.next, place.finished, place.crystal]), [[true, true, false, false], [true, false, false, false], [false, false, false, false]]);
});

test('a place name fits beside "Zurück" on a narrow phone: no piece of it is longer than 12 letters', () => {
    for (const data of ISLANDS) {
        const island = readIsland(data), parts = island.parts ?? island.name;
        assert.equal(parts.replaceAll('|', ''), island.name, `${island.id}: the marked name is the name`);
        for (const piece of parts.split(/[ |]/)) assert.ok(piece.length <= 12, `${island.id}: "${piece}" needs a joint`);
    }
});
