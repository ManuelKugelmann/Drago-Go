// Lessons about what words sound like and mean, for reading and listening in class 1 up to the terms of the upper classes. What they ask comes out of the tasks of the chapter, the few words that
// show how one finds it stand in src/data/lessonWords.js. A script picks its own words (plan.js: round); *a* is written in red. Pure.
import { ALSO_CALLED, IN_PLACE, MIXED_UP, OPPOSED, REGISTER_SIGNS, STYLE_SIGNS, VOWEL_CLUES, VOWEL_SWAPS, WITH_UN, WORD_PARTS } from '../../data/lessonWords.js';
import { KINDS as PRIMARY } from '../../data/tasks/german-1-4.js';
import { KINDS as LATER } from '../../data/tasks/german-5-13.js';
import { pick, shuffled } from '../../tasks/chance.js';

const several = (random, list, many) => shuffled(random, list).slice(0, many);
const two = (list) => list.slice(0, 2);

const PLAIN_START = /^(?!Sch|St|Sp|Pf|Ei|Eu|Au|Kn)[A-Z]/, SOUND_ALIKE = ['BP', 'DT', 'GKC', 'FVW', 'SZ'], LETTERS = [...'ABDFHKLMNRSTWZ'];
const otherLetters = (random, { word, word: [letter] }) => several(random, LETTERS.filter((one) => one !== letter && !ALSO_CALLED[word]?.includes(one) && !SOUND_ALIKE.some((alike) => alike.includes(one) && alike.includes(letter))), 2);
/** Classes 1 and 2: say what is there, hear how it begins, then read to the end. */
export function readToTheEnd(random) {
    const [one, last] = several(random, PRIMARY.pictureWord.items.filter(({ word, clear }) => clear && PLAIN_START.test(word)), 2), { picture, word, forms } = one;
    return {
        key: word,
        steps: [
            { say: 'Sag laut, was du siehst. Womit fängt das Wort an?', draw: { picture }, line: 'Vorne: _', answer: word[0], wrong: otherLetters(random, one), help: 'Sprich das Wort noch einmal, ganz langsam.' },
            { say: 'Lies jedes Wort bis zum Schluss. Manche sehen sich ähnlich!', line: 'Das passt: _', answer: word, wrong: two(forms.slice(1)), help: 'Fahr beim Lesen mit dem Finger mit, bis ganz nach hinten.' },
        ],
        alone: { say: 'Und jetzt ganz allein! Was siehst du?', draw: { picture: last.picture }, line: 'Das passt: _', answer: last.word, wrong: two(last.forms.slice(1)), help: 'Lies alle drei Wörter bis zum Schluss.' },
    };
}

/** Put one word after the other into the gap and look whether it is true: sentences about pictures, in any language. items: rows of a chapter; yes, no: as one says it there */
export const trying = (items, yes, no, first) => (random) => {
    const [one, last] = several(random, items, 2), { picture, text, forms: [right, ...wrong] } = one, tries = shuffled(random, [[right, yes], [wrong[0], no]]), full = (word) => text.replace('___', word);
    const look = 'Lies den Satz noch einmal. Schau dann auf das Bild.', test = ([word, is]) => ({ line: `${full(word)} _`, answer: is, wrong: [is === yes ? no : yes], help: look });
    return {
        key: text,
        steps: [
            { say: first, draw: { picture }, ...test(tries[0]) },
            { say: 'Jetzt mit einem anderen Wort. Stimmt es so?', ...test(tries[1]) },
            { say: 'Welches Wort gehört also hinein?', line: text.replace('___', '_'), answer: right, wrong: two(wrong), help: 'Setz jedes Wort in den Satz ein. Nur einmal stimmt es.' },
        ],
        alone: { say: 'Und jetzt ganz allein! Was stimmt?', draw: { picture: last.picture }, line: last.text.replace('___', '_'), answer: last.forms[0], wrong: two(last.forms.slice(1)), help: 'Setz jedes Wort in den Satz ein und schau auf das Bild.' },
    };
};
export const tryEveryWord = trying(PRIMARY.pictureSentence.items, 'ja', 'nein', 'Lies den ganzen Satz. Passt er zum Bild?');

const HEARD = PRIMARY.pictureSound.items, [BEGINS, , CLAPPED, RHYMED] = [...new Set(HEARD.map(({ asks }) => asks))];
const ALL_THREE = [...new Set(HEARD.map(({ word }) => word))].map((name) => HEARD.filter(({ word }) => word === name)).filter((items) => [BEGINS, CLAPPED, RHYMED].every((asks) => items.some((item) => item.asks === asks)));
/** Classes 1 and 2: one thing, and all there is to hear in its word: how it begins, its syllables, what rhymes with it. */
export function hearItAll(random) {
    const [one, last] = several(random, ALL_THREE, 2), { picture, word } = one[0], of = (items, asks) => items.find((item) => item.asks === asks);
    const ask = (item, line, help) => ({ line, answer: item.forms[0], wrong: two(item.forms.slice(1)), help }), slowly = 'Sprich das Wort noch einmal, ganz langsam.', rhyming = 'Sprich alle drei laut. Bei welchem klingt das Ende gleich?';
    return {
        key: word,
        steps: [
            { say: 'Sag laut, was du siehst, ganz langsam. Was hörst du zuerst?', draw: { picture }, ...ask(of(one, BEGINS), 'Vorne: _', slowly) },
            { say: 'Sag es noch einmal und klatsch mit. Wie oft klatschst du?', ...ask(of(one, CLAPPED), 'Silben: _', 'Klatsch bei jedem Stück, das du sprichst, nur einmal.') },
            { say: 'Reime klingen hinten gleich. Was reimt sich darauf?', ...ask(of(one, RHYMED), 'Reim: _', rhyming) },
        ],
        alone: { say: 'Und jetzt ganz allein! Was reimt sich darauf?', draw: { picture: last[0].picture }, ...ask(of(last, RHYMED), 'Reim: _', rhyming) },
    };
}

const VOWELS = /[aeiou]/, gapped = (word) => word.replace(VOWELS, '_');
/** Classes 1 and 2: the vowel in the middle, and what happens if it is another one. */
export function oneSoundInside(random) {
    const [one, last] = several(random, PRIMARY.vowel.items.filter(({ word, asks }) => word in VOWEL_CLUES && !asks), 2), [gap, was, now, before, none, clue] = pick(random, VOWEL_SWAPS);
    const ask = ({ word, forms: [right, ...wrong] }) => ({ line: gapped(word), answer: right, wrong: two(wrong), help: 'Zieh das Wort beim Sprechen lang. Was macht dein Mund?' });
    return {
        key: one.word,
        steps: [
            { say: 'a, e, i, o, u heißen Vokale, auch ä, ö, ü. In jedem Wort steckt mindestens einer.', draw: { words: [['L*a*mm', 'H*e*ft'], ['K*i*nn', 'Kl*o*ß'], ['D*u*ft']] }, once: true },
            { say: `${VOWEL_CLUES[one.word]}. Sprich das Wort ganz langsam. Was klingt in der Mitte?`, ...ask(one) },
            { say: `Aus „${before}“ wird ${clue}. Welcher Vokal kommt jetzt hinein?`, line: gap, answer: now, wrong: [was, none], help: 'Probier jeden aus und lies laut.' },
        ],
        alone: { say: `Und jetzt ganz allein! ${VOWEL_CLUES[last.word]}. Welcher Vokal ist es?`, ...ask(last) },
    };
}

const FRONT = /^[^aeiouäöü]+/i, endOf = (word) => word.replace(FRONT, '');
const RHYMES = PRIMARY.rhyme.items.filter(({ word, forms: [right] }) => FRONT.test(word) && endOf(word).length > 2 && right.toLowerCase().endsWith(endOf(word)));
/** Classes 1 and 2: take away the beginning, what is left sounds again in the other word. */
export function withoutTheFront(random) {
    const [one, last] = several(random, RHYMES, 2), end = endOf(one.word), front = one.word.slice(0, -end.length), help = 'Sprich alle drei laut. Bei welchem klingt das Ende gleich?';
    const ask = ({ word, forms: [right, ...wrong] }) => ({ line: `${word} – _`, answer: right, wrong: two(wrong), help });
    return {
        key: one.word,
        steps: [
            { say: 'Reimwörter klingen hinten gleich. Nur vorne sind sie anders.', draw: { words: [['M*atte*', 'R*atte*'], ['L*ohn*', 'M*ohn*']] }, once: true },
            { say: `Nimm von „${one.word}“ vorne das ${front} weg. Was bleibt?`, line: `${front} + _`, answer: end, wrong: [end.slice(1), end.slice(0, -1)], help: `Deck das ${front} mit dem Finger zu.` },
            { say: 'Welches Wort klingt hinten genauso?', ...ask(one) },
        ],
        alone: { say: 'Ganz allein: Was reimt sich darauf?', ...ask(last) },
    };
}

/** Classes 2 to 4: opposites tell about the same thing, just the other way round; and "un-" makes some. */
export function atTheOtherEnd(random) {
    const [word, opposite, about, ...others] = pick(random, OPPOSED), known = new Map(PRIMARY.opposite.items.map(({ word: one, forms }) => [one, forms])), un = pick(random, WITH_UN), last = pick(random, PRIMARY.opposite.items.filter((one) => one.word !== word && one.word !== opposite));
    return {
        key: word,
        steps: [
            { say: `Worüber sagt „${word}“ etwas?`, line: `${word}: über _`, answer: about, wrong: others, help: `Wann sagst du „${word}“? Denk dir ein Beispiel aus.` },
            { say: `Das Gegenteil sagt auch etwas über ${about}, aber genau das Umgekehrte.`, line: `${word} – _`, answer: opposite, wrong: two(known.get(word).slice(1)), help: `Nur ein Wort sagt auch etwas über ${about}. Die anderen passen nicht dazu.` },
            { say: 'Manchmal genügen zwei Buchstaben vorne, und aus dem Wort wird sein Gegenteil.', line: `_${un}`, answer: 'un', wrong: ['be', 'er'], help: 'Lies es mit jedem Anfang laut vor. Was kennst du?' },
        ],
        alone: { say: 'Ganz allein: Was ist das Gegenteil?', line: `${last.word} – _`, answer: last.forms[0], wrong: two(last.forms.slice(1)), help: 'Worüber sagt das Wort etwas? Such, was ihm gegenübersteht.' },
    };
}

const foreign = new Map(LATER.foreignWord.items.map(({ word, forms }) => [word, forms]));
/** From class 6 on: a foreign word is made of parts, and the sentence round it tells the rest. */
export function partAndPlace(random) {
    const [made, part, means] = pick(random, WORD_PARTS), [[here, sentence], [there, other]] = several(random, Object.entries(IN_PLACE), 2), ask = (word, line, help) => ({ line, answer: foreign.get(word)[0], wrong: two(foreign.get(word).slice(1)), help });
    return {
        key: `${made} ${here}`,
        steps: [
            { say: `Viele Fremdwörter haben Teile. In „${made}“ steckt „${part}“, das heißt „${means}“.`, ...ask(made, `${made}: _`, `Welche Bedeutung passt zu „${means}“?`) },
            { say: `„${sentence.replace('_', here)}“ Was könnte man dort auch sagen?`, ...ask(here, sentence, 'Setz jedes Wort ein. Bei welchem ändert sich am Sinn nichts?') },
        ],
        alone: { say: `Und jetzt ganz allein! „${other.replace('_', there)}“`, ...ask(there, other, 'Setz jedes Wort ein. Bei welchem ändert sich am Sinn nichts?') },
    };
}

const quoted = (text) => (/[„“]/.test(text) ? text : `„${text}“`);
const sorted = (kind) => (item, names, help) => ({ line: `${quoted(item.text)}\n_`, answer: item.group, wrong: names.filter((name) => name !== item.group && !item.also?.includes(name) && !kind.items.some((one) => one.text === item.text && one.group === name)).slice(0, 2), help });
const oneOf = (random, kind, group, not = null) => pick(random, kind.items.filter((item) => item.group === group && item !== not && quoted(item.text).length + group.length < 58));
const PICTURES = { // what one asks, in this order
    Vergleich: ['Frag zuerst: Steht da ein kleines „wie“? Dann werden zwei Dinge nebeneinandergestellt.', 'Das „wie“ verrät es: Etwas ist so wie etwas anderes.'],
    Personifikation: ['Kein „wie“? Dann frag: Tut hier ein Ding etwas, das sonst Menschen tun?', 'Das Ding benimmt sich, als wäre es ein Mensch.'],
    Metapher: ['Auch das nicht? Dann steht ein Wort für etwas ganz anderes, ohne „wie“.', 'Ist das wirklich so gemeint? Das Wort ist aus einem anderen Bereich geliehen.'],
};
/** From class 6 on: pictures made of words, told apart by asking in the same order each time; the metaphor from class 7 on, as in the tasks. */
export function askInOrder(random, grade) {
    const names = Object.keys(PICTURES).filter((name) => LATER.figure.items.some(({ group, from = 1 }) => group === name && from <= grade)), ask = sorted(LATER.figure), items = names.map((name) => oneOf(random, LATER.figure, name)), group = pick(random, names), last = oneOf(random, LATER.figure, group, items[names.indexOf(group)]);
    return { key: items.map(({ text }) => text).join(), steps: names.map((name, n) => ({ say: PICTURES[name][0], ...ask(items[n], names, PICTURES[name][1]) })), alone: ask(last, names, 'Frag der Reihe nach: Steht „wie“ da? Tut ein Ding etwas, das sonst Menschen tun?') };
}

/** From class 9 on: what a sentence does tells the name of the device. Three of those this class knows at a time. */
export function whatTheSentenceDoes(random, grade) {
    const kind = LATER.styleDevice, known = shuffled(random, kind.groups.filter((name) => kind.items.some(({ group, from = 1 }) => group === name && from <= grade))), names = known.slice(0, 3), ask = sorted(kind); // where one of the three fits, too, another one stands in for it
    const items = names.map((name) => oneOf(random, kind, name)), group = pick(random, names), last = oneOf(random, kind, group, items[names.indexOf(group)]);
    return { key: names.join(), steps: names.map((name, n) => ({ say: STYLE_SIGNS[name][0], ...ask(items[n], known, STYLE_SIGNS[name][1]) })), alone: ask(last, known, STYLE_SIGNS[group][1]) };
}

/** From class 10 on: where one would hear a word. */
export function whereItIsHeard(random) {
    const kind = LATER.register, names = shuffled(random, kind.groups), ask = sorted(kind), items = names.map((name) => oneOf(random, kind, name)), group = pick(random, names), last = oneOf(random, kind, group, items[names.indexOf(group)]);
    return { key: items.map(({ text }) => text).join(), steps: names.map((name, n) => ({ say: REGISTER_SIGNS[name][0], ...ask(items[n], names, REGISTER_SIGNS[name][1]) })), alone: ask(last, names, REGISTER_SIGNS[group][1]) };
}

/** From class 9 on: two terms that are easily mixed up, and the one sign that tells them apart. */
export function theOneSign(random, grade) {
    const { sign, two: [a, b] } = pick(random, MIXED_UP.filter(({ from }) => from <= grade)), table = { words: [a, b].map(([name, mark]) => [name, `*${mark}*`]) }, ask = ([name, , examples], n) => ({ line: `${examples[n]}\n_`, answer: name, wrong: [name === a[0] ? b[0] : a[0]], help: 'Schau auf die roten Wörter. Welches passt zu diesem Beispiel?', helped: table }), [first, second] = shuffled(random, [a, b]);
    return {
        key: a[0],
        steps: [
            { say: 'Diese beiden verwechselt man leicht. Ein Merkmal genügt, um sie zu trennen.', draw: table },
            { say: sign, ...ask(first, 0) },
            { say: 'Und dieses Beispiel? Schau wieder auf das Merkmal.', ...ask(second, 0) },
        ],
        alone: { say: `Und jetzt ganz allein! ${sign}`, ...ask(pick(random, [a, b]), 1) },
    };
}

const LINKS = ['um', 'ohne', 'statt', 'anstatt'], commas = (rule, fits = () => true) => LATER.comma.items.filter((item) => item.rule === rule && fits(item));
const commaTask = ({ text, forms: [right, ...wrong] }, help) => ({ line: `${text}\n_`, answer: right, wrong: two(wrong), help });
const upTo = (grade) => ({ from = 1, to = 13 }) => from <= grade && grade <= to;
/** From class 7 on: um, ohne, statt … zu */
export function beforeTheLink(random, grade) {
    const [one, last] = several(random, commas('group', (item) => upTo(grade)(item) && LINKS.includes(item.forms[0].split(', ')[1])), 2), link = one.forms[0].split(', ')[1];
    return {
        key: one.text,
        steps: [
            { say: 'Um, ohne, statt, anstatt … und dann „zu“: Diese Gruppe braucht ein Komma. Was leitet sie hier ein?', line: `${one.text}\n_`, answer: link, wrong: two(LINKS.filter((word) => word !== link && !word.includes(link) && !link.includes(word))), help: 'Such das Wort mitten im Satz.' },
            { say: 'Das Komma steht genau davor. Wo also?', ...commaTask(one, 'Wo beginnt die Gruppe mit „zu“?') },
        ],
        alone: commaTask(last, 'Such um, ohne, statt oder anstatt.'),
    };
}

/** From class 7 on: something added afterwards; the sentence is whole without it. */
export function leaveItOut(random, grade) {
    const [one, last] = several(random, commas('addition', upTo(grade)), 2), [before] = one.forms[0].split(', '), at = one.text.indexOf(`${before} `) + before.length, whole = `${one.text.slice(0, at)}.`, added = one.text.slice(at + 1);
    return {
        key: one.text,
        steps: [
            { say: 'Hinten steht noch eine Erklärung. Welcher Satz bleibt übrig, wenn du sie weglässt?', line: `${one.text}\n_`, answer: whole, wrong: [added], help: 'Such den Teil, der auch allein ein ganzer Satz ist.' },
            { say: 'Vor so einem Nachtrag steht ein Komma. Wo kommt es hin?', ...commaTask(one, 'Wo hört der kurze Satz auf?') },
        ],
        alone: commaTask(last, 'Such die Erklärung am Ende. Das Komma steht direkt davor.'),
    };
}

/** From class 8 on: a clause in front; where its verb ends it, the main clause begins with its own. */
export function whereVerbsMeet(random, grade) {
    const [one, last] = several(random, commas('whoClause', upTo(grade)), 2), words = one.text.replace(/\.$/, '').split(' '), [end, next] = one.forms[0].split(', ');
    return {
        key: one.text,
        steps: [
            { say: 'Dieser Satz beginnt mit einem Nebensatz. Sein Verb steht ganz hinten. Welches ist es?', line: `${one.text}\n_`, answer: end, wrong: [next, words[0]], help: 'Lies nur den ersten Teil. Womit hört er auf?' },
            { say: 'Gleich danach kommt das Verb des Hauptsatzes. Zwischen den beiden Verben steht das Komma.', ...commaTask(one, 'Wo stoßen die beiden Verben zusammen?') },
        ],
        alone: commaTask(last, 'Wo stehen zwei Verben direkt nebeneinander?'),
    };
}
