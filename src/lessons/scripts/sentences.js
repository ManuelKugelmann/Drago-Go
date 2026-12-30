// Lessons about whole sentences: the mark at the end, kinds of sentences, direct speech, connecting words. A script picks its own sentences and gives the steps in which a dragon shows it (plan.js: round); *a* is written in red. Pure.
import { HOW_JOINED, TALKERS, TELL_ASK_CALL, WHAT_IT_DOES } from '../../data/lessonSentences.js';
import { END_MARK_NAMES } from '../../data/german-sentences.js';
import { pick, shuffled } from '../../tasks/chance.js';

const without = (random, all, right) => shuffled(random, all.filter((one) => one !== right)).slice(0, 2);
const TOLD = 0, ASKED = 1, CALLED = 2, CALM = 'Jemand sagt das ganz ruhig.'; // "we have won" may be called, too

/** Told, asked, called: the same matter with another mark. */
export function lastMark(random) {
    const row = pick(random, TELL_ASK_CALL), last = pick(random, [TOLD, ASKED, CALLED]), help = ['Hier will niemand etwas wissen, und niemand ruft.', 'Lies es laut: Wartet da jemand auf eine Antwort?', 'Stell dir vor, jemand ruft das ganz laut.'];
    const ask = (which) => ({ line: `${row[which]} … _`, answer: END_MARK_NAMES[which], wrong: without(random, END_MARK_NAMES, END_MARK_NAMES[which]), help: help[which] });
    return {
        key: row[TOLD],
        steps: [
            { say: 'Jeder Satz hat am Ende ein Zeichen. Es verrät, wie man ihn spricht.', draw: { words: [['Punkt', '*.*', 'erzählt'], ['Fragezeichen', '*?*', 'fragt'], ['Ausrufezeichen', '*!*', 'ruft']] }, once: true },
            { say: `${CALM} Welches Zeichen kommt ans Ende?`, ...ask(TOLD) },
            { say: 'Und jetzt dieser Satz: Lies ihn laut! Welches Zeichen kommt ans Ende?', ...ask(ASKED) },
            { say: 'Und dieser Satz? Lies ihn laut, so wie man ihn sagt. Welches Zeichen kommt ans Ende?', ...ask(CALLED) },
        ],
        alone: { say: `Ganz allein! ${last === TOLD ? `${CALM} ` : ''}Welches Zeichen kommt ans Ende?`, ...ask(last) },
    };
}

const SHORT = { Aussagesatz: 'erzählt', Fragesatz: 'fragt', Aufforderungssatz: 'fordert auf', Ausrufesatz: 'staunt' }, KINDS = WHAT_IT_DOES.map(([kind]) => kind), DEEDS = WHAT_IT_DOES.map(([, does]) => does);
/** What the sentence wants of whoever hears it, and what it is called. */
export function whatItWants(random) {
    const [kind, does, sign, sentences] = pick(random, WHAT_IT_DOES), [text, other] = shuffled(random, sentences), named = { answer: kind, wrong: without(random, KINDS, kind), help: sign };
    return {
        key: text,
        steps: [
            { say: 'Sätze wollen Verschiedenes. Danach heißen sie.', draw: { words: Object.entries(SHORT).map(([name, short]) => [short, `*${name}*`]) }, once: true },
            { say: `„${text}“ Was tut dieser Satz?`, line: `Er _.`, answer: does, wrong: without(random, DEEDS, does), help: sign },
            { say: 'Und wie heißt so ein Satz?', line: `${text}\n_`, ...named },
        ],
        alone: { say: 'Ganz allein: Welche Satzart ist das?', line: `${other}\n_`, ...named },
    };
}

/** Who speaks stands before or behind what is said. */
export function whoIsTalking(random) {
    const [[who, how, said, asked], [whoElse, howElse, saidElse]] = shuffled(random, TALKERS), first = random() < 0.5;
    const before = (name, verb, words) => ({ draw: { words: [[`${name} ${verb} *…*`], [`„${words}.“`]] }, line: 'Es fehlt: _', answer: 'Doppelpunkt', wrong: ['Komma', 'Punkt'], help: 'Es kündigt an: Gleich wird etwas gesagt.' });
    const behind = (name, verb, words) => ({ draw: { words: [[`„${words}“ *…*`], [`${verb} ${name}.`]] }, line: 'Es fehlt: _', answer: 'Komma', wrong: ['Doppelpunkt', 'Punkt'], help: 'Der Satz ist hier noch nicht zu Ende. Es trennt nur die zwei Teile.' });
    return {
        key: who,
        steps: [
            { say: 'Was jemand sagt, steht zwischen Redezeichen: am Anfang unten, am Ende oben.', draw: { words: [[`*„*${said}.*“*`]] }, once: true },
            { say: `Hier steht vorn, wer spricht. Welches Zeichen kommt dann?`, ...before(who, how, said) },
            { say: 'Jetzt steht es dahinter. Welches Zeichen kommt dazwischen?', ...behind(who, how, said) },
            { say: 'Hier fehlt ein Zeichen vor dem oberen Redezeichen. Lies laut: Welches ist es?', draw: { words: [[`„${asked} *…*“,`], [`fragt ${who}.`]] }, line: 'Es fehlt: _', answer: 'Fragezeichen', wrong: ['Punkt', 'Komma'], help: 'Lies nur, was gesagt wird. Da wartet jemand auf eine Antwort.' },
        ],
        alone: { say: 'Ganz allein: Welches Zeichen fehlt?', ...(first ? before : behind)(whoElse, howElse, saidElse) },
    };
}

const NAMES = HOW_JOINED.map(([, names]) => names);
/** First what the word says about its sentence, then the word for two others. */
export function whatJoins(random) {
    const table = { words: HOW_JOINED.map(([joiner, what]) => [`*${joiner}*`, what]) }, [word, names, question, wrong, pairs] = pick(random, HOW_JOINED), [[first, second], [one, two], [last, end]] = shuffled(random, pairs), joins = { answer: word, wrong, help: `Frag: ${question}` };
    return {
        key: first,
        steps: [
            { say: 'Ein Bindewort macht aus zwei Sätzen einen. Jedes nennt etwas anderes.', draw: table, once: true },
            { say: `Hier steht „${word}“. Was nennt es?`, draw: { words: [[`${first},`], [`*${word}* ${second}.`]] }, line: 'Es nennt _.', answer: names, wrong: without(random, NAMES, names), help: `Frag: ${question}` },
            { say: 'Zwei andere Sätze. Welches Bindewort passt?', draw: null, line: `${one}, _ ${two}.`, ...joins },
        ],
        alone: { line: `${last}, _ ${end}.`, ...joins, helped: table },
    };
}
