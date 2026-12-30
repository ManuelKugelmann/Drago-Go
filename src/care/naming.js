// What a single dragon is called, told by its own number and by what is seen on it, once it is put together (dragons/kinds.js): the same dragon always has the same name. Pure.
import { COATS } from '../data/dragonElements.js';
import { COLOURED, GROWN_WORDS, KIND_WORDS, LAND_WORDS, NOT_SAID, PLAIN, SEEN_WORDS, TRAIT_WORDS } from '../data/dragonNames.js';
import { SPECIES } from '../data/dragons.js';
import { asPainted } from '../dragons/kinds.js';
import { hashText, seeded } from '../dragons/random.js';

const stemOf = (word) => word.toLowerCase().replace(/(?<=.{4})(en|n|s)$/, '');

const WIDTHS = { il: 0.32, fjt: 0.37, crsz: 0.48, aegovxyäö: 0.55, w: 0.78, GHKOQÖ: 0.85, m: 0.9, MW: 1.05 }, LARGE = 0.77, OTHERS = 0.61; // of the bold letters on the signs, against their size, in whatever serif a phone has
const widthOf = (letter) => WIDTHS[Object.keys(WIDTHS).find((some) => some.includes(letter))] ?? (letter === letter.toLowerCase() ? OTHERS : LARGE);
/** How long a name is written, against the size of its letters. */
export const wideOf = (name) => [...name].reduce((sum, letter) => sum + widthOf(letter), 0);

const KINDS = SPECIES.map(({ name }) => name), WIDEST = Math.max(...KINDS.map(wideOf)), TRIES = 12;

/** Both halves make one good word: nothing is said twice, no letter stands three times in a row and no vowel twice where they join, it is no other kind, no teasing, and no wider than the widest kind, so it goes on every sign. */
export const joins = (first, last) => {
    const name = first + last;
    return !/(.)\1\1/i.test(name) && !(first.at(-1) === last[0] && /^[aeiou]/.test(last)) && !last.includes(stemOf(first)) && !first.toLowerCase().includes(last) && !KINDS.includes(name) && !NOT_SAID.includes(name) && wideOf(name) <= WIDEST;
};

const wordsOf = (table, look) => Object.entries(table).map(([trait, words]) => words[look[trait]] ?? []).filter((words) => words.length);

/** Of a cap that has come in another colour. */
const OTHER_CAPS = Object.fromEntries(Object.entries(GROWN_WORDS.mushroom).map(([cap, words]) => [cap, words.filter((word) => !COLOURED.includes(word))]));

/** kind: id of its species, seed: its own number, look: what is special about it (wild.js) -> its name */
export function nameOf(kind, seed, look) {
    const { name, category } = SPECIES.find(({ id }) => id === kind), { first, last, own } = KIND_WORDS[kind], chance = seeded((seed ^ hashText('name')) >>> 0), pick = (list) => list[Math.floor(chance() * list.length)];
    if (chance() * 100 < PLAIN) return name;
    const worn = asPainted({ species: kind, look }).look ?? {}, usual = asPainted({ species: kind }).look?.element, strange = worn.element !== usual || COATS.includes(worn.style), grown = wordsOf(strange || worn.capTint ? { ...GROWN_WORDS, mushroom: OTHER_CAPS } : GROWN_WORDS, worn), told = grown.length ? grown : wordsOf(TRAIT_WORDS, worn), seen = wordsOf(SEEN_WORDS, worn);
    const typical = strange ? own.filter((word) => !COLOURED.includes(word)) : own;
    const ways = [() => [pick(typical), last], ...(told.length ? [() => [pick(pick(told)), last]] : []), ...(seen.length ? [() => [chance() < 0.5 ? first : pick(LAND_WORDS[category]), pick(pick(seen))]] : [])];
    for (let i = 0; i < TRIES; i++) { const halves = pick(ways)(); if (joins(...halves)) return halves.join(''); }
    return name;
}
