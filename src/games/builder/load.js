// What the wagon may carry, pure: a task about its load by grade, written as a sum with a gap, and how a load is judged.
// The child lays pumpkins into the wagon by hand; the most that may come along is the answer.
import { BUILDER_LOADS } from '../../data/builder.js';
import { GEMS_NUMBER_WORDS } from '../../data/curriculum.js';
import { NUMBER_WORDS } from '../../data/numberwords.js';
import { pick } from '../../tasks/chance.js';
import { gradeNumber, numberText } from './planks.js';

export const PLACES = 6; // pumpkins that lie ready, one on every place of the pile
export const SUM_MOST = 24; // signs of the sum at the most: so many are readable on its board beside the bubble of a phone held sideways

const exact = (value) => Math.round(value * 1000) / 1000;

/** A number of the load with what it is measured in: "8 kg". Number words stand alone, they are long enough. */
export const measured = (load, text) => (load.unit && !load.terse ? `${text} ${load.unit}` : text);

/** The load as a sum, with a gap or with the number of pumpkins: "4 + ? = 10", "20 kg + ? · 8 kg = 60 kg", "? · eight = forty". */
export function loadSum(load, count = null) {
    const { texts } = load, measure = (text) => measured(load, text), many = count ?? '?';
    const parts = [...(load.dragon ? [measure(texts.dragon)] : []), load.story === 'count' ? many : `${many} · ${measure(texts.each)}`];
    return `${parts.join(' + ')} = ${measure(texts.total)}`;
}

// Every load a look allows, in the writing of the child: the numbers as words where a dragon wants them.
function loadsOf(look, { words, most }) {
    const found = [];
    for (const each of look.each) for (let count = look.story === 'count' ? 1 : 2; count <= PLACES; count++) { // one pumpkin of 8 kg on a wagon for 8 kg is nothing to work out
        for (const given of look.total ? [exact(look.total - each * count)] : look.dragon ?? [0]) {
            const total = exact(given + each * count);
            if (given < 0 || (look.total && given === 0) || (words && total > most)) continue;
            const write = (value) => (words ? words[value] : numberText(value));
            const texts = { each: write(each), total: write(total), ...(given ? { dragon: write(given) } : {}) };
            const load = { story: look.story, unit: look.unit ?? '', terse: Boolean(words), dragon: given, each, total, most: count, texts };
            if (Object.values(texts).every(Boolean) && loadSum(load, 0).length <= SUM_MOST) found.push(load);
        }
    }
    return found;
}

/** The load of the `turn`-th bridge a child builds: { story, unit, dragon, each, total, most, texts }. closed: topics the class has not had yet. */
export function loadFor({ subject, grade, turn, random, closed = [] }) {
    const number = gradeNumber(grade), range = GEMS_NUMBER_WORDS.findLast((row) => row.from <= number);
    const how = NUMBER_WORDS[subject] && range ? { words: NUMBER_WORDS[subject], most: range.max } : {};
    for (const row of BUILDER_LOADS.filter((each) => each.from <= number).reverse()) {
        const open = row.looks.filter((look) => !(look.needs ?? []).some((id) => closed.includes(id)));
        for (let i = 0; i < open.length; i++) {
            const loads = loadsOf(open[(turn + i) % open.length], how);
            if (loads.length) return pick(random, loads);
        }
    }
    return loadsOf(BUILDER_LOADS[0].looks[0], {})[0];
}

/** How a load of so many pumpkins is: 'right', 'heavy' or 'light'. The most that may come along is right: fewer would always pass. */
export const judgeLoad = (load, count) => (count === load.most ? 'right' : count > load.most ? 'heavy' : 'light');

/** What so many pumpkins make the wagon hold, as the child reads it: "48 kg", "11". */
export function heldText(load, count) {
    const text = numberText(exact(load.dragon + load.each * count)); // in digits: a weight that is too much may be a number no word of the list says
    return load.unit ? `${text} ${load.unit}` : text;
}
