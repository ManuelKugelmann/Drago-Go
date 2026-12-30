// Lessons about using the language: idioms, proverbs, relative clauses, attributes, writing apart or together, arguments, kinds of text. A script picks its own rows and gives the steps in which a dragon shows it (plan.js: round); *a* is written in red. Pure.
import { DOING, JOINED, LEARNED, SCENES, SIGNS, TURNED } from '../../data/lessonUsage.js';
import { ARGUMENT_NAMES, MATTERS } from '../../data/german-usage.js';
import { integer, pick, shuffled } from '../../tasks/chance.js';

const without = (random, all, right) => shuffled(random, all.filter((one) => one !== right)).slice(0, 2);
const WIDE = 25; // letters of a row
/** What is asked about stands on the page, in rows, so it is still there when the dragon gives a tip. */
function onPage(text) {
    const rows = [];
    for (const word of text.split(' ')) if (rows.length && `${rows.at(-1)} ${word}`.length <= WIDE) rows[rows.length - 1] += ` ${word}`; else rows.push(word);
    return { words: rows.map((row) => [row]) };
}
const PICTURES = SCENES.map(([, , , , picture]) => picture);

/** From what happens to the picture for it; alone the other way round. */
export function pictureOfWords(random) {
    const [scene, asked, meant, wrong, picture, look] = pick(random, SCENES);
    return {
        key: picture,
        steps: [
            { say: 'Eine Redewendung ist ein Bild aus Worten. Wörtlich stimmt sie nicht.', draw: { words: [['*Hals über Kopf*'], ['heißt: sehr eilig']] }, once: true },
            { say: `Sieh dir das an: ${asked}`, draw: onPage(scene), line: '_', answer: meant, wrong, help: 'Stell dir vor, du bist dabei.' },
            { say: 'Dafür gibt es ein Bild aus Worten. Welches?', line: '_', answer: picture, wrong: without(random, PICTURES, picture), help: look },
        ],
        alone: { say: 'Ganz allein: Was heißt das?', line: `${picture}:\n_`, answer: meant, wrong, help: 'Wörtlich stimmt es nicht. Wann sagt jemand so etwas?' },
    };
}

const SAYINGS = LEARNED.map(([, , , , saying]) => saying), MEANT = LEARNED.map(([, , lesson]) => lesson);
/** Something happens, somebody learns from it, and there is an old sentence for just that. */
export function oldAdvice(random) {
    const [[scene, asked, lesson, wrong, saying, look], [, , other, , last]] = shuffled(random, LEARNED);
    return {
        key: saying,
        steps: [
            { say: 'Ein Sprichwort ist ein fester Satz, den viele kennen. Es steckt eine Lehre darin.', draw: { words: [['*Aller Anfang ist schwer.*'], ['bedeutet: Neues fällt schwer.']] }, once: true },
            { say: `Lies, was da passiert ist. ${asked}`, draw: onPage(scene), line: '_', answer: lesson, wrong, help: 'Stell dir vor, du bist dabei. Was würdest du sagen?' },
            { say: 'Dazu gibt es ein Sprichwort. Welches passt?', line: '_', answer: saying, wrong: without(random, SAYINGS, saying), help: look },
        ],
        alone: { say: 'Ganz allein: Was bedeutet dieses Sprichwort?', draw: onPage(last), line: 'Es bedeutet: _', answer: other, wrong: without(random, MEANT, other), help: 'Wann sagt jemand so etwas?' },
    };
}

/** Two sentences with the same noun become one: what stood before the noun leads the clause. */
export function twoIntoOne(random) {
    const [first, second, noun, line, answer, wrong] = pick(random, JOINED), [before, after] = second.split(noun);
    return {
        key: second,
        steps: [
            { say: 'Ein Relativsatz erklärt ein Nomen genauer. So wird aus zwei Sätzen einer.', draw: { words: [['Der Hund bellt.'], ['Der Hund ist klein.'], ['Der Hund, *der* bellt, ist klein.']] }, once: true },
            { say: `Welches Wort steht im zweiten Satz vor „${noun}“?`, draw: { words: [[first], [`${before}*${noun}*${after}`]] }, line: `vor „${noun}“: _`, answer, wrong, help: 'Lies es noch einmal: Was steht links vom roten Wort?' },
            { say: `Genau das führt den Nebensatz an, und das zweite „${noun}“ fällt weg.`, line, answer, wrong, help: `Was stand gerade vor „${noun}“?` },
        ],
        alone: { line, answer, wrong, help: `Mach zwei Sätze daraus. Was steht im zweiten vor „${noun}“?` },
    };
}

/** Noun and verb stay two words, until something before them makes one noun of them. */
export function apartOrTogether(random) {
    const [noun, verb, apart, asNoun] = pick(random, DOING), forms = [`${noun} ${verb}`, `${noun}${verb}`, `${noun.toLowerCase()}${verb}`];
    const ask = (which, line) => ({ line, answer: forms[which], wrong: forms.filter((_, i) => i !== which), help: 'Steht „das“, „beim“ oder „zum“ davor? Dann ist es ein Nomen.' });
    return {
        key: noun,
        steps: [
            { say: 'Nomen und Verb bleiben meist zwei Wörter. Erst als Nomen wachsen sie zusammen.', draw: { words: [['Ich will *Eis essen*.'], ['*Beim Eisessen* kleckert er.']] }, once: true },
            { say: 'Hier steht kein Begleiter davor. Wie schreibt man es?', ...ask(0, apart) },
            { say: `Und nach „${asNoun.split(' ')[0]}“? Da wird ein Nomen daraus.`, ...ask(1, asNoun) },
        ],
        alone: { say: 'Ganz allein: Wie schreibt man es hier?', ...pick(random, [() => ask(0, apart), () => ask(1, asNoun)])() },
    };
}

const ASKS = ['Sagt da jemand, was er meint?', 'Beantwortet das die Frage: Warum?', 'Wird da von einem einzelnen Fall erzählt?'];
/** What somebody thinks, why, and one case of it: always about the same matter. */
export function claimReasonCase(random) {
    const matter = pick(random, MATTERS), ask = (which) => ({ line: '_', answer: ARGUMENT_NAMES[which], wrong: without(random, ARGUMENT_NAMES, ARGUMENT_NAMES[which]), help: ASKS[which] }), last = integer(random, 0, 2);
    const says = ['Das hat jemand gesagt. Was ist das?', 'Es geht weiter. Was ist das jetzt?', 'Und was kommt zum Schluss?'];
    return {
        key: matter[0],
        steps: [
            { say: 'Wer überzeugen will, braucht drei Dinge.', draw: { words: [['*Behauptung*', 'was ich meine'], ['*Begründung*', 'warum das so ist'], ['*Beispiel*', 'ein Fall dazu']] }, once: true },
            ...matter.map((text, i) => ({ say: says[i], draw: onPage(text), ...ask(i) })),
        ],
        alone: { say: 'Ganz allein: Was ist das?', draw: onPage(matter[last]), ...ask(last) },
    };
}

const KINDS = SIGNS.map(([kind]) => kind), GIVEAWAYS = SIGNS.map(([, sign]) => sign);
/** What gives a text away, and what it is called. */
export function whatGivesItAway(random) {
    const [kind, sign, look, texts, too] = pick(random, SIGNS), [text, other] = shuffled(random, texts), named = { line: 'Textsorte: _', answer: kind, wrong: without(random, KINDS, kind), help: look };
    return {
        key: kind,
        steps: [
            { say: 'Jede Textsorte hat etwas, woran man sie erkennt.', draw: { words: SIGNS.map(([name, what]) => [`*${name}*`, what]) }, once: true },
            { say: 'Lies das. Was fällt dir auf?', draw: onPage(text), line: 'Da ist: _', answer: sign, wrong: without(random, GIVEAWAYS.filter((one) => one !== too), sign), help: look },
            { say: 'Und welche Textsorte ist das also?', ...named },
        ],
        alone: { say: 'Ganz allein: Welche Textsorte ist das?', draw: onPage(other), ...named },
    };
}

/** The sentence is turned round: what stays beside its noun is the attribute, what can go alone is a part of the sentence. */
export function staysBeside(random) {
    const [[given, turned, which, noun, attribute, alone, verb], [other, , , beside, right, goes, does]] = shuffled(random, TURNED);
    return {
        key: given,
        steps: [
            { say: `Ein Attribut beschreibt ein Nomen genauer. ${which} ist hier gemeint?`, draw: { words: [[given]] }, line: `gehört zu „${noun}“: _`, answer: attribute, wrong: [alone, verb], help: `Frag: „${which}?“ Welcher Teil gibt die Antwort?` },
            { say: `Mach die Probe und stell den Satz um. Was ist mit „${noun}“ mitgewandert?`, draw: { words: [[given], [turned]] }, line: 'mitgewandert: _', answer: attribute, wrong: [alone], help: `Such „${noun}“ im neuen Satz. Was steht wieder daneben?` },
            { say: 'Und was steht jetzt ganz allein vorne?', line: 'allein vorne: _', answer: alone, wrong: [attribute], help: 'Lies den unteren Satz bis zum Verb.' },
            { say: 'Was allein wandern kann, ist ein Satzglied. Was beim Nomen bleibt, ist ein Attribut.', line: `„${alone}“: _`, answer: 'Satzglied', wrong: ['Attribut'], help: 'Konnte es allein wandern?' },
        ],
        alone: { say: 'Und jetzt ganz allein! Welches ist das Attribut?', draw: { words: [[other]] }, line: 'Attribut: _', answer: right, wrong: [goes, does], help: `Stell den Satz in Gedanken um. Was bleibt bei „${beside}“?` },
    };
}
