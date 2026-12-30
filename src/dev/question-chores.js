// What is reckoned at the daily work, as samples: at the well, in the kitchen, for the shopping list, on the way to the market, at its stalls, and where something is built in a valley. Made by the
// same rules that make it for the child. The rest as in question-lists.js. Pure.
import { COOKING } from '../data/cooking.js';
import { MARKET, STALLS, WEIGHED } from '../data/market.js';
import { HOLLOW } from '../data/hollowWorld.js';
import { COMPASS_FROM } from '../data/wayside.js';
import { DRAWING } from '../data/well.js';
import { WORKS } from '../data/works.js';
import { planOf, questionsOf, shareOf } from '../errand/list.js';
import { BESTIARY, bestiary } from '../games/story/bestiary.js';
import { help, levelOf, pricesOf, sale } from '../market/deals.js';
import { compassTask } from '../map/wayside.js';
import { ASKED, drawn, laidText, muchOf, scalesOf, together } from '../market/weights.js';
import { newJourney, stopsOf } from '../station/journey.js';
import { integer, pick } from '../tasks/chance.js';
import { fireSum, soupSum } from '../tasks/cooking.js';
import { firstStep } from '../tasks/help.js';
import { euros, laidWith } from '../tasks/money.js';
import { waterSum } from '../tasks/water.js';
import { createWorkSums, rowsFor } from '../tasks/workSums.js';
import { samples } from './sample-lists.js';

/** What is written into the answer's gaps, with what stands around them. */
const written = ({ between, numbers }) => between.map((text, at) => text + (numbers[at] ?? '')).join('').trim();
/** A question of the bubble (clear/ask.js) as a row. first: what the child sees beside it */
const rowOf = ({ text, entry, answers, right, how }, first = '') => ({
    question: `${first} ${text}`.trim(), right: entry ? written(entry) : answers[right], wrong: entry ? [] : answers.filter((_, at) => at !== right), why: how,
    hint: entry || answers.length > 2 ? firstStep(how, { question: text, answer: entry ? entry.numbers.join(' ') : answers[right] }) : null,
});

const NAMES = ['Flocke', 'Funke', 'Kiesel', 'Welle'], KINDS = ['ice', 'fire', 'forest', 'water', 'desert', 'mountain'];
/** Hungry dragons and what is still in the basket. */
function household(random) {
    const eaters = NAMES.slice(0, integer(random, 1, NAMES.length)).map((name) => ({ id: name, category: pick(random, KINDS), food: random() / 2 }));
    return { eaters, stock: { food: integer(random, 0, 6), treats: { chili: integer(random, 0, 2), nut: integer(random, 0, 2) } } };
}
function shopping(grade, random) {
    const names = Object.fromEntries(NAMES.map((name) => [name, name]));
    return planOf(random, { ...household(random), grade }).flatMap((row) => {
        const table = row.eaters.length > 1 ? `${row.eaters.length} Drachen am Tisch.` : '';
        return [...questionsOf(row, names, { grade }), shareOf(row, { grade, random })].filter(Boolean).map((one) => rowOf(one, /^(Diese|Jeder|Heute gibt)/.test(one.text) ? table : ''));
    });
}
function journey(grade, random) {
    const way = newJourney({ random, grade, load: pick(random, [0, integer(random, 2, grade > 2 ? 27 : 9 * grade)]) }), { now, trains, says, wagons, load, holds } = way;
    const seen = {
        time: `Die Uhr zeigt ${says(now)}. Auf der Tafel: ${trains.map(({ leaves, arrives }) => `ab ${says(leaves)}${arrives ? `, an ${says(arrives)}` : ''}`).join('; ')}.`,
        wagons: `${load} Sachen, ${holds} in einen Wagen.`, embers: load ? `${wagons} Wagen.` : '',
    };
    return stopsOf(load).map((stop) => rowOf(way.ask(stop), seen[stop]));
}
function stall(grade, random) {
    const level = levelOf(grade), prices = pricesOf(random, level), id = pick(random, [...STALLS.supplies.goods, ...STALLS.fruit.goods]), till = help(random, level, STALLS[pick(random, ['supplies', 'fruit'])].goods);
    return [rowOf(sale(random, { id, many: integer(random, 1, 9), pays: prices[id].pays }, level)), rowOf(till, till.lies ? `${till.lies.map(euros).join(', ')}.` : '')];
}
function scales(grade, random) {
    const level = scalesOf(grade), wanted = drawn(random, level), id = pick(random, Object.keys(WEIGHED));
    return Object.keys(level.kinds).map((kind) => {
        if (kind === 'weigh') return rowOf(together(random, level), WEIGHED[id].heavy);
        if (kind !== 'pour') return rowOf(ASKED[kind](random, level, id));
        const { loose } = WEIGHED[id], much = muchOf(wanted, level);
        return { question: level.said ? MARKET.wanted(much, loose) : MARKET.wantedPlain(loose, wanted), right: laidText(laidWith(level.kindsOf, wanted), level), why: 'Andere Gewichte, die zusammen so schwer sind, stimmen auch.' };
    });
}
const building = ({ steps }) => (grade, random) => steps.flatMap(({ sums }) => {
    const next = createWorkSums({ name: sums, grade, random });
    return rowsFor(sums, grade).map(() => { const { question, answer, hint, why } = next(); return { question, right: answer, hint, why }; });
});
const beside = (sums) => building({ steps: [{ sums }] });
/** In which direction one valley lies from another. */
function compass(grade, random) {
    const from = pick(random, HOLLOW.valleys), to = pick(random, HOLLOW.valleys.filter((one) => one !== from)), { question, answer, choices, why } = compassTask(from.id, to.id, random);
    return [{ question, right: answer, wrong: choices.filter((one) => one !== answer), why }];
}
const laid = (ask, sum, first = '') => ({ question: `${first} ${sum.text} ${ask}`.trim(), right: String(sum.many ?? sum.buckets), why: sum.how });

/** The story that is another one every time. */
const book = (grade, random) => bestiary(random, grade).pages.flatMap(({ say, asks }) => asks.map(([question, at, right, wrong = []]) => {
    const proof = [at].flat().map((sentence) => say[sentence]);
    return { text: say.join(' '), question, right: right ?? proof[0], wrong, why: right ? proof.join(' ') : 'Der Satz wird im Text angetippt.' };
}));

export const CHORES = [
    { ...samples('bestiary', 'german', 'Geschichte: Aus dem Drachenbuch', 'Drachengeschichten. Jedes Mal eine andere, aus den Sätzen des Drachenbuchs. Hinter der Antwort steht der Satz, in dem sie steht.', BESTIARY.from, book, 1), grades: Array.from({ length: BESTIARY.to }, (_, at) => at + 1) },
    samples('well', 'math', 'Am Brunnen', 'Vor dem Gießen: So viele Eimer werden hochgeholt.', 1, (grade, random) => [1, 2, 3, 4].map((thirsty) => { const sum = waterSum({ thirsty, grade, random }); return laid(DRAWING.ask, sum, DRAWING.thirsty[sum.beds]); }), 1),
    samples('cook', 'math', 'Kochen', 'Vor dem Essen: So viele Scheite kommen ins Feuer und so viele Krüge in den Topf.', 1, (grade, random) => [
        laid(COOKING.fire.ask, fireSum({ grade, random })), laid(COOKING.water.ask, soupSum({ guests: integer(random, 1, 4), grade, random })),
    ]),
    samples('list', 'math', 'Einkaufszettel', 'In der Küche: was die Drachen essen, was noch da ist und was gekauft wird. Danach wird am Tisch geteilt.', 1, shopping),
    samples('journey', 'math', 'Bahnhof', 'Uhr und Tafel, Fahrkarten oder Wagen, Funken für den Zug.', 1, journey, 4),
    samples('stall', 'math', 'Markt', 'Was der Stand für die Ernte zahlt, und die Hilfe an der Kasse.', 1, stall, 3),
    samples('scales', 'math', 'Die Waage auf dem Markt', 'Wiegen, abwiegen und der Preis für ein Kilogramm.', 1, scales, 1),
    ...Object.entries(WORKS).map(([valley, work]) => samples(`work-${valley}`, 'math', `${work.name} bauen`, 'In der Hohlwelt: Erst wird gerechnet, dann gebaut.', 1, building(work), 1)),
    samples('sign', 'math', 'Wegzeichen', 'In der Hohlwelt: Wer richtig rechnet, dem zeigt es den Weg in ein anderes Tal.', 1, beside('way'), 1),
    samples('compass', 'math', 'Himmelsrichtungen', 'Am Wegzeichen: Wo liegt das andere Tal?', COMPASS_FROM, compass, 8),
    samples('spring', 'math', 'Quelle', 'In der Hohlwelt: Für jede richtige Antwort wird eine Kanne für den Drachenacker gefüllt.', 1, beside('water'), 1),
];
