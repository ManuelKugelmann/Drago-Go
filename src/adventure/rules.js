// The adventure's rules, pure: what an island is, where the dragon can walk, and what happens at a
// chest, a bush, the gate, the bridge, the void that lies over a way, a dragon the void holds, and the shrine.
// The void is what stands against the child (owner, 2026-12-29): dull and violet, no being and no face; it closes ways and holds dragons asleep,
// and right answers thin it out. What is collected are ember crystals: the stored state still calls them `gems`.
// A state is plain data and is what gets stored:
//     { island, x, y, keys, gems, berries, placed, done: { [thingId]: true }, steps: { [thingId]: n }, finished }
// A power spot is for one kind of dragon (src/data/abilities.js): that dragon opens it with a task, the others get a hint.
// A level with an exit is finished by walking out through it once the shrine is full; one without, at the shrine.
import { ABILITIES } from '../data/abilities.js';

const GROUND = { '~': 'sea', ',': 'sand', '.': 'grass', T: 'tree', R: 'rock', '=': 'river' };
const THINGS = { P: 'power', X: 'secret', E: 'exit', S: 'shrine', C: 'chest', b: 'bush', D: 'gate', B: 'bridge', G: 'void', F: 'captive' };
const WALKABLE = new Set(['sand', 'grass']);
// Things the dragon walks through once they are done; the others stay in the way and are used from next to them.
const OPENS = new Set(['gate', 'bridge', 'void']);
// Nothing is picked up or opened without a task: these things ask for a run of them (as long as the place says), those for one. The others ask for none.
const RUNS = new Set(['chest', 'gate', 'bridge', 'void', 'captive']), ONE = new Set(['bush', 'power', 'secret']);
const RUN = 3; // tasks in a run, where the place's data names no other number
/** Tasks a thing of this kind asks for before it is done, in one run. */
export const tasksOf = (island, kind) => (RUNS.has(kind) ? island.run : ONE.has(kind) ? 1 : 0);

/** Reads an island from its data (src/data/islands.js). */
export function readIsland(data) {
    const things = [];
    let start = null, chests = 0, powers = 0;
    const tiles = data.rows.map((row, y) => [...row].map((sign, x) => {
        if (sign === '@') start = { x, y };
        const kind = THINGS[sign];
        if (!kind) return GROUND[sign] ?? 'grass';
        const thing = { id: `${kind}-${x}-${y}`, kind, x, y };
        if (kind === 'chest') thing.holds = data.chests[chests++];
        if (kind === 'power') Object.assign(thing, { needs: data.powers[powers].needs, berries: data.powers[powers++].berries ?? 0 });
        things.push(thing);
        return kind === 'bridge' ? 'river' : kind === 'power' ? ABILITIES[thing.needs].ground : 'grass';
    }));
    return { id: data.id, bend: data.bend, name: data.name, parts: data.parts, meets: data.meets, theme: data.theme ?? 'island', rocks: data.rocks ?? 'stone', berry: data.berry ?? 'Beere', run: data.run ?? RUN, gems: data.gems, wish: data.wish, held: data.held, width: data.rows[0].length, height: data.rows.length, tiles, things, start, well: Boolean(data.well), shrine: data.shrine ?? 'Schrein' };
}

export function newState(island) {
    return { island: island.id, x: island.start.x, y: island.start.y, keys: 0, gems: 0, berries: 0, placed: 0, done: {}, steps: {}, finished: false };
}

export const thingAt = (island, x, y) => island.things.find((thing) => thing.x === x && thing.y === y) ?? null;

/** Can the dragon stand on this tile? */
export function passable(island, state, x, y) {
    if (x < 0 || y < 0 || x >= island.width || y >= island.height) return false;
    const thing = thingAt(island, x, y);
    if (thing?.kind === 'power') return thing.berries === 0 && Boolean(state.done[thing.id]); // a spot with berries is a dead end
    if (thing) return OPENS.has(thing.kind) && Boolean(state.done[thing.id]);
    return WALKABLE.has(island.tiles[y][x]);
}

/** Steps in which a well of embers fills, the last one to its rim. */
export const WELL_LEVELS = 6;
// tasks of a thing that are solved: all of them once it is done
const solvedAt = (island, state, thing) => (state.done[thing.id] ? tasksOf(island, thing.kind) : Math.min(tasksOf(island, thing.kind), state.steps[thing.id] ?? 0));
/**
 * How full the well of embers of a place is, 0 .. WELL_LEVELS: every solved task adds to it, measured by what the way to the shrine asks for at most
 * (every run, and the berries the held dragons wish for). It stays a step under the rim until all ember crystals are found: whoever picks more
 * berries than are wished for does not fill it early, and whoever takes a short way with a dragon's power still fills it.
 */
export function wellLevel(island, state) {
    if (state.gems + state.placed >= island.gems) return WELL_LEVELS;
    let solved = 0, asked = 0;
    for (const thing of island.things) {
        solved += solvedAt(island, state, thing);
        if (RUNS.has(thing.kind)) asked += tasksOf(island, thing.kind) + (thing.kind === 'captive' ? island.wish : 0);
    }
    return Math.min(WELL_LEVELS - 1, Math.floor((WELL_LEVELS * solved) / Math.max(1, asked)));
}

/** How many tasks the thing still asks for: the length of its run. */
export const tasksLeft = (island, state, thing) => Math.max(0, tasksOf(island, thing.kind) - (state.steps[thing.id] ?? 0));
// What a task of a run does to its thing, while more are to come.
const STIRS = {
    chest: () => 'Ein Riegel springt auf.', gate: () => 'Ein Riegel springt auf.', bridge: () => 'Ein Brett liegt.', void: () => 'Die Leere wird dünner.',
    captive: () => 'Die Leere um den Drachen wird dünner.',
};
const begun = (state, thing) => (state.steps[thing.id] ?? 0) > 0;
const underWay = (island, state, thing) => `${STIRS[thing.kind]()} ${tasksLeft(island, state, thing) === 1 ? 'Noch eine Aufgabe!' : `Noch ${tasksLeft(island, state, thing)} Aufgaben!`}`;

/**
 * What a visit to a thing leads to, before anything happens:
 * -> { can: may something happen now?, ask: does it need a solved task first?, text: what the child reads }
 *    (`hard: true` with `ask`: the task is one from the next grade)
 * `dragon` ({ name, category }) is who walks there; without one no power spot opens.
 */
export function approach(island, state, thing, dragon) {
    const done = Boolean(state.done[thing.id]);
    const no = (text) => ({ can: false, ask: false, text });
    const ask = (text) => ({ can: true, ask: true, text });
    const now = (text) => ({ can: true, ask: false, text });
    const run = (text) => ask(begun(state, thing) ? underWay(island, state, thing) : text); // a run that was put away goes on where it stopped
    // the dragon likes a puzzle: a task is something it looks forward to, never the price of a thing
    const name = dragon?.name ?? 'Dein Drache';
    switch (thing.kind) {
        case 'bush': return done ? no(`Hier wachsen gerade keine ${island.berry}n mehr.`) : ask(`${island.berry}n! ${name} ruft: „Dazu eine Aufgabe, au ja!“`);
        case 'chest': return done ? no('Die Truhe ist schon leer.') : run(`Die Truhe hat ein Rätselschloss. ${name} ruft: „Das knacken wir!“`);
        case 'gate':
            if (done) return no('Das Tor ist offen.');
            return state.keys > 0 ? run('Der Schlüssel passt! Das Tor hat noch ein Rätselschloss.') : no('Das Tor ist zu. Irgendwo liegt ein Schlüssel in einer Truhe.');
        case 'bridge':
            if (done) return no('Die Brücke hält.');
            if (leadsToTakenSecret(island, state, thing)) return no('Hier ist nichts mehr.');
            return run('Hier fehlt eine Brücke. Jede Aufgabe legt ein Brett.');
        case 'void':
            if (done) return no('Die Leere ist fort. Der Weg ist frei.');
            return run(`Die Leere liegt über dem Weg. ${name} ruft: „Die leuchten wir weg!“`);
        case 'captive':
            if (done) return no('Der Drache ist frei und winkt dir.');
            if (state.berries < island.wish) return no(`Die Leere hält einen Drachen fest! Für genug Glut braucht ${name} ${island.wish} ${island.berry}n. Du hast ${state.berries}.`);
            return run(`${name} hat genug Glut! Jede Aufgabe leuchtet ein Stück Leere weg.`);
        case 'power': {
            const ability = ABILITIES[thing.needs];
            if (done) return no(ability.done);
            return dragon?.category === thing.needs ? ask(ability.see) : no(`${ability.see} Hier könnte ${ability.who} helfen.`);
        }
        case 'secret':
            return done ? no('Hier lag der große Glutkristall. Du hast ihn schon gefunden.') : { ...ask(`Ein großer Glutkristall sitzt fest. ${name} ruft: „Au ja, eine knifflige Aufgabe!“`), hard: true };
        case 'exit':
            return state.placed >= island.gems ? now('Der Weg nach oben ist frei!') : no(`Hier geht es nach oben. Der Weg öffnet sich, wenn alle Glutkristalle im ${island.shrine} leuchten.`);
        case 'shrine':
            if (state.placed >= island.gems) return no('Alle Glutkristalle leuchten.');
            if (state.gems > 0) return now(state.gems === 1 ? `Du legst deinen Glutkristall in den ${island.shrine}.` : `Du legst deine Glutkristalle in den ${island.shrine}.`);
            return no(island.gems - state.placed === 1 ? `Im ${island.shrine} fehlt noch ein Glutkristall.` : `Im ${island.shrine} fehlen noch ${island.gems - state.placed} Glutkristalle.`);
        default: return no('');
    }
}

const GAINS = { gem: ['gems', 'In der Truhe liegt ein Glutkristall!'], key: ['keys', 'In der Truhe liegt ein Schlüssel!'] };

/**
 * Something happens at the thing: call it when approach() said `can`, and after the solved task if it said `ask`.
 * -> { state: the new state, text: what the child reads }
 */
export function complete(island, state, thing, dragon) {
    const next = { ...state, done: { ...state.done }, steps: { ...state.steps } };
    const finish = () => { next.done[thing.id] = true; };
    if (RUNS.has(thing.kind)) { // one task of its run
        next.steps[thing.id] = (next.steps[thing.id] ?? 0) + 1;
        if (tasksLeft(island, next, thing) > 0) return { state: next, text: underWay(island, next, thing) };
    }
    switch (thing.kind) {
        case 'bush': finish(); next.berries += 1; return { state: next, text: `Du pflückst eine ${island.berry}. Jetzt hast du ${next.berries}.` };
        case 'chest': { finish(); const [what, text] = GAINS[thing.holds]; next[what] += 1; return { state: next, text }; }
        case 'gate': finish(); next.keys -= 1; return { state: next, text: 'Klick! Das Tor geht auf.' };
        case 'bridge': finish(); return { state: next, text: 'Die Brücke ist fertig! Jetzt kommst du über das Wasser.' };
        case 'void': finish(); return { state: next, text: 'Die Leere weicht. Der Weg ist frei!' };
        case 'captive': finish(); next.berries -= island.wish; next.gems += 1; return { state: next, text: 'Der Drache ist frei! „Danke! Der hier ist für dich.“ Du bekommst einen Glutkristall!' };
        case 'shrine': {
            next.placed += next.gems;
            next.gems = 0;
            const full = next.placed >= island.gems;
            next.finished = full && !island.things.some((each) => each.kind === 'exit');
            return { state: next, text: next.finished ? 'Alle Glutkristalle leuchten. Geschafft!' : full ? 'Alle Glutkristalle leuchten. Der Weg nach oben öffnet sich!' : `${next.placed} von ${island.gems} Glutkristallen leuchten.` };
        }
        case 'power': {
            finish();
            next.berries += thing.berries;
            const text = ABILITIES[thing.needs].use.replace('{name}', dragon?.name ?? 'Dein Drache');
            return { state: next, text: thing.berries ? `${text} Dahinter liegen ${thing.berries} ${island.berry}n!` : text };
        }
        case 'secret': finish(); return { state: next, text: 'Du hast den großen Glutkristall! Er glüht ganz warm.' };
        case 'exit': next.finished = true; return { state: next, text: 'Du steigst hinauf ans Licht. Geschafft!' };
        default: return { state, text: '' };
    }
}

const count = (value) => (Number.isInteger(value) && value >= 0 ? value : null);
// Until the end of 2026 a stone guardian slept where the void lies, and a creature waited where a dragon is held: what was done there stays done.
const BEFORE = { guardian: 'void', creature: 'captive' };
const idsNow = (ids) => Object.fromEntries(Object.entries(ids).map(([id, value]) => [id.replace(/^[a-z]+(?=-)/, (kind) => BEFORE[kind] ?? kind), value]));

/** A stored state if it still fits the island, otherwise a fresh one: a broken save simply starts the island again. */
export function restore(island, saved) {
    const fresh = newState(island);
    if (!saved || saved.island !== island.id || saved.finished) return fresh;
    const numbers = ['keys', 'gems', 'berries', 'placed'].map((key) => count(saved[key]));
    if (numbers.includes(null) || typeof saved.done !== 'object' || !saved.done || typeof saved.steps !== 'object' || !saved.steps) return fresh;
    const known = new Set(island.things.map((thing) => thing.id)), done = idsNow(saved.done), steps = idsNow(saved.steps);
    if ([...Object.keys(done), ...Object.keys(steps)].some((id) => !known.has(id))) return fresh;
    const state = { ...fresh, keys: numbers[0], gems: numbers[1], berries: numbers[2], placed: numbers[3], done, steps };
    if (passable(island, state, saved.x, saved.y)) { state.x = saved.x; state.y = saved.y; }
    return state;
}

/**
 * Version of what is stored for one friend:
 * { version, count: levels finished, states: { [levelId]: state }, secrets: { [levelId]: true } (crystals found, for good), sights: { [levelId]: [ids] } (discovered in the scenery, for good),
 *   finished: { [levelId]: true } (levels finished at least once) }.
 */
export const SAVE_VERSION = 2;

const MOST_BROUGHT = 5;
/** Ember crystals the child takes home from a finished place, for the purse (care/materials.js): as many as its shrine holds, five at most, the first time; one whenever it is played again. */
export const crystalsBrought = (island, again) => (again ? 1 : Math.max(1, Math.min(MOST_BROUGHT, island.gems)));

/** The stored states by level. A save of version 1 held one state only; it is kept for its level. */
export function savedStates(saved) {
    if (saved?.version === SAVE_VERSION && saved.states && typeof saved.states === 'object') return saved.states;
    return saved?.version === 1 && saved.state?.island ? { [saved.state.island]: saved.state } : {};
}

// A bridge next to the secret leads only there; once the crystal is gone nobody has to build it.
function leadsToTakenSecret(island, state, bridge) {
    return island.things.some((thing) => thing.kind === 'secret' && state.done[thing.id] && Math.abs(thing.x - bridge.x) + Math.abs(thing.y - bridge.y) === 1);
}

/** The levels whose secret crystal this friend has found: { [levelId]: true }. */
export function savedSecrets(saved) {
    const secrets = saved?.version === SAVE_VERSION && saved.secrets && typeof saved.secrets === 'object' ? saved.secrets : {};
    return Object.fromEntries(Object.entries(secrets).filter(([, found]) => found === true));
}

/** What this friend has discovered in the scenery of the places (data/sights.js): { [levelId]: [ids] }, only what is known there. known: { [levelId]: [{ id }] } */
export function savedSights(saved, known) {
    const sights = saved?.version === SAVE_VERSION && saved.sights && typeof saved.sights === 'object' ? saved.sights : {};
    return Object.fromEntries(Object.entries(sights).map(([level, ids]) => [level, (known[level] ?? []).map(({ id }) => id).filter((id) => Array.isArray(ids) && ids.includes(id))]).filter(([, ids]) => ids.length));
}

/** The state with the level's secret marked as taken, for a friend who found it on an earlier visit. */
export function withSecretTaken(island, state) {
    const secret = island.things.find((thing) => thing.kind === 'secret');
    return secret && !state.done[secret.id] ? { ...state, done: { ...state.done, [secret.id]: true } } : state;
}

/**
 * The levels this friend has finished at least once. A save from before this was noted only counted; those were played in order.
 * `extra`: ids outside the row of levels (the finale), which only count when they were noted.
 */
export function savedFinished(saved, levelIds, extra = []) {
    const own = saved?.version === SAVE_VERSION && saved.finished && typeof saved.finished === 'object' ? saved.finished : null;
    const count = Number.isInteger(saved?.count) && saved.count > 0 ? saved.count : 0;
    const ids = own ? [...levelIds, ...extra].filter((id) => own[id] === true) : levelIds.slice(0, count);
    return Object.fromEntries(ids.map((id) => [id, true]));
}

/**
 * What the level chooser shows for one friend. `levels`: [{ id, name, theme }] in their order.
 * -> [{ id, name, theme, finished, begun, crystal, next (the place to go now), open (may be entered) }]
 * Open are the finished ones, a begun one, the next one and every place another friend (`others`: their saves) has
 * finished, so a dragon with another ability can be brought there; the rest stay hidden until their turn.
 */
export function levelChoices(levels, saved, others = []) {
    const ids = levels.map((level) => level.id);
    const known = others.map((other) => savedFinished(other, ids));
    const finished = savedFinished(saved, levels.map((level) => level.id));
    const states = savedStates(saved), secrets = savedSecrets(saved);
    const count = Number.isInteger(saved?.count) && saved.count > 0 ? saved.count : 0;
    const next = (levels.find((level) => !finished[level.id]) ?? levels[count % levels.length])?.id;
    return levels.map(({ id, name, parts, theme }) => {
        const done = Boolean(finished[id]), begun = Boolean(states[id]);
        return { id, name, parts, theme: theme ?? 'island', finished: done, begun, crystal: Boolean(secrets[id]), next: id === next, open: done || begun || id === next || known.some((found) => found[id]) };
    });
}
