// Lessons about the alphabet, the dictionary, word fields and parting words at the end of a line. A script picks its own words and gives the steps in which a dragon shows it (plan.js: round); *a* is written in red. Pure.
import { LOOKED_UP, PARTED } from '../../data/german-lookup.js';
import { BREAK_RULES, SHADES } from '../../data/lessonSentences.js';
import { integer, pick, shuffled } from '../../tasks/chance.js';

const ABC = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'], ROWS = [ABC.slice(0, 7), ABC.slice(7, 14), ABC.slice(14, 21), ABC.slice(21)];
const abc = (red = '') => ({ words: ROWS.map((row) => [row.map((letter) => (letter === red ? `*${letter}*` : letter)).join(' ')]) });

/** Said on from a letter in the middle, and one step back. */
export function sayItOn(random) {
    const at = integer(random, 3, 21), before = integer(random, 2, 22), say = (from) => ABC.slice(from, from + 3).join(', ');
    return {
        key: String(at),
        steps: [
            { say: 'Das ist das ABC: 26 Buchstaben, immer in dieser Reihenfolge. Sag es laut auf!', draw: abc(), once: true },
            { say: `Sag es ab ${ABC[at - 3]} weiter. Was kommt nach ${ABC[at - 1]}?`, draw: abc(ABC[at - 1]), line: `${say(at - 3)}, _`, answer: ABC[at], wrong: [ABC[at + 1], ABC[at + 2]], help: `Such das rote ${ABC[at - 1]}. Was steht gleich dahinter?` },
            { say: `Und welcher Buchstabe kommt vor ${ABC[before]}?`, draw: abc(ABC[before]), line: `_, ${say(before)}`, answer: ABC[before - 1], wrong: [ABC[before + 1], ABC[before - 2]], help: `Such das rote ${ABC[before]}. Was steht gleich davor?` },
        ],
        alone: { line: `${say(at - 3)}, _`, answer: ABC[at], wrong: [ABC[at + 1], ABC[at + 2]], help: 'Sag das ABC von vorn auf, bis du dort bist.', helped: abc() },
    };
}

const PLACES = ['ersten', 'zweiten', 'dritten', 'vierten'];
const inRed = (word, place) => `${word.slice(0, place)}*${word[place]}*${word.slice(place + 1)}`;
/** Where two words part, there one looks into the alphabet. */
export function whichLetterDecides(random, grade) {
    const { word, forms, nth } = pick(random, LOOKED_UP.filter(({ from, to }) => from <= grade && grade <= to)), place = ['erste', 'zweite', 'dritte', 'vierte'].indexOf(nth), first = forms[0], a = first[place].toUpperCase(), b = word[place].toUpperCase();
    const mixed = shuffled(random, [first, word]), order = { answer: first, wrong: [word], help: 'Das Wort mit dem früheren Buchstaben steht weiter vorn.' };
    return {
        key: word,
        steps: [
            { say: 'Im Wörterbuch stehen die Wörter in der Reihenfolge des ABC. So findest du sie schnell.', draw: { words: [['*A*mpel'], ['*B*iene'], ['*D*rache']] }, once: true },
            { say: `„${mixed[0]}“ und „${mixed[1]}“: Beim wievielten Buchstaben sind sie zum ersten Mal verschieden?`, draw: { words: mixed.map((one) => [one]) }, line: 'beim _', answer: PLACES[place], wrong: PLACES.filter((_, i) => i !== place).slice(0, 2), help: 'Lies beide Wörter Buchstabe für Buchstabe nebeneinander.' },
            { say: `${mixed.map((one) => one[place].toUpperCase()).join(' oder ')}: Was kommt im ABC früher?`, draw: { words: mixed.map((one) => [inRed(one, place)]) }, line: 'früher: _', answer: a, wrong: [b], help: 'Sag das ABC auf. Welchen der beiden sagst du zuerst?' },
            { say: 'Welches Wort steht also weiter vorn?', line: 'vorn: _', ...order },
        ],
        alone: { say: 'Ganz allein: Welches Wort steht im Wörterbuch weiter vorn?', line: `${mixed.join(' – ')}\n_`, ...order, help: 'Such den ersten Buchstaben, der anders ist.' },
    };
}

const FIELD_NAMES = [...new Set(SHADES.map(([field]) => field))], isLike = (field) => (field === 'groß' || field === 'klein');
/** Nearly the same, and still each a little different. */
export function nearlyTheSame(random) {
    const [[field, how, word, others], [, howElse, wordElse, othersElse]] = shuffled(random, SHADES);
    return {
        key: word,
        steps: [
            { say: 'Viele Wörter sagen fast dasselbe. Zusammen sind sie ein Wortfeld.', draw: { words: [['*gehen*', 'wandern'], ['', 'bummeln'], ['', 'spazieren']] }, once: true },
            { say: `Zu welchem Wortfeld gehört „${word}“?`, line: `${word}: _`, answer: field, wrong: shuffled(random, FIELD_NAMES.filter((one) => one !== field && isLike(one) === isLike(field) && !(field === 'groß' && one === 'klein'))).slice(0, 2).concat(isLike(field) ? ['schnell'] : []).slice(0, 2), help: 'Sag es in einem Satz. Was meint man damit?' },
            { say: 'Jedes sagt es ein wenig anders. Welches Wort passt?', line: `${how}: _`, answer: word, wrong: others, help: 'Denk dir zu jedem Wort einen Satz aus. Welches trifft es genau?' },
        ],
        alone: { say: 'Ganz allein: Welches Wort passt?', line: `${howElse}:\n_`, answer: wordElse, wrong: othersElse, help: 'Stell es dir genau vor.' },
    };
}

const TIGHT = ['breakCk', 'breakCh'];
/** One rule about letters that part, one about letters that stay together. */
export function endOfLine(random) {
    const [parting, tight] = [false, true].map((stays) => pick(random, BREAK_RULES.filter(([rule]) => TIGHT.includes(rule) === stays))), wordOf = ([rule, says]) => pick(random, PARTED.filter((row) => row.rule === rule && !says.includes(row.forms[0])));
    const ask = ({ word, forms: [answer, ...wrong] }) => ({ line: `${word}: _`, answer, wrong }), a = wordOf(parting), b = wordOf(tight);
    return {
        key: a.word,
        steps: [
            { say: 'Ein Wort passt nicht mehr in die Zeile? Dann trennt man es mit einem Strich, nach Silben.', draw: { words: [['Im Glas ist Himbeer*-*'], ['saft für dich.']] }, once: true },
            { say: `${parting[1]} Und dieses Wort?`, ...ask(a), help: 'Sprich es langsam und klatsch mit.' },
            { say: `${tight[1]} Und hier?`, ...ask(b), help: 'Diese Buchstaben klingen zusammen wie einer. Lass sie beieinander.' },
        ],
        alone: { ...ask(random() < 0.5 ? a : b), help: 'Denk an die Regel: Welche Buchstaben trennt man, und welche bleiben zusammen?', helped: { words: [['Kis*-*sen', 'Kof*-*fer'], ['Lü*-*cke', 'Tü*-*cher']] } },
    };
}
