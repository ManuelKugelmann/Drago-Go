// Lessons about words and spelling. A script picks its own words and gives the steps in which a dragon shows it (plan.js: round); *a* is written in red. Pure.
import { PLURALS } from '../../data/german.js';
import { CAPITALS, SYLLABLES } from '../../data/german-primary.js';
import { CLAUSES, COMPARED, IN_TIME, WHICH_THAT } from '../../data/lessonWords.js';
import { ADJECTIVES, NOUNS, VERBS } from '../../data/words.js';
import { pick, shuffled } from '../../tasks/chance.js';

const PLURAL_ENDS = [
    { end: 'e', fits: /^(Hund|Tisch|Brief|Stein|Berg|Pferd|Schiff|Fisch|Weg|Tag|Freund)$/ },
    { end: 'n', fits: /^(Katze|Blume|Schule|Ente|Hose|Straße|Lampe|Tasse|Woche|Biene)$/ },
    { end: 's', fits: /^(Auto|Sofa|Zebra|Hotel|Baby|Foto|Radio|Park)$/ },
];
const plural = new Map(PLURALS.map(({ word, forms }) => [word, forms]));

/** One dog, two dogs: what comes at the end. */
export function moreThanOne(random) {
    const { end, fits } = pick(random, PLURAL_ENDS), words = shuffled(random, [...plural.keys()].filter((word) => fits.test(word))).slice(0, 3), [one, two, last] = words, row = (word) => [`ein ${word}`.replace(/^ein (?=\S*e$)/, 'eine '), `zwei ${word}*${end}*`];
    const ask = (word) => ({ line: `zwei _`, answer: plural.get(word)[0], wrong: plural.get(word).slice(1), help: 'Sag es laut. Welches Wort kennst du?' });
    return {
        key: words.join(),
        steps: [
            { say: `Aus einem werden zwei. Schau, was sich am Ende ändert.`, draw: { words: [row(one), row(two)] }, once: true },
            { say: `Welcher Buchstabe kommt hier dazu?`, draw: { words: [row(one), row(two)] }, line: `${one} + _`, answer: end, wrong: shuffled(random, ['e', 'n', 's', 'r'].filter((letter) => letter !== end)).slice(0, 2), help: 'Schau auf das rote Ende.' },
            { say: `Und bei diesem Wort: ${row(last)[0]}, zwei …?`, ...ask(last) },
        ],
        alone: ask(last),
    };
}

const THINGS = /^(der|die|das|ein|eine) \S+ (vogel|auto|baum|katze|sonne|spiel|buch|drache|hase|heft|suppe|brief|schwester|zimmer|zahn|brücke)$/; // no "freude": nothing one can point at
const CLAPPED = SYLLABLES.map(({ word, parts }) => ({ word, parts: parts.split('-') })).filter(({ parts }) => parts.length > 1);
const big = (word) => word[0].toUpperCase() + word.slice(1);
/** Nouns are written large: whoever finds the noun behind "der, die, das" knows it. */
export function largeLetter(random) {
    const [one, two] = shuffled(random, CAPITALS.filter(({ text }) => THINGS.test(text))), of = ({ text }) => { const [first, middle, noun] = text.split(' '); return { first, middle, noun }; }, a = of(one), b = of(two);
    return {
        key: one.text,
        steps: [
            { say: 'Namen für Dinge, Tiere und Menschen schreibt man groß. Sie heißen Nomen.', draw: { words: [['der *H*und', 'das *H*aus'], ['die *B*lume', 'ein *K*ind']] }, once: true },
            { say: 'Welches Wort ist hier das Ding, das Tier oder der Mensch?', draw: { words: [[one.text]] }, line: 'Nomen: _', answer: a.noun, wrong: [a.first, a.middle], help: `Lies „${a.first} ${a.middle} …“ und frag: Wer oder was?` },
            { say: 'Also bekommt es einen großen Anfang. Wie schreibt man alles richtig?', line: '_', answer: `${a.first} ${a.middle} ${big(a.noun)}`, wrong: [`${a.first} ${big(a.middle)} ${a.noun}`, `${a.first} ${big(a.middle)} ${big(a.noun)}`], help: 'Nur das Nomen wird groß. Die Wörter davor bleiben klein.' },
        ],
        alone: { line: `${b.first} ${b.middle} ${b.noun}\n_`, answer: b.noun, wrong: [b.first, b.middle], say: 'Ganz allein: Welches Wort wird groß?', help: `Lies „${b.first} ${b.middle} …“ und frag: Wer oder was?` },
    };
}

const ARTICLES = ['der', 'die', 'das'], others = (random, right) => shuffled(random, ARTICLES.filter((one) => one !== right));
/** der, die, das: heard, and still the same with a word in between. */
export function rightArticle(random) {
    const { de, article } = pick(random, NOUNS);
    return {
        key: de,
        steps: [
            { say: `Sag „${de}“ laut mit der, die und das davor. Was klingt richtig?`, line: `_ ${de}`, answer: article, wrong: others(random, article), help: 'Probier alle drei nacheinander aus.' },
            { say: 'Steht noch ein Wort dazwischen, bleibt der Begleiter derselbe.', line: `_ schöne ${de}`, answer: article, wrong: others(random, article), help: `Schau, was du eben vor „${de}“ gesetzt hast.` },
        ],
        alone: { line: `_ ${de}`, answer: article, wrong: others(random, article), help: 'Sag es laut, mit allen dreien.' },
    };
}

/** Clapping: every clap is a syllable. */
export function clapping(random) {
    const { word, parts } = pick(random, CLAPPED), many = parts.length;
    return {
        key: word,
        steps: [
            { say: 'Sprich langsam mit und klatsch bei jedem Stück. Wie oft hast du geklatscht?', line: `${parts.join(' - ')}: _`, answer: many, help: 'Zähl die Stücke zwischen den Strichen.' },
            { say: 'Jedes Stück ist eine Silbe. Wie viele Silben hat das Wort?', line: `${word}: _ Silben`, answer: many, help: 'Es sind so viele, wie du geklatscht hast.' },
        ],
        alone: { line: `${word}: _ Silben`, answer: many, help: 'Sag es langsam und klatsch mit.' },
    };
}

/** Three words: one can be done, one says how it is, one has an article. */
export function threeKinds(random) {
    const verb = pick(random, VERBS).de, how = pick(random, ADJECTIVES).de, noun = pick(random, NOUNS), words = shuffled(random, [verb, how, noun.de]), ask = (name, answer, say, help) => ({ say, line: `${name}: _`, answer, wrong: words.filter((one) => one !== answer), help }), last = pick(random, [['Verb', verb], ['Adjektiv', how], ['Nomen', noun.de]]);
    return {
        key: words.join(),
        steps: [
            { ...ask('Nomen', noun.de, 'Vor ein Nomen passt der, die oder das. Welches Wort ist es?', 'Setz „der“, „die“ oder „das“ vor jedes Wort.'), draw: { words: words.map((one) => [one]) } },
            ask('Verb', verb, 'Ein Verb sagt, was jemand tut. Welches Wort kann man tun?', 'Setz „ich kann“ davor.'),
            ask('Adjektiv', how, 'Ein Adjektiv sagt, wie etwas ist. Welches Wort ist es?', 'Setz „Es ist sehr …“ davor.'),
        ],
        alone: { say: `Und jetzt ganz allein! Was ist „${last[1]}“?`, line: `${last[1]}: _`, answer: last[0], wrong: ['Nomen', 'Verb', 'Adjektiv'].filter((one) => one !== last[0]), help: 'Passt „der, die, das“ davor, „ich kann“ oder „Es ist sehr“?' },
    };
}

/** schnell, schneller, am schnellsten */
export function moreAndMost(random) {
    const [how, more, most, one, other] = pick(random, COMPARED);
    return {
        key: how,
        steps: [
            { say: `Vergleichst du zwei, kommt hinten -er dazu.`, line: `${how}, _`, answer: more, wrong: [`mehr ${how}`, most], help: `Häng -er an „${how}“.` },
            { say: 'Ist etwas mehr, sagt man danach „als“. „Wie“ sagt man, wenn es gleich ist.', line: `${one} ${more} _ ${other}.`, answer: 'als', wrong: ['wie'], help: 'Sind die beiden gleich, oder ist es bei einem mehr?' },
            { say: 'Gewinnt etwas gegen alle, steht „am“ davor, und hinten kommt -sten.', line: `am _`, answer: most, wrong: [more, most.slice(0, -1)], help: 'Das Ende heißt -sten.' },
        ],
        alone: { line: `${one} ${more} _ ${other}.`, answer: 'als', wrong: ['wie', 'wenn'], help: 'Es ist nicht gleich, sondern mehr.' },
    };
}

/** The verb says when it happens. */
export function whenItIs(random) {
    const [now, then, later] = pick(random, IN_TIME), words = shuffled(random, [now, then, later]), ask = (answer, line, say, help) => ({ say, line, answer, wrong: words.filter((one) => one !== answer), help }), last = pick(random, [['jetzt', now], ['früher', then], ['später', later]]);
    return {
        key: now,
        steps: [
            ask(now, 'jetzt: _', 'Das Verb verrät, wann es ist. Welcher Satz sagt, was gerade jetzt passiert?', 'Setz „jetzt gerade“ davor. Wo klingt es richtig?'),
            ask(then, 'früher: _', 'Welcher Satz war früher, zum Beispiel gestern?', 'Setz „gestern“ davor.'),
            ask(later, 'später: _', 'Und welcher kommt erst noch? Dort hilft das Wort „werden“ mit.', 'Such „werde“, „wird“ oder „werden“.'),
        ],
        alone: { say: `Und jetzt ganz allein! „${last[1]}“ Wann ist das?`, line: `Es ist _.`, answer: last[0], wrong: ['jetzt', 'früher', 'später'].filter((one) => one !== last[0]), help: 'Setz „jetzt gerade“, „gestern“ oder „morgen“ davor.' },
    };
}

/** "welches" fits: das. It does not: dass. */
export function whichOrThat(random) {
    const [sentence, fits] = pick(random, WHICH_THAT), right = fits ? 'das' : 'dass';
    return {
        key: sentence,
        steps: [
            { say: 'Setz „welches“ ein und lies den Satz laut. Klingt er richtig?', line: `${sentence.replace('_', 'welches')}\n_`, answer: fits ? 'ja' : 'nein', wrong: [fits ? 'nein' : 'ja'], help: 'Würdest du das so sagen?' },
            { say: 'Passt „welches“, schreibst du „das“. Passt es nicht, schreibst du „dass“ mit ss.', line: sentence, answer: right, wrong: [fits ? 'dass' : 'das'], help: fits ? 'Eben hat „welches“ gepasst.' : 'Eben hat „welches“ nicht gepasst.' },
        ],
        alone: { line: sentence, answer: right, wrong: [fits ? 'dass' : 'das'], help: 'Mach die Probe mit „welches“.' },
    };
}

/** The comma stands before the word that begins the clause. */
export function commaBefore(random) {
    const [first, begins, rest] = pick(random, CLAUSES), whole = [...first.split(' '), begins, ...rest.split(' ')], at = whole.indexOf(begins), end = whole.at(-1), pair = (n) => `${whole[n]}, ${whole[n + 1]}`, gaps = [pair(at), pair(at - 2 < 0 ? at + 1 : at - 2)];
    return {
        key: first,
        steps: [
            { say: 'In diesem Satz stecken zwei Sätze. Welches Wort fängt den zweiten an?', line: `${whole.join(' ')}.\n_`, answer: begins, wrong: [whole[at - 1], whole[at + 1]], help: 'Such ein Wort wie weil, wenn, dass oder obwohl.' },
            { say: 'Prüf es: Im Nebensatz steht das Verb ganz am Ende. Welches Wort steht dort?', line: `… ${begins} ${rest.split(' ').slice(0, -1).join(' ')} _`, answer: end, wrong: [begins, whole[at - 1]], help: 'Lies den Satz bis zum Punkt.', once: true },
            { say: `Das Komma kommt genau vor „${begins}“. Wo steht es richtig?`, line: '… _ …', answer: `${whole[at - 1]}, ${begins}`, wrong: gaps, help: `Schau, was vor „${begins}“ steht.` },
        ],
        alone: { line: `${whole.join(' ')}.\n_`, answer: `${whole[at - 1]}, ${begins}`, wrong: gaps, help: 'Welches Wort fängt den Nebensatz an?' },
    };
}
