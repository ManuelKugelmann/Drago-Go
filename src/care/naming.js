// What a single dragon is called, told by its own number and by what is seen on it: the same dragon always has the same name. Pure.
import { COLOURED, GROWN_WORDS, KIND_WORDS, NAMING, TRAIT_WORDS } from '../data/dragonNames.js';
import { SPECIES } from '../data/dragons.js';
import { hashText, seeded } from '../dragons/random.js';

const stemOf = (word) => word.toLowerCase().replace(/(?<=.{4})(en|n|s)$/, '');

const WIDTHS = { fijlt: 0.37, crsz: 0.52, mwMW: 1 }, LARGE = 0.77, OTHERS = 0.63; // of the bold letters on the signs, against their size
const widthOf = (letter) => WIDTHS[Object.keys(WIDTHS).find((some) => some.includes(letter))] ?? (letter === letter.toLowerCase() ? OTHERS : LARGE);
/** How long a name is written, against the size of its letters. */
export const wideOf = (name) => [...name].reduce((sum, letter) => sum + widthOf(letter), 0);

/** The word joins the name of the kind: it is not said twice, and the whole is not too long to be read, or for a sign. */
export const joins = (word, name) => (word.length + name.length <= NAMING.letters || word.length <= NAMING.short) && wideOf(word + name.toLowerCase()) <= NAMING.widest && !name.toLowerCase().includes(stemOf(word));

const wordsOf = (table, look, name) => Object.entries(table).map(([trait, words]) => (words[look[trait]] ?? []).filter((word) => joins(word, name))).filter((words) => words.length);

/** Of a cap that has come in another colour. */
const OTHER_CAPS = Object.fromEntries(Object.entries(GROWN_WORDS.mushroom).map(([cap, words]) => [cap, words.filter((word) => !COLOURED.includes(word))]));

/** kind: id of its species, seed: its own number, look: what is special about it (wild.js) -> its name */
export function nameOf(kind, seed, look = {}, { shown, plain, told } = NAMING) {
    const { name } = SPECIES.find(({ id }) => id === kind), chance = seeded((seed ^ hashText('name')) >>> 0), pick = (list) => list[Math.floor(chance() * list.length)];
    if (!shown || chance() * 100 < plain) return name;
    const grown = wordsOf(look.element || look.capTint ? { ...GROWN_WORDS, mushroom: OTHER_CAPS } : GROWN_WORDS, look, name), traits = wordsOf(TRAIT_WORDS, look, name), typical = KIND_WORDS[kind].filter((word) => joins(word, name) && !(look.element && COLOURED.includes(word)));
    const lists = grown.length ? grown : traits.length && (chance() * 100 < told || !typical.length) ? traits : [typical], words = pick(lists);
    return words.length ? pick(words) + name.toLowerCase() : name;
}
