// What the wagon may carry, pure: a task about its load by grade, written as a sum with a gap, and how a load is judged.
// Supplies lie ready on the places of the pile, each with what it is worth; the child lays them into the wagon by hand,
// and the load is right when it makes the sum true.
import { BUILDER_GOODS, BUILDER_LOADS, BUILDER_SUPPLIES } from '../../data/builder.js';
import { GEMS_NUMBER_WORDS } from '../../data/curriculum.js';
import { NUMBER_WORDS } from '../../data/numberwords.js';
import { integer, pick, shuffled } from '../../tasks/chance.js';
import { gradeNumber, numberText } from './planks.js';

export const PLACES = 6; // supplies that lie ready, one on every place of the pile
export const SUM_MOST = 24; // signs of the sum at the most: so many are readable on its board over the pile of a small phone
export const SACK = 'sack'; // what is counted and in the wagon already is in a sack: its number is to be read, not counted

const exact = (value) => Math.round(value * 1000) / 1000;
const TRIES = 60; // for a load of mixed supplies, before the look is given up
const KINDS = BUILDER_SUPPLIES.map(({ id }) => id);

/** A supply or one of the child's own goods: { id, name, many, kg }. */
export const supplyOf = (kind) => BUILDER_SUPPLIES.find(({ id }) => id === kind) ?? BUILDER_GOODS.find(({ id }) => id === kind);

/** A number of the load with what it is measured in: "8 kg". Number words stand alone, they are long enough. */
export const measured = (load, text) => (load.unit && !load.terse ? `${text} ${load.unit}` : text);

const sumWith = (load, gap) => `${[...(load.given ? [measured(load, load.texts.given)] : []), gap].join(' + ')} = ${measured(load, load.texts.total)}`;
const added = (load, loaded) => load.items.filter((_, place) => loaded[place]);

/** What the wagon holds with the supplies of these places in it: kg, or pieces where they are counted. */
export const heldOf = (load, loaded) => exact(load.given + added(load, loaded).reduce((all, item) => all + item.worth, 0));

/**
 * The load as a sum, with a gap or with what was laid in: "4 + ? = 10", "20 kg + ? · 8 kg = 60 kg", "? · eight = forty",
 * "30 kg + ? = 75 kg". loaded: the places whose supply is in the wagon.
 */
export function loadSum(load, loaded = null) {
    if (!loaded) return sumWith(load, load.story === 'rows' ? `? · ${measured(load, load.texts.each)}` : '?');
    const count = added(load, loaded).length;
    if (load.story === 'count') return sumWith(load, count);
    if (load.story === 'rows') return sumWith(load, `${count} · ${measured(load, load.texts.each)}`);
    return sumWith(load, measured(load, numberText(exact(heldOf(load, loaded) - load.given))));
}

/** The longest this sum can get, whatever is laid in: its board has room for it from the start. */
export const longestLoadSum = (load) => (load.story === 'sum' ? sumWith(load, measured(load, load.texts.total)) : loadSum(load));

/** The kinds of supply that may weigh so much; any kind where none does. */
export function kindsThatWeigh(weight) {
    const able = BUILDER_SUPPLIES.filter(({ kg }) => weight >= kg[0] && weight <= kg[1]).map(({ id }) => id);
    return able.length ? able : KINDS;
}

// Every load of one kind of supply a look allows, in the writing of the child: the numbers as words where a dragon wants them.
function sameOf(look, { words, most }) {
    const found = [];
    for (const each of look.each) for (let count = look.story === 'count' ? 1 : 2; count <= PLACES; count++) { // one pumpkin of 8 kg on a wagon for 8 kg is nothing to work out
        for (const given of look.total ? [exact(look.total - each * count)] : look.given ?? [0]) {
            const total = exact(given + each * count);
            if (given < 0 || (look.total && given === 0) || (words && total > most)) continue;
            const write = (value) => (words ? words[value] : numberText(value));
            const texts = { each: write(each), total: write(total), ...(given ? { given: write(given) } : {}) };
            const load = { story: look.story, unit: look.unit ?? '', terse: Boolean(words), given, each, total, most: count, texts };
            if (Object.values(texts).every(Boolean) && loadSum(load).length <= SUM_MOST) found.push(load);
        }
    }
    return found;
}

// The supplies of a load of one kind: which kind is chance, among those that may weigh so much.
function stocked(load, random) {
    const kind = pick(random, load.story === 'rows' ? kindsThatWeigh(load.each) : KINDS), text = load.story === 'rows' ? measured(load, load.texts.each) : '';
    const aboard = !load.given ? [] : [load.story === 'count' ? SACK : pick(random, kindsThatWeigh(load.given))];
    return { ...load, kind, items: Array.from({ length: PLACES }, () => ({ kind, worth: load.each, text })), aboard };
}

// A load of mixed supplies, each with a weight of its own: one or two of them make the sum true, the others weigh
// nearly as much. null where the look allows none.
function mixed(look, random) {
    const [low, high] = look.total, [least, most] = look.each, on = (value) => Math.round(value / look.step) * look.step;
    for (let tries = 0; tries < TRIES; tries++) {
        const total = on(integer(random, low, high)), first = on(integer(random, least, most)), second = random() < 0.5 ? on(integer(random, least, most)) : 0;
        const given = total - first - second;
        if (given < least || first === second) continue;
        const weights = new Set([first, ...(second ? [second] : [])]);
        for (let guard = 0; weights.size < PLACES && guard < TRIES; guard++) {
            const near = on(pick(random, [first, second || first, first + second]) + look.step * integer(random, -3, 3));
            if (near >= least && near <= most) weights.add(near);
        }
        if (weights.size < PLACES) continue;
        const load = { story: 'sum', unit: look.unit, terse: false, given, total, texts: { given: numberText(given), total: numberText(total) } };
        if (longestLoadSum(load).length > SUM_MOST) continue;
        const spare = shuffled(random, KINDS); // as many kinds as there are, before one comes twice
        const kindOf = (weight) => { const able = kindsThatWeigh(weight), unused = spare.find((id) => able.includes(id)); if (unused) spare.splice(spare.indexOf(unused), 1); return unused ?? pick(random, able); };
        const items = shuffled(random, [...weights]).map((worth) => ({ kind: kindOf(worth), worth, text: measured(load, numberText(worth)) }));
        return { ...load, items, aboard: shuffled(random, KINDS).slice(0, 2) };
    }
    return null;
}

const FOLLOWER = 5; // pieces on a wagon behind the first

/**
 * What the wagons behind the first one carry, [[kind]] for each of them: two kinds a wagon, and none of those the task is
 * about where there are others – nothing on them is counted along.
 */
export function followerLoads(load, wagons) {
    const asked = new Set([...load.items.map(({ kind }) => kind), ...load.aboard]);
    const others = KINDS.filter((id) => !asked.has(id)), from = others.length >= 2 ? others : KINDS;
    return Array.from({ length: Math.max(0, wagons - 1) }, (_, k) => Array.from({ length: FOLLOWER }, (__, i) => from[(k * 2 + (i % 2)) % from.length]));
}

/**
 * The load of the `turn`-th bridge a child builds: { story, unit, given, total, texts, items, aboard } (count and rows also
 * each, most and kind). items: what lies on the places, [{ kind, worth, text }]. aboard: the kinds that are in the wagon
 * already. closed: topics the class has not had yet.
 */
export function loadFor({ subject, grade, turn, random, closed = [] }) {
    const number = gradeNumber(grade), range = GEMS_NUMBER_WORDS.findLast((row) => row.from <= number);
    const how = NUMBER_WORDS[subject] && range ? { words: NUMBER_WORDS[subject], most: range.max } : {};
    for (const row of BUILDER_LOADS.filter((each) => each.from <= number).reverse()) {
        const open = row.looks.filter((look) => !(look.needs ?? []).some((id) => closed.includes(id)));
        for (let i = 0; i < open.length; i++) {
            const look = open[(turn + i) % open.length];
            if (look.story === 'sum') { // six weights in words have no room on the places
                const load = how.words ? null : mixed(look, random);
                if (load) return load;
                continue;
            }
            const loads = sameOf(look, how);
            if (loads.length) return stocked(pick(random, loads), random);
        }
    }
    return stocked(sameOf(BUILDER_LOADS[0].looks[0], {})[0], random);
}

const TWICE = 2; // places one own good lies on at the most, in a load of many kinds
const weighs = (good, weight) => weight >= good.kg[0] && weight <= good.kg[1];
// The places whose supplies make a load of many kinds true: one of them, or two.
function rightPlaces(load) {
    const want = exact(load.total - load.given), worths = load.items.map(({ worth }) => worth);
    for (let a = 0; a < worths.length; a++) if (worths[a] === want) return [a];
    for (let a = 0; a < worths.length; a++) for (let b = a + 1; b < worths.length; b++) if (exact(worths[a] + worths[b]) === want) return [a, b];
    return [];
}

/**
 * The same load with the child's own goods on its places. cargo: [{ kind, count }], what it has, counted in baskets; kinds that are no goods count for nothing.
 * A load of one kind (count, rows) is of one own good or of none: of the one there is most of, if there are as many baskets as the right load takes and one
 * may weigh so much. In a load of many kinds (sum) each own good lies on one or two places, first on those that make the sum true, the rest stays as it is;
 * what is in the wagon already is of the child's own, too. The numbers never change.
 */
export function withCargo(load, cargo = []) {
    const own = (cargo ?? []).map(({ kind, count }) => ({ good: BUILDER_GOODS.find(({ id }) => id === kind), count: Math.floor(Number(count) || 0) }))
        .filter(({ good, count }, at, all) => good && count >= 1 && all.findIndex((each) => each.good === good) === at).sort((a, b) => b.count - a.count);
    if (!own.length) return load;
    if (load.story !== 'sum') {
        const fits = own.find(({ good, count }) => count >= load.most && (load.story === 'count' || weighs(good, load.each)));
        if (!fits) return load;
        const before = load.story === 'rows' && load.given ? own.find(({ good }) => good !== fits.good && weighs(good, load.given)) : null;
        return { ...load, kind: fits.good.id, items: load.items.map((item) => ({ ...item, kind: fits.good.id })), aboard: before ? [before.good.id] : load.aboard };
    }
    const right = rightPlaces(load), order = [...right, ...load.items.map((_, place) => place).filter((place) => !right.includes(place))];
    const items = load.items.map((item) => ({ ...item })), left = own.map(({ good, count }) => ({ good, lies: Math.min(count, TWICE) }));
    for (let round = 0; round < TWICE; round++) for (const each of left) { // every good once before one lies twice
        const place = each.lies > 0 ? order.find((at) => !items[at].own && weighs(each.good, items[at].worth)) : undefined;
        if (place === undefined) continue;
        Object.assign(items[place], { kind: each.good.id, own: true });
        each.lies -= 1;
    }
    const laid = new Set(items.filter((item) => item.own).map(({ kind }) => kind)), spare = own.map(({ good }) => good.id).filter((id) => !laid.has(id));
    return { ...load, items: items.map(({ own: _, ...item }) => item), aboard: load.aboard.map((kind, at) => spare[at] ?? kind) };
}

/** How a load is: 'right' when it makes the sum true, 'heavy' when it is more, 'light' when more would still fit. */
export function judgeLoad(load, loaded) {
    const held = heldOf(load, loaded);
    return held === load.total ? 'right' : held > load.total ? 'heavy' : 'light';
}

/** What the wagon carries when it is full, as the dragon says it: always in digits, the number words stand on the board. */
export const fullText = (load) => { const text = numberText(load.total); return load.unit ? `${text} ${load.unit}` : text; };

/** What the wagon holds with these places in it, as the child reads it: "48 kg", "11". */
export function heldText(load, loaded) {
    const text = numberText(heldOf(load, loaded)); // in digits: a weight that is too much may be a number no word of the list says
    return load.unit ? `${text} ${load.unit}` : text;
}
