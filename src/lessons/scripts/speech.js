// Lessons about the first words and sentences of English and Italian. Both languages go the same way, the words are in src/data/lessonSpeech.js and in the tasks of the chapter: each function here
// makes the script for one language. A script picks its own words (plan.js: round); *a* is written in red. Pure.
import { ANSWERS, COUNTED, DAYS, DAY_TIPS, GOOD_WISHES, MIXTURES, NO_RELATIVE, RELATED, TO_BE } from '../../data/lessonSpeech.js';
import { KINDS as ENGLISH } from '../../data/tasks/english-3-4.js';
import { KINDS as ITALIAN } from '../../data/tasks/italian-3-13.js';
import { integer, pick, shuffled } from '../../tasks/chance.js';
import { trying } from './words.js';

const several = (random, list, many) => shuffled(random, list).slice(0, many);
const without = (list, ...these) => list.filter((one) => !these.includes(one));

/** Words for pictures: a relative helps to guess, and what is no relative is found by leaving out the ones one knows. */
const byItsRelatives = (language, items, say) => {
    return (random, grade) => {
        const of = new Map(items.filter(({ from = 1 }) => from <= grade).map(({ picture, word }) => [word, picture])), related = RELATED[language].filter(([word]) => of.has(word)), strange = NO_RELATIVE[language].filter((word) => of.has(word));
        const [one, a, b, c, d] = several(random, related, 5), [other, last] = several(random, strange, 2);
        return {
            key: one[0],
            steps: [
                { say: say(one[1]), draw: { picture: of.get(one[0]) }, line: `${one[1]} – _`, answer: one[0], wrong: [a[0], b[0]], help: 'Sprich alle drei laut. Welches klingt ähnlich?' },
                { say: 'Hier hilft kein verwandtes Wort. Aber zwei der Wörter kannst du ausschließen!', draw: { picture: of.get(other) }, line: 'Das Bild: _', answer: other, wrong: [c[0], d[0]], help: `Eins gehört zu „${c[1]}“, eins zu „${d[1]}“. Was bleibt?` },
            ],
            alone: { say: 'Und jetzt ganz allein! Was siehst du?', draw: { picture: of.get(last) }, line: 'Das Bild: _', answer: last, wrong: [other, a[0]], help: 'Schließ zuerst aus, was du schon kennst.' },
        };
    };
};
export const englishRelatives = byItsRelatives('english', ENGLISH.englishPicture.items, (word) => `Viele englische Wörter sind mit deutschen verwandt. Denk an „${word}“!`);
export const italianRelatives = byItsRelatives('italian', ITALIAN.italianPicture.items, (word) => `Manches kennst du schon aus dem Alltag. Denk an „${word}“!`);

/** Word fields: what three words have in common, and which one belongs to them, too. */
const oneField = ({ groups, items }) => (random, grade) => {
    const mine = items.filter(({ from = 1, to = 13 }) => from <= grade && grade <= to), inside = (group) => mine.filter((item) => item.group === group), field = pick(random, groups.filter((group) => inside(group).filter(({ also }) => !also).length > 3)), [x, y] = several(random, without(groups, field), 2), out = (group) => inside(group).filter(({ also }) => !also?.includes(field));
    const [a, b, c, d] = several(random, inside(field).filter(({ also }) => !also), 4).map(({ text }) => text), three = [a, b, c].join(', '), last = pick(random, mine.filter(({ group, also }) => group !== field && !also));
    return {
        key: field,
        steps: [
            { say: 'Wörter merkst du dir leichter in Gruppen. Was haben diese drei gemeinsam?', line: `${three}\n_`, answer: field, wrong: [x, y], help: 'Welches Wort kennst du schon? Fang mit dem an.' },
            { say: 'Welches Wort gehört noch dazu?', line: `${three}\n_`, answer: d, wrong: [pick(random, out(x)).text, pick(random, out(y)).text], help: 'Sag dir zu jedem Wort, was es heißt.' },
        ],
        alone: { say: `Und jetzt ganz allein! Wozu gehört „${last.text}“?`, line: `${last.text}: _`, answer: last.group, wrong: several(random, without(groups, last.group), 2), help: 'Wo begegnet dir das Wort? Denk dir einen Satz dazu aus.' },
    };
};
export const englishFields = oneField(ENGLISH.topic), italianFields = oneField(ITALIAN.italianTopic);

/** Days and colours: what is in the name of a day, which one comes next, and what colours give together. */
const dayAndColour = (language) => (random) => {
    const { table, say, tips } = DAY_TIPS[language], days = DAYS[language], [german, hint, day, ...others] = pick(random, tips), at = integer(random, 1, 5), next = days[at + 1], [one, last] = several(random, MIXTURES[language], 2), mixed = ([a, b, out, ...wrong]) => ({ line: `${a} + ${b} = _`, answer: out, wrong, help: 'Denk an deinen Malkasten. Und dann sag die Farbe!' });
    return {
        key: `${day} ${at}`,
        steps: [
            { say, draw: { words: table }, once: true },
            { say: hint, line: `${german}: _`, answer: day, wrong: others, help: 'Schau nur auf den Anfang der Wörter.' },
            { say: 'Sag die Woche der Reihe nach auf. Welcher Tag kommt als nächster?', line: `${days[at - 1]}, ${days[at]}, _`, answer: next, wrong: several(random, without(days, next, days[at], days[at - 1]), 2), help: `Fang vorne an: ${days[0]} …` },
            { say: 'Und die Farben? Misch zwei davon!', ...mixed(one) },
        ],
        alone: { say: 'Und jetzt ganz allein! Was kommt heraus?', ...mixed(last), helped: null },
    };
};
export const englishDays = dayAndColour('english'), italianDays = dayAndColour('italian');

/** A number between 21 and 99 as a word; Italian leaves out a vowel before uno and otto. */
const told = ({ tens, ones, join }, ten, one) => { const front = tens[ten - 2], behind = ones[one - 1]; return join ? `${front}${join}${behind}` : `${/^[uo]/.test(behind) ? front.slice(0, -1) : front}${one === 3 ? 'tré' : behind}`; };
const joined = (language, words, telling) => (random, grade) => { // none of the words in the table is asked; tens and numbers made of two parts only from the class on in which the tasks have them
    const made = COUNTED[language], shown = words.map(([, number]) => Number(number)), teens = shuffled(random, made.teens.map((_, n) => n).filter((n) => !shown.includes(made.from + n))), tens = shuffled(random, [3, 4, 5, 6, 7, 8, 9].filter((ten) => !shown.includes(10 * ten) && (grade >= made.allTens || ten < 6)));
    const [a, b] = several(random, [2, 3, 4, 5, 6, 7, 8, 9], 2), one = integer(random, 1, 9), other = integer(random, 1, 9), typed = (word, answer, help) => ({ line: `${word} = _`, answer, help }), teen = (n) => typed(made.teens[n], made.from + n, telling.helps[0]), ten = (n) => typed(made.tens[n - 2], 10 * n, telling.helps[1]), both = (n, more) => typed(told(made, n, more), 10 * n + more, 'Teil das Wort: vorne der Zehner, hinten der Einer.');
    const hasTens = grade >= made.someTens, hasBoth = grade >= made.both, table = hasTens ? { say: telling.table, draw: { words } } : { say: telling.first.say, draw: { words: telling.first.words } };
    return {
        key: `${teens[0]} ${tens[0]}`,
        steps: [
            { ...table, once: true },
            { say: telling.teen, ...teen(teens[0]) },
            { say: hasTens ? telling.ten : telling.more, ...(hasTens ? ten(tens[0]) : teen(teens[1])) },
            ...(hasBoth ? [{ say: telling.both(one), ...both(a, one) }] : []),
        ],
        alone: hasBoth ? both(b, other) : hasTens && random() < 0.5 ? ten(tens[1]) : teen(teens[2]),
    };
};
export const teenOrTy = joined('english', [['six*teen*', '16'], ['six*ty*', '60']], {
    table: 'Hör auf das Ende! Auf -teen enden die Zahlen von 13 bis 19, auf -ty die Zehner.', first: { say: 'Hör auf das Ende! Bei -teen kommt zu der kleinen Zahl noch zehn dazu.', words: [['six', '6'], ['six*teen*', '16']] }, // before the tens are known
    teen: 'Welche Zahl ist das? Schau auf das Ende.', ten: 'Und diese hier?', more: 'Und diese hier?', both: () => 'Im Englischen kommt erst der Zehner, dann der Einer. Genau so, wie man es schreibt.',
    helps: ['Hinten steht -teen: Nimm die kleine Zahl vorn und zähl zehn dazu.', 'Hinten steht -ty: Das ist ein glatter Zehner.'],
});
export const diciOrAnta = joined('italian', [['se*dici*', '16'], ['sess*anta*', '60']], {
    table: '„Dici“ kommt von dieci, zehn. Die Zehner enden auf -anta, nur venti und trenta nicht.', teen: 'Such das „dici“ in dem Wort. Was steht daneben?', ten: 'Welche Zahl ist das hier?', both: (one) => (one === 1 || one === 8 ? 'Erst der Zehner, dann der Einer. Vor uno und otto fällt ein Vokal weg.' : 'Im Italienischen kommt erst der Zehner, dann der Einer. Genau so, wie man es schreibt.'),
    helps: ['Zehn und noch etwas. Was erkennst du neben dem „dici“?', 'Es ist ein glatter Zehner. An welche kleine Zahl erinnert der Anfang?'],
});

export const englishTrying = trying(ENGLISH.englishSentence.items, 'yes', 'no', 'Is it true? Lies den ganzen Satz und schau auf das Bild.');
export const italianTrying = trying(ITALIAN.italianSentence.items, 'sì', 'no', 'È vero? Lies den ganzen Satz und schau auf das Bild.');

/** I am, she is, they are, and the question */
export function whoIsIt(random) {
    const [[she, how], [it, so]] = several(random, TO_BE.one, 2), [[they, like], [others, too]] = several(random, TO_BE.many, 2), asked = pick(random, TO_BE.asked), last = pick(random, [[it, so, 'is'], [others, too, 'are'], ['I', asked, 'am']]), help = 'Ersetz den Anfang durch he, she, it oder they.';
    return {
        key: `${she} ${they}`,
        steps: [
            { say: 'Das kleine Wort in der Mitte richtet sich danach, wer es ist.', draw: { words: [['I *am*', 'you *are*'], ['he, she, it *is*', 'we, they *are*']] }, once: true },
            { say: 'Ist es einer oder sind es mehrere?', line: `${she} _ ${how}.`, answer: 'is', wrong: ['are', 'am'], help },
            { say: 'Und hier?', line: `${they} _ ${like}.`, answer: 'are', wrong: ['is', 'am'], help },
            { say: 'In der Frage tauschen „you“ und das kleine Wort den Platz.', line: `_ you ${asked}?`, answer: 'Are', wrong: ['Is', 'Do'], help: 'Wie heißt der Satz ohne Fragezeichen? You …' },
        ],
        alone: { line: `${last[0]} _ ${last[1]}.`, answer: last[2], wrong: without(['am', 'is', 'are'], last[2]), help: 'Wer ist es? Sag erst I, he, she, it oder they dafür.' },
    };
}

/** What one answers to what somebody says; of two rows with the same mark only one is dealt, their answers would fit both. */
const answered = (language) => (random) => {
    const all = shuffled(random, ANSWERS[language]), rows = all.filter(([, , , mark], n) => !mark || all.findIndex((other) => other[3] === mark) === n).slice(0, 4), ask = ([said, , answer], n) => ({ line: `„${said}“\n_`, answer, wrong: [rows[(n + 1) % 4][2], rows[(n + 2) % 4][2]], help: 'Lies alle drei Antworten. Nur eine passt zu dem, was gesagt wurde.' });
    return { key: rows[0][0], steps: rows.slice(0, 2).map((row, n) => ({ say: `${row[1]} Was antwortest du?`, ...ask(row, n) })), alone: { say: 'Und jetzt ganz allein! Was antwortest du?', ...ask(rows[3], 3) } };
};
export const englishAnswers = answered('english'), italianAnswers = answered('italian');

/** buongiorno, buon viaggio … : wishes that all begin with "good" */
export function allGoodWishes(random) {
    const [one, two, three, four] = several(random, GOOD_WISHES, 4), ask = ([, wish], ...others) => ({ line: 'Du sagst: _', answer: wish, wrong: others.map(([, other]) => other), help: 'Lass „buon“ oder „buona“ weg. Was erzählt der Rest?' });
    return {
        key: one[1],
        steps: [
            { say: '„Buon“ und „buona“ heißen „gut“. Dahinter steht, was man dem anderen wünscht.', draw: { words: [['giorno *Tag*', 'notte *Nacht*'], ['sera *Abend*', 'viaggio *Reise*'], ['compleanno', '*Geburtstag*']] }, once: true },
            { say: one[0], ...ask(one, two, three) },
            { say: two[0], ...ask(two, three, four) },
        ],
        alone: { say: `Und jetzt ganz allein! ${four[0]}`, ...ask(four, one, three) },
    };
}
