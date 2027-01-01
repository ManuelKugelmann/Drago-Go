// Lessons about words and spelling. A script picks its own words and gives the steps in which a dragon shows it (plan.js: round); *a* is written in red. Pure.
import { PLURALS } from '../../data/german.js';
import { CAPITALS, CAPITALS_WITHIN, SYLLABLES } from '../../data/german-primary.js';
import { CASES, CLAUSES, COMPARED, DONE_TO, IN_TIME, PARTS, PERSONS, TOGETHER, WHICH_THAT } from '../../data/lessonWords.js';
import { ADJECTIVES, ARTICLE_NOUNS, NOUNS, VERBS } from '../../data/words.js';
import { integer, pick, shuffled } from '../../tasks/chance.js';

const PLURAL_ENDS = [
    { end: 'e', fits: /^(Hund|Tisch|Brief|Stein|Berg|Pferd|Schiff|Fisch|Weg|Tag|Freund)$/ },
    { end: 'n', fits: /^(Katze|Blume|Schule|Ente|Hose|Straße|Lampe|Tasse|Woche|Biene)$/ },
    { end: 's', fits: /^(Auto|Sofa|Zebra|Hotel|Baby|Foto|Radio|Park)$/ },
];
const plural = new Map(PLURALS.map(({ word, forms }) => [word, forms]));

/** One dog, two dogs: what comes at the end. */
export function moreThanOne(random) {
    const { end, fits } = pick(random, PLURAL_ENDS), words = shuffled(random, [...plural.keys()].filter((word) => fits.test(word))).slice(0, 3), [one, two, last] = words, row = (word) => [`ein ${word}`.replace(/^ein (?=\S*e$)/, 'eine '), `zwei ${word}*${end}*`];
    const asked = (word) => `${row(word)[0]}, zwei …?`, ask = (word) => ({ line: `zwei _`, answer: plural.get(word)[0], wrong: plural.get(word).slice(1), help: 'Sag es laut. Welches Wort kennst du?' });
    return {
        key: words.join(),
        steps: [
            { say: `Aus einem werden zwei. Schau, was sich am Ende ändert.`, draw: { words: [row(one), row(two)] }, once: true },
            { say: `Welcher Buchstabe kommt hier dazu?`, draw: { words: [row(one), row(two)] }, line: `${one} + _`, answer: end, wrong: shuffled(random, ['e', 'n', 's', 'r'].filter((letter) => letter !== end)).slice(0, 2), help: 'Schau auf das rote Ende.' },
            { say: `Und bei diesem Wort: ${asked(last)}`, ...ask(last) },
        ],
        alone: { say: `Und jetzt ganz allein: ${asked(last)}`, ...ask(last) },
    };
}

const THINGS = /^(der|die|das|ein|eine) \S+ (vogel|auto|baum|katze|sonne|spiel|buch|drache|hase|heft|suppe|brief|schwester|zimmer|zahn|brücke)$/; // no "freude": nothing one can point at
const AMIDST = CAPITALS_WITHIN.filter(({ text, rule }) => rule === 'capitalAnywhere' && /^(der|die|das|den|ein|eine|einen|mein|dein|unsere) /.test(text)); // not always the last word
const CLAPPED = SYLLABLES.map(({ word, parts }) => ({ word, parts: parts.split('-') })).filter(({ parts }) => parts.length > 1);
const big = (word) => word[0].toUpperCase() + word.slice(1);
const LARGE = { words: [['der *H*und', 'das *H*aus'], ['die *B*lume', 'ein *K*ind']] };
/** Nouns are written large: whoever finds the noun behind "der, die, das" knows it. */
export function largeLetter(random) {
    const one = pick(random, CAPITALS.filter(({ text }) => THINGS.test(text))), { text, forms: [noun, ...others] } = pick(random, AMIDST), [first, middle, last] = one.text.split(' '), a = { first, middle, noun: last };
    return {
        key: one.text,
        steps: [
            { say: 'Nomen schreibt man groß: Dinge, Tiere, Menschen, auch Gefühle wie die Angst.', draw: LARGE, once: true },
            { say: 'Welches Wort ist hier das Nomen?', draw: { words: [[one.text]] }, line: 'Nomen: _', answer: a.noun, wrong: [a.first, a.middle], help: `Lies „${a.first} ${a.middle} …“ und frag: Wer oder was?` },
            { say: 'Also bekommt es einen großen Anfangsbuchstaben. Wie ist alles richtig geschrieben?', line: '_', answer: `${a.first} ${a.middle} ${big(a.noun)}`, wrong: [`${a.first} ${big(a.middle)} ${a.noun}`, `${a.first} ${big(a.middle)} ${big(a.noun)}`], help: 'Nur das Nomen wird groß. Die Wörter davor bleiben klein.' },
        ],
        alone: { line: `… ${text} …\n_`, answer: big(noun), wrong: others.map(big), say: 'Ganz allein: Welches Wort wird groß?', help: 'Es ist nicht immer das letzte. Frag: Wer oder was?', helped: LARGE },
    };
}

const ARTICLES = ['der', 'die', 'das'], others = (random, right) => shuffled(random, ARTICLES.filter((one) => one !== right));
/** der, die, das: heard, and still the same with a word in between. */
export function rightArticle(random) {
    const { de, article } = pick(random, ARTICLE_NOUNS); // none whose plural sounds the same: "die Kuchen" is right, too
    return {
        key: de,
        steps: [
            { say: `Sag „${de}“ laut mit der, die und das davor. Was klingt richtig?`, line: `_ ${de}`, answer: article, wrong: others(random, article), help: 'Probier alle drei nacheinander aus.' },
            { say: '„Der“, „die“ und „das“ sind Artikel. Auch mit einem Wort dazwischen bleiben sie gleich.', line: `_ neue ${de}`, answer: article, wrong: others(random, article), help: `Schau, was du eben vor „${de}“ gesetzt hast.` },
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
            { say: 'Sprich langsam mit und klatsch bei jedem Stück. Wie oft hast du geklatscht?', line: `${parts.join(' - ')}: _`, answer: many, help: 'Die Striche trennen die Stücke. Zähl alle Stücke.' },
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
            { ...ask('Nomen', noun.de, 'Ein Nomen wird großgeschrieben, und der, die oder das passt davor. Welches ist es?', 'Schau auf den Anfang: Ist er groß? Und passt „der“, „die“ oder „das“ davor?'), draw: { words: words.map((one) => [one]) } },
            ask('Verb', verb, 'Ein Verb sagt, was jemand tut oder was geschieht. Welches Wort ist es?', 'Setz „ich kann“ davor.'),
            ask('Adjektiv', how, 'Ein Adjektiv sagt, wie etwas ist. Welches Wort ist es?', 'Setz es zwischen „das“ und „Ding“. Dann endet es auf -e.'),
        ],
        alone: { say: `Und jetzt ganz allein! Was ist „${last[1]}“?`, line: `${last[1]}: _`, answer: last[0], wrong: ['Nomen', 'Verb', 'Adjektiv'].filter((one) => one !== last[0]), help: 'Passt „der, die, das“ davor? Oder „ich kann“? Oder passt es zwischen „das“ und „Ding“?' },
    };
}

/** schnell, schneller, am schnellsten */
export function moreAndMost(random) {
    const [how, more, most, one, other] = pick(random, COMPARED);
    return {
        key: how,
        steps: [
            { say: 'Vergleichst du zwei, die verschieden sind, kommt hinten -er dazu.', line: `${how}, _`, answer: more, wrong: [`mehr ${how}`, most], help: `Häng -er an „${how}“.` },
            { say: 'Sind zwei verschieden, steht nach der -er-Form „als“. Sind sie gleich, steht „wie“.', line: `${one} ${more} _ ${other}.`, answer: 'als', wrong: ['wie'], help: 'Sind die beiden gleich, oder gibt es einen Unterschied?' },
            { say: 'Gewinnt etwas gegen alle, steht „am“ davor, und hinten kommt -sten oder -esten.', line: `am _`, answer: most, wrong: [more, most.slice(0, -1)], help: 'Das Ende heißt -sten oder -esten.' },
        ],
        alone: { line: `${one} ${more} _ ${other}.`, answer: 'als', wrong: ['wie', 'wenn'], help: 'Sind die beiden gleich, oder gibt es einen Unterschied?' },
    };
}

/** The verb says when it happens. */
export function whenItIs(random) {
    const [now, then, later] = pick(random, IN_TIME), words = shuffled(random, [now, then, later]), ask = (answer, line, say, help) => ({ say, line, answer, wrong: words.filter((one) => one !== answer), help }), last = pick(random, [['jetzt', now], ['früher', then], ['später', later]]);
    return {
        key: now,
        steps: [
            ask(now, 'jetzt: _', 'Das Verb verrät, wann es ist. Welcher Satz sagt, was gerade jetzt passiert?', 'Setz „jetzt gerade“ davor. Wo klingt es richtig?'),
            ask(then, 'früher: _', 'Welcher Satz erzählt von früher, zum Beispiel von gestern?', 'Fang jeden Satz mit „gestern“ an. Welcher klingt richtig?'),
            ask(later, 'später: _', 'Und welcher erzählt, was erst noch kommt? Dort hilft das Wort „werden“ mit.', 'Such „werde“, „wird“ oder „werden“.'),
        ],
        alone: { given: `„${last[1]}“`, say: 'Und jetzt ganz allein! Wann ist das?', line: 'Zeit: _', answer: last[0], wrong: ['jetzt', 'früher', 'später'].filter((one) => one !== last[0]), help: 'Klingt es mit „gestern“ richtig? Steht „werde“ oder „wird“ da? Oder passt „jetzt gerade“?' },
    };
}

/** "welches" fits: das. It does not: dass. */
export function whichOrThat(random) {
    const [sentence, fits] = pick(random, WHICH_THAT), right = fits ? 'das' : 'dass';
    return {
        key: sentence,
        steps: [
            { say: 'Hier steht „welches“ in der Lücke. Lies den Satz laut. Klingt er richtig?', line: `${sentence.replace('_', 'welches')}\n_`, answer: fits ? 'ja' : 'nein', wrong: [fits ? 'nein' : 'ja'], help: 'Altmodisch darf es klingen. Aber ist der Satz richtig gebaut?' },
            { say: 'Passt „welches“ oder „dieses“, schreibst du „das“. Passt keins, schreibst du „dass“ mit ss.', line: sentence, answer: right, wrong: [fits ? 'dass' : 'das'], help: fits ? 'Eben hat „welches“ gepasst.' : 'Eben hat „welches“ nicht gepasst.' },
        ],
        alone: { line: sentence, answer: right, wrong: [fits ? 'dass' : 'das'], help: 'Mach die Probe mit „welches“ und „dieses“.' },
    };
}

/** The comma stands before the word that begins the clause. */
export function commaBefore(random) {
    const [first, begins, rest] = pick(random, CLAUSES), whole = [...first.split(' '), begins, ...rest.split(' ')], at = whole.indexOf(begins), end = whole.at(-1), pair = (n) => `${whole[n]}, ${whole[n + 1]}`, gaps = [pair(at), pair(at - 2 < 0 ? at + 1 : at - 2)];
    return {
        key: first,
        steps: [
            { say: 'In diesem Satz stecken zwei Sätze. Welches Wort fängt den zweiten an?', line: `${whole.join(' ')}.\n_`, answer: begins, wrong: [whole[at - 1], whole[at + 1]], help: 'Bis wohin ist es schon ein ganzer Satz? Das Wort danach suchst du.' },
            { say: 'Prüf es: Im Nebensatz steht das Verb ganz am Ende. Welches Wort steht dort?', line: `… ${begins} ${rest.split(' ').slice(0, -1).join(' ')} _`, answer: end, wrong: [begins, whole[at - 1]], help: 'Lies den Satz bis zum Punkt.', once: true },
            { say: 'Das Komma steht vor dem Wort, das den Nebensatz anfängt. Wo ist das hier?', line: '… _ …', answer: `${whole[at - 1]}, ${begins}`, wrong: gaps, help: `Schau, was vor „${begins}“ steht.` },
        ],
        alone: { line: `${whole.join(' ')}.\n_`, answer: `${whole[at - 1]}, ${begins}`, wrong: gaps, help: 'Welches Wort fängt den Nebensatz an?' },
    };
}

const WHO = [['ich', 1, '-e'], ['du', 2, '-st'], ['er', 3, '-t']];
/** ich, du, er: the end of the verb says who does it. */
export function whoDoesIt(random) {
    const verb = pick(random, PERSONS), [infinitive, , , , rest] = verb, ask = ([who, at, end]) => ({ line: `${who} _ ${rest}`, answer: verb[at], wrong: WHO.filter(([, other]) => other !== at).map(([, other]) => verb[other]), help: `Bei „${who}“ endet es auf ${end}.` });
    const last = pick(random, WHO);
    return {
        key: infinitive,
        steps: [
            { say: 'Die Endung des Verbs verrät, wer es tut. Schau auf die roten Buchstaben.', draw: { words: [['ich spiel*e*', 'wir spiel*en*'], ['du spiel*st*', 'ihr spiel*t*'], ['er, sie, es spiel*t*', 'sie alle spiel*en*']] }, once: true },
            { say: `Wie heißt „${infinitive}“ bei „ich“?`, ...ask(WHO[0]) },
            { say: 'Und bei „du“?', ...ask(WHO[1]) },
            { say: 'Bei „er“, „sie“ und „es“ ist das Ende gleich.', ...ask(WHO[2]) },
        ],
        alone: { ...ask(last), help: 'Die Endung verrät, wer es tut. Bei wem steht welche?' },
    };
}

/** Two nouns in one: what stands between them, and which of them says what it is. */
export function twoInOne(random) {
    const [one, two, article, word, wrong] = pick(random, TOGETHER), others = ['der', 'die', 'das'].filter((other) => other !== article);
    return {
        key: word,
        steps: [
            { say: 'Aus zwei Nomen wird eins. Manchmal kommt etwas dazwischen, manchmal fällt etwas weg.', draw: { words: [['Affe + Haus', 'Affe*n*haus'], ['Wolle + Mütze', 'Wollmütze']] }, once: true },
            { say: `Wie heißt das Wort aus „${one}“ und „${two}“?`, line: `${one} + ${two} = _`, answer: word, wrong: [wrong], help: 'Sag beide laut. Welches kennst du?' },
            { say: `Das hintere Wort sagt, was es ist. Was ist also „${word}“?`, line: `${article === 'die' ? 'Eine' : 'Ein'} ${word} ist ${article === 'die' ? 'eine' : 'ein'} _.`, answer: two, wrong: [one], help: 'Schau auf das Ende des Wortes.' },
            { say: 'Darum richtet sich auch der Artikel nach dem hinteren Wort.', line: `_ ${word}`, answer: article, wrong: others, help: `Sag alle drei laut vor „${two}“.` },
        ],
        alone: { line: `${one} + ${two} = _`, answer: word, wrong: [wrong], help: 'Sag beide laut. Welches kennst du?' },
    };
}

const CASE_ROWS = [['Nominativ: wer?', 'der, die, das'], ['Genitiv: wessen?', 'des, der, des'], ['Dativ: wem?', 'dem, der, dem'], ['Akkusativ: wen?', 'den, die, das']];
const QUESTIONS = { Nominativ: 'Wer oder was?', Genitiv: 'Wessen?', Dativ: 'Wem?', Akkusativ: 'Wen oder was?' };
/** The question first, then the case, then the word. */
export function askForIt(random) {
    const [sentence, answer, wrong, name] = pick(random, CASES), others = shuffled(random, Object.keys(QUESTIONS).filter((one) => one !== name)).slice(0, 2);
    return {
        key: sentence,
        steps: [
            { say: 'Frag nach dem Satzteil mit der Lücke. Welche Frage passt?', line: `${sentence.replace('_', '…')}\n_`, answer: QUESTIONS[name], wrong: others.map((one) => QUESTIONS[one]), help: 'Lass die Lücke und das Nomen dahinter weg. Mit welcher Frage fragst du danach?' },
            { say: 'Jede Frage gehört zu einem Fall. Welcher ist es hier?', draw: { words: CASE_ROWS }, line: 'Fall: _', answer: name, wrong: others, help: 'Such deine Frage in der Tabelle.' },
            { say: 'Rechts in der Zeile stehen der, die und das in diesem Fall. Welches passt?', line: sentence, answer, wrong, help: 'Bleib in der Zeile mit deinem Fall. Welchen Artikel hat das Nomen sonst?' },
        ],
        alone: { line: sentence, answer, wrong, help: 'Frag erst: wer, wessen, wem oder wen?' },
    };
}

/** Who does it, what is done, and where or when. */
export function threeParts(random) {
    const [who, does, last, name] = pick(random, PARTS), all = [who, does, last], line = `${all.join(' ')}.`, ask = (at) => ({ answer: all[at], wrong: all.filter((_, other) => other !== at) }), names = ['Subjekt', 'Prädikat', name], at = integer(random, 0, 2), small = who.includes(' ') ? who[0].toLowerCase() + who.slice(1) : who;
    return {
        key: line,
        steps: [
            { say: 'Frag: Wer oder was tut etwas? Das ist das Subjekt.', line: `${line}\nSubjekt: _`, ...ask(0), help: `Frag: Wer oder was ${does}?` },
            { say: 'Frag: Was geschieht? Das Verb im Satz heißt Prädikat.', line: 'Prädikat: _', ...ask(1), help: 'Setz den Satz in die Vergangenheit. Welches Wort ändert sich?' },
            { say: name === 'Ortsangabe' ? 'Frag: Wo? Darauf antwortet die Ortsangabe.' : 'Frag: Wann? Darauf antwortet die Zeitangabe.', line: `${name}: _`, ...ask(2), help: `Frag: ${name === 'Ortsangabe' ? 'Wo' : 'Wann'} ${does} ${small}?` },
        ],
        alone: { say: `Und jetzt ganz allein! Was ist „${all[at]}“?`, line: `${line}\n_`, answer: names[at], wrong: names.filter((one) => one !== names[at]), help: 'Frag: Wer tut es? Was geschieht? Und wo oder wann?' },
    };
}

/** What is done comes first, and "werden" helps. */
export function itIsDone(random) {
    const [doer, done, thing, form, many] = pick(random, DONE_TO), [now, then] = many ? ['werden', 'wurden'] : ['wird', 'wurde'], small = thing[0].toLowerCase() + thing.slice(1), object = small.replace(/^der /, 'den ');
    return {
        key: thing,
        steps: [
            { say: 'Im Aktiv tut das Subjekt etwas, im Passiv geschieht etwas mit ihm. Was ist im Passiv das Subjekt?', line: `${doer} ${done} ${object}.\nPassiv: _ …`, answer: thing, wrong: [doer], help: 'Wer hier etwas tut, kann im Passiv sogar wegbleiben.' },
            { say: 'Das Passiv braucht eine Form von „werden“.', line: `${thing} _ ${form}.`, answer: now, wrong: [many ? 'wird' : 'werden', 'wirst'], help: 'Ist es eins, oder sind es mehrere? Setz jede Form ein und lies den Satz laut.' },
            { say: 'Ist es schon vorbei, ändert sich nur dieses Wort.', line: `Gestern _ ${small} ${form}.`, answer: then, wrong: [now], help: '„Gestern“ heißt: Es war früher.' },
        ],
        alone: { line: `Gestern _ ${small} ${form}.`, answer: then, wrong: [now, many ? 'hatten' : 'hatte'], help: 'Es ist vorbei, und es ist eine Form von „werden“.' },
    };
}
