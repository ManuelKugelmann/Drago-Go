// What the game works out anew each time: samples with their answers, made by the same rules that make them for the child. The rest as in question-lists.js; grades: the classes a list is for. Pure.
import { MATHS_BY_GRADE } from '../data/curriculum.js';
import { KIND_NAMES } from '../data/topics.js';
import { DIG_FINDS } from '../data/dig.js';
import { DIRECTIONS } from '../data/hike.js';
import { hashText, seeded } from '../dragons/random.js';
import { newRound as sorting } from '../games/articles/rules.js';
import { newRound as bridges } from '../games/bridge/rules.js';
import { newRound as clocks } from '../games/clock/rules.js';
import { newRound as comparing, reason } from '../games/compare/rules.js';
import { newRound as digging, said, shown as depthOf, told } from '../games/dig/rules.js';
import { added, newRound as doubling, question as doubled, shown } from '../games/double/rules.js';
import { newRound as machines } from '../games/gears/rules.js';
import { question as machineAsks, solution } from '../games/gears/why.js';
import { newHike as hiking } from '../games/hike/rules.js';
import { newRound as cooking, worked } from '../games/kitchen/rules.js';
import { inSmall } from '../games/kitchen/orders.js';
import { newRound as tunnels, reckoned, signText } from '../games/maze/rules.js';
import { createOrders, ordersFor } from '../games/slice/rules.js';
import { whole } from '../tasks/notation.js';
import { questionText } from '../tasks/question.js';
import { MATHS_GENERATORS, mathsLevel } from '../tasks/maths.js';
import { GRADES } from './question-lists.js';

const DRAWS = 700; // so many tasks are drawn to meet every way a kind asks
const LEAST = 2, ABOUT = 12; // of each way at least, of a kind with few ways about

/** Equal questions of several classes become one. */
function joined(rows) {
    const all = new Map();
    for (const row of rows) {
        const key = `${row.question}|${row.right}`, known = all.get(key);
        if (known) known.grades = [...new Set([...known.grades, ...row.grades])]; else all.set(key, row);
    }
    return [...all.values()];
}

// ---- the tasks of maths ----

/** What stays of a question when its numbers are taken out: one way of asking. */
const wayOf = ({ question }) => question.replace(/\d+/g, '#');

function mathsRows(kind, seed) {
    const rows = MATHS_BY_GRADE.flatMap((level, at) => {
        if (!(kind in level.kinds)) return [];
        const random = seeded(seed ^ hashText(kind)), ways = new Map(), grades = level.from ? GRADES.filter((grade) => level.from <= grade && grade < (MATHS_BY_GRADE[at + 1]?.from ?? Infinity)) : [1];
        for (let n = 0; n < DRAWS; n++) {
            const task = MATHS_GENERATORS[kind](random, level), way = wayOf(task);
            if (!ways.has(way)) ways.set(way, new Map());
            ways.get(way).set(task.question, task);
        }
        const each = Math.max(LEAST, Math.ceil(ABOUT / ways.size));
        return [...ways.values()].flatMap((tasks) => [...tasks.values()].slice(0, each)).map((task) => ({
            ref: `${kind}/${task.question}`, question: questionText(task).replaceAll('\n', ' '), right: task.answer, wrong: (task.choices ?? []).filter((one) => one !== task.answer), also: [], why: task.why, grades,
        }));
    });
    return joined(rows);
}

const BY_HEART = ['money', 'lengths', 'timeSpans', 'weights', 'litres', 'shapes', 'stories'];
const mathsLists = Object.keys(MATHS_GENERATORS).map((kind) => ({ kind, grades: GRADES.filter((grade) => kind in mathsLevel(grade).kinds) })).filter(({ grades }) => grades.length).map(({ kind, grades }) => ({
    id: kind, subject: 'math', whole: false, name: KIND_NAMES[kind], grades,
    note: BY_HEART.includes(kind) ? 'Alle Fragen in Worten, von denen mit Zahlen je zwei Beispiele.' : 'Beispiele, die Zahlen kommen jedes Mal anders.',
    rows: (seed) => mathsRows(kind, seed),
}));

// ---- games with questions of their own ----

const ROUNDS = 2; // of each class
/** made: (grade, random) -> rows without grades, for every class in which the game is played */
const game = (id, subject, name, note, from, made) => ({
    id: `game-${id}`, subject, whole: false, name, note, grades: GRADES.filter((grade) => grade >= from),
    rows: (seed) => joined(GRADES.filter((grade) => grade >= from).flatMap((grade) => {
        const random = seeded(seed ^ hashText(`${id}${grade}`));
        return Array.from({ length: ROUNDS }, () => made(grade, random)).flat().map((row) => ({ wrong: [], also: [], ...row, ref: `${id}/${row.question}`, grades: [grade] }));
    })),
});

const other = { left: 'right', right: 'left' };
const NAMES = new Map(DIG_FINDS.map(({ id, name }) => [id, name]));

/** A machine of the "Räderwerk" in words: what the child sees on the wall. -> { question, right, wrong } */
const WAYS = { 1: 'rechts herum', [-1]: 'links herum' }, wheelCount = (many) => (many === 1 ? '1 Rad' : `${many} Räder`);
function machineRow(machine) {
    const { kind, wheels, turns, answer, sets, needs, hole, sack } = machine, ask = machineAsks(machine), hung = (sacks) => sacks.map(({ at, weight }) => (kind === 'sum' ? weight : `${weight} an Haken ${at}`)).join(' und ') || 'nichts';
    if (kind === 'way') return { question: `${wheels.length} Räder, die Kurbel dreht ${WAYS[turns]}. ${ask}`, right: WAYS[answer], wrong: [WAYS[-answer]] };
    if (kind === 'gap') return { question: `Die Kurbel dreht ${WAYS[turns]}, der Pfeil am letzten Rad zeigt ${WAYS[needs]}. ${ask}`, right: wheelCount(sets[answer].length), wrong: sets.filter((_, i) => i !== answer).map((set) => wheelCount(set.length)) };
    if (kind === 'turns') return { question: `Räder mit ${wheels.join(', ')} Zähnen. ${ask}`, right: `${answer}-mal` };
    const left = `Links hängt ${hung(machine.left)}, rechts ${hung(machine.right)}`;
    return kind === 'hang' ? { question: `${left}, dazu kommt ein Sack mit ${sack}. ${ask}`, right: `Haken ${answer}` } : { question: `${left}${kind === 'far' ? `, der leere Sack hängt an Haken ${hole}` : ''}. ${ask}`, right: String(answer) };
}

const WORD_GAMES = [['german', 1], ['english', 3], ['italian', 3]]; // and the first class that plays them

const gameLists = [
    game('compare', 'math', 'Was ist mehr?', 'Zwei Aufgaben nebeneinander.', 1, (grade, random) => comparing({ grade, random }).map((pair) => ({
        question: `${pair.left.text} oder ${pair.right.text}?`, right: pair[pair.larger].text, wrong: [pair[other[pair.larger]].text], why: reason(pair),
    }))),
    game('kitchen', 'math', 'Drachenküche', 'Einkaufen, abmessen, kochen: Die Antwort wird aus Kellen, Münzen oder Minuten zusammengelegt.', 1, (grade, random) => cooking({ grade, random }).orders.map((order) => ({
        question: `${order.food}: ${order.ask}`, right: worked(order)?.replace('= ', '') ?? (order.kind === 'twelfths' ? `${order.target}/12 l` : inSmall(order.unit, order.target)),
    }))),
    game('maze', 'math', 'Rechenhöhle', 'Der Reihe nach rechnen, dann die richtige Kammer wählen.', 1, (grade, random) => tunnels({ grade, random }).map((tunnel) => ({
        question: `Start ${whole(tunnel.from)}: ${tunnel.signs.map(signText).join(', ')}`, right: whole(tunnel.chambers[tunnel.right]), wrong: tunnel.chambers.filter((_, at) => at !== tunnel.right).map(whole), why: reckoned(tunnel).join(', '),
    }))),
    game('clock', 'math', 'Uhrenturm', 'Eine Uhr ablesen oder stellen.', 1, (grade, random) => clocks({ grade, random }).map((item) => ({
        question: item.mode === 'read' ? `Die Uhr zeigt ${item.answer}. ${item.shown}` : `Stelle die Uhr: ${item.shown}`, right: item.answer, wrong: (item.choices ?? []).filter((one) => one !== item.answer),
    }))),
    game('dig', 'math', 'Steinschatz', 'Wie tief liegt der Fund?', 1, (grade, random) => { const { band, clues } = digging({ grade, random }); return clues.map((clue) => ({
        question: [clue.flags.map(({ at }) => `Fahne bei ${depthOf(band, at)}.`).join(' '), said(band, clue)].filter(Boolean).join(' '), right: depthOf(band, clue.at), why: `${NAMES.get(clue.find)}. ${told(band, clue).replace('Hier ist nichts. ', '')}`,
    })); }),
    ...[['math', 1], ['german', 1], ...WORD_GAMES.filter(([subject]) => subject !== 'german')].map(([subject, from]) => game(`hike-${subject}`, subject, 'Wanderkarte', 'Auf der Karte wird der Ort angetippt, zu dem der Drache gehen will. Richtig: wohin der Weg dort führt.', from, (grade, random) => hiking({ subject, grade, random, size: { wide: 4.4, high: 5, writing: 0.15 } }).tasks.map(({ kind, text, spot: { directions, parts } }) => ({
        question: text, right: directions ? directions.map((direction) => DIRECTIONS[direction].german).join(', dann ') : parts ? parts.join(' + ') : kind === 'sign' ? 'das Zeichen' : 'der Weg, bei dem das stimmt',
    })))),
    game('gears', 'math', 'Räderwerk', 'Räder und Hebel: Wohin, wie oft, wie schwer, an welchen Haken.', 1, (grade, random) => machines({ grade, random }).map((machine) => ({ ...machineRow(machine), why: solution(machine) }))),
    game('double', 'math', 'Schneeball-Doppel', 'Zwei gleiche Schneebälle werden einer.', 1, (grade, random) => { const round = doubling({ grade, random }); return round.values.slice(1).map((_, at) => {
        const { a, sum, choices } = doubled(random, round, at + 1);
        return { question: `${shown(round, a)} + ${added(round, a)} = ?`, right: shown(round, sum), wrong: choices.filter(({ kind }) => kind !== 'right').map(({ value }) => shown(round, value)) };
    }); }),
    ...WORD_GAMES.map(([subject, from]) => game(`articles-${subject}`, subject, 'Wörter sortieren', 'Jedes Wort kommt in eine von drei Kisten.', from, (grade, random) => {
        const { prompt, items } = sorting({ subject, grade, random });
        return items.map((item) => ({ question: `${item.word}: ${prompt}`, right: item.right, wrong: item.bins.filter((bin) => bin !== item.right), why: item.why }));
    })),
    ...WORD_GAMES.map(([subject, from]) => game(`bridge-${subject}`, subject, 'Buchstaben-Brücke', 'Nur die Lücken werden gelegt. Alle anderen Buchstaben stehen schon da.', from, (grade, random) => bridges({ subject, grade, random }).words.map((word) => {
        const open = [...word.answer].map((letter, at) => (word.gaps.includes(at) ? '_' : letter)).join(' ');
        return { question: `${word.clue}${/[.!?…]$/.test(word.clue) ? '' : ':'} ${word.prompt} ${word.lead ?? ''} ${open}`.replace(/ +/g, ' '), right: word.answer, why: word.solved };
    }))),
    ...[['math', 1], ...WORD_GAMES].map(([subject, from]) => game(`slice-${subject}`, subject, 'Obstsalat', 'Richtig: was geschnitten wird. Falsch: was fliegen bleibt, mit dem Satz des Drachen dazu.', from,
        (grade, random) => Array.from({ length: Math.ceil(ordersFor(subject, grade).length / 4) }, () => createOrders({ subject, grade, random })).flat().map(({ ask, items }) => {
            const line = (text) => text.replace('\n', ' = '), wrong = items.filter((item) => !item.right);
            return { question: ask, right: items.filter((item) => item.right).map((item) => line(item.text)).join(', '), wrong: wrong.map((item) => line(item.text)), why: wrong.map((item) => item.why).join(' ') };
        }))),
];

/** Every list of samples. seed: other samples. */
export const SAMPLES = [...mathsLists, ...gameLists];

/** Games whose boards are numbers without a question in words: what is right there, in one line each. */
export const BOARDS = [
    ['Zahlenmauer', 'Zwei Steine nebeneinander ergeben zusammen den Stein darüber.'],
    ['Verliebte Zahlen', 'Zwei Zahlen ergeben zusammen die gesuchte runde Zahl.'],
    ['Rechen-Trio', 'Drei Steine nebeneinander ergeben eine Aufgabe: plus, minus, mal oder geteilt.'],
    ['Zahlenweg', 'Die Steine auf dem Weg ergeben die Zielzahl, oder alle gehören zu einer Reihe.'],
    ['Sudoku', 'Jede Zahl steht in jeder Reihe, jeder Spalte und jedem Viereck einmal. Die Aufgaben in den Feldern stehen oben in ihrer eigenen Liste.'],
    ['Reihen-Rutsch', 'Richtig ist jede Zahl aus der Reihe.'],
    ['Aufräumhöhle', 'Die Kiste, die genau in die Lücke passt.'],
    ['Schatzkarte', 'Der Punkt, zu dem der Weg oder das Zahlenpaar führt.'],
    ['Brückenbauer', 'Die Balken ergeben zusammen die Lücke; dazu Preis und Last.'],
    ['Drachensteine', 'Steine mit demselben Ergebnis, derselben Wortart oder demselben Artikel; Zahlen, die zusammen rund sind.'],
];
