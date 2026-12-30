// Single sums a child is to know by heart (7 · 8, with 56 : 7 and 7 · ? = 56; 3 + ? = 10; 8 + 5, with 13 − 5) that it was not right in at the first try: such a one comes back by itself, in any of its forms, after a few other
// tasks and once more on another day, until it is known. A task that is such a sum has its key as `fact` (below). Pure; stored on the device beside `weak` (practice.js): { key: { left: right answers more, day: when it was missed } }.
import { pick } from './chance.js';

const KINDS = { times: ['times', 'divide'], pair: ['numberPairs'], ten: ['overTen'] }; // the kinds of maths tasks that ask such a sum
const LEFT = 2; // right at the first try so often, the last time on another day
const AFTER = 3; // so many other tasks lie between the miss and the same sum
const AT_ONCE = 4, SHARE = 0.4; // so many are practised side by side; so often one of them is asked, while there is one: what is known lies in between

/** The key of a sum with these two numbers, whichever comes first. */
export const factOf = (sort, a, b) => `${sort} ${Math.min(a, b)} ${Math.max(a, b)}`;
/** Its two numbers in any order, if a certain sum is wanted. */
export function numbersOf(fact, random) {
    const [a, b] = fact.split(' ').slice(1).map(Number);
    return random() < 0.5 ? [a, b] : [b, a];
}
/** Whether a kind of task can ask it. rows: those a class divides by (data/curriculum.js), none: all */
const asks = (kind, fact, rows) => Boolean(KINDS[fact.split(' ')[0]]?.includes(kind)) && (kind !== 'divide' || !rows || fact.split(' ').slice(1).some((number) => rows.includes(Number(number))));

/** The stored value made whole. */
export const factsOf = (stored) => Object.fromEntries(Object.entries(stored && typeof stored === 'object' ? stored : {})
    .filter(([key, one]) => /^\w+ \d+ \d+$/.test(key) && Object.hasOwn(KINDS, key.split(' ')[0]) && Number.isInteger(one?.day) && one.left >= 1 && one.left <= LEFT).map(([key, { left, day }]) => [key, { left, day }]));

export function createFacts() {
    const waits = new Map(); // key -> so many other tasks come first; Infinity: not again today
    let kept = {}, tell = () => {}, today = null;
    const change = (fact, one) => {
        const { [fact]: _, ...others } = kept;
        kept = one ? { ...others, [fact]: one } : others;
        tell(kept);
    };
    const begin = (day) => { if (day !== today) waits.clear(); today = day; };
    return {
        /** What was missed on the days before. onChange(kept): it has to be stored. */
        keep(stored, onChange) { kept = stored; tell = onChange; waits.clear(); },
        missed(fact, day) {
            begin(day);
            waits.set(fact, AFTER + 1);
            change(fact, { left: LEFT, day });
        },
        /** At the first try: one that was not is not known by heart, so it comes back like one that was missed. */
        right(fact, { first, day }) {
            if (!first) return this.missed(fact, day);
            if (!kept[fact]) return undefined;
            begin(day);
            waits.set(fact, Infinity);
            const { left, day: since } = kept[fact];
            return left <= 1 && day !== since ? change(fact, null) : change(fact, { left: 1, day: since });
        },
        /** Another task is asked. */
        next() { for (const [fact, many] of waits) waits.set(fact, many - 1); },
        /** chapters: those that may be asked now (chapters.js); rows: as in asks(). -> one of them with the `fact` that is to be asked, or null */
        due(chapters, { random, rows }) {
            const open = Object.keys(kept).filter((fact) => !(waits.get(fact) > 0)).map((fact) => [fact, chapters.filter(({ kind }) => asks(kind, fact, rows))]).filter(([, ways]) => ways.length);
            if (!open.length || random() >= SHARE) return null;
            const [fact, ways] = pick(random, open.sort(([a], [b]) => kept[a].day - kept[b].day).slice(0, AT_ONCE));
            return { ...pick(random, ways), fact };
        },
    };
}
