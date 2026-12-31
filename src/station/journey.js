// The way to the market by train, as numbers: what time it is, which trains go, and the three questions on the way: about the time, the ticket and the sparks the train needs. Pure; chance comes from `random`.
// A question is one of clear/ask.js: { text, answers, right, key, how } to be picked, or { text, entry, shown, how, key, chapter } to be written.
import { OLDER } from '../data/olderSums.js';
import { EMBERS, TICKETS, TIMETABLES, WAGONS } from '../data/station.js';
import { TIMETABLE_SUMS } from '../data/tableSums.js';
import { WAYS } from '../data/ways.js';
import { inDigits, inWords } from '../games/clock/rules.js';
import { integer, pick, shuffled } from '../tasks/chance.js';
import { typedSum } from '../tasks/drawn.js';
import { euros, moneyEntry, shareWhy } from '../tasks/money.js';
import { divideWhy, minusWhy, pairWhy, plusWhy, timesWhy } from '../tasks/why.js';

const GAP = '\u00a0', TIMES = 'math:times', DIVIDE = 'math:divide', LEFT = 'math:remainder', MONEY = 'math:money', SPANS = 'math:timeSpans', PAIRS = 'math:numberPairs', PERCENT = 'math:percent';
const PARTS = [[30, 'die Hälfte'], [20, 'ein Drittel'], [15, 'ein Viertel'], [10, 'ein Sechstel']]; // of an hour, the largest first
const FIRST = [8, 15], AHEAD = [2, 9]; // the hour it is; so many steps later the next train goes
/** load: how many things are on the shopping list, 0 without one: who goes shopping reckons wagons instead of tickets. */
export const stopsOf = (load) => ['time', load ? 'wagons' : 'ticket', 'embers'];
const fits = (grade) => ({ from = 1, to = Infinity }) => from <= Math.max(1, grade) && grade <= to;
/** What comes on a way today: the id of a game. way: of WAYS (data/ways.js) with `legs` */
export function legOf(way, day, grade) {
    const legs = WAYS[way].legs.filter(fits(grade));
    return legs[day % legs.length].id;
}
/** The ways that are there for a child, beside the train. knows(id): whether something of the game is open for it (unlock/rules.js). */
export const waysFor = (grade, knows) => Object.keys(WAYS).filter((id) => knows(WAYS[id].after) && fits(grade)(WAYS[id]));

const row = (list, grade) => list.findLast(({ from }) => from <= grade);
const written = (number, unit) => ({ between: ['', `${GAP}${unit}`], numbers: [String(number)], signs: [] });
const numbers = ([from, to], step) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);

/** How many wagons are needed, and how many things fit into one. -> { holds, wagons }, null without a list */
function wagonsFor(random, load, { holds, most }) {
    if (!load) return null;
    const needs = (one) => Math.ceil(load / one), fit = holds.filter((one) => needs(one) <= most && one !== load), several = fit.filter((one) => needs(one) > 1), one = pick(random, several.length ? several : fit.length ? fit : [Math.ceil(load / most)]);
    return { holds: one, wagons: needs(one) };
}

/** grade: the child's; closed: topics its class has not had yet; load: how many things are on the shopping list. -> { grade, table, now: minutes since midnight, trains: [{ leaves, arrives }], next: the index of the next one, says(time): how times are written, ask(stop): a question } */
export function newJourney({ random, grade, closed = [], load = 0 }) {
    const number = Math.max(1, Math.round(Number(grade)) || 1), table = row(TIMETABLES, number), { step } = table;
    const now = integer(random, ...FIRST) * 60 + integer(random, 0, 60 / step - 1) * step, next = integer(random, 0, 1); // one of the trains may have gone already
    const gap = Math.max(1, Math.min(AHEAD[1], Math.floor(50 / step))), first = now + integer(random, Math.min(AHEAD[0], gap), gap) * step, leaves = [first];
    if (next) leaves.unshift(first - Math.max(first - now + step, pick(random, table.every)));
    while (leaves.length < table.trains) leaves.push(leaves.at(-1) + pick(random, table.every));
    const ride = table.ride && pick(random, numbers(table.ride, step));
    const says = table.words ? inWords : inDigits, trains = leaves.map((time) => ({ leaves: time, arrives: ride ? time + ride + integer(random, 0, 1) * step : null }));
    const open = (chapter) => !closed.includes(chapter), kind = row(WAGONS, !open(TIMES) ? 1 : open(LEFT) ? number : Math.min(number, 2));
    const journey = { grade: number, table, now, trains, next, says, open, load, ...(wagonsFor(random, load, kind) ?? { wagons: 1 }), asks: kind.asks };
    return { ...journey, ask: (stop) => ASK[stop](random, journey) };
}

/** What the classes from 7 on are asked instead, null for the others. Its `ticket`: the two lines on the ticket, where it is no price that was asked for. */
const older = (stop, random, { grade, open }) => typedSum(OLDER[stop], { grade, open, random });

const ASK = {
    time: (random, journey) => TIME[pick(random, journey.table.asks)](random, journey),
    ticket(random, { grade, open }) {
        const old = older('ticket', random, { grade, open });
        if (old) return old;
        const { costs, many, percent } = row(TICKETS, open(MONEY) ? grade : Math.min(grade, 2)), one = pick(random, costs), tickets = open(TIMES) ? integer(random, ...many) : 2, all = tickets * one;
        if (percent && open(PERCENT)) {
            const off = pick(random, percent.filter((share) => (one * share) % 1000 === 0)), less = (one * off) / 100;
            return { text: `Eine Karte kostet ${euros(one)}. Heute ist sie ${off}${GAP}% billiger. Was kostet sie jetzt?`, entry: moneyEntry(one - less), shown: `${euros(one)} − ${euros(less)} = ${euros(one - less)}`, how: shareWhy(one, off), key: `percent:${one}:${off}`, chapter: PERCENT };
        }
        const how = tickets === 2 ? plusHow(one) : one % 100 === 0 ? timesWhy(tickets, one / 100) : `Rechne in Cent: ${tickets} · ${one} = ${all}. ${all}${GAP}ct = ${euros(all)}.`;
        return { text: `Wir brauchen ${tickets} Fahrkarten. Eine kostet ${euros(one)}. Was kosten sie zusammen?`, entry: moneyEntry(all), shown: `${tickets} · ${euros(one)} = ${euros(all)}`, how, key: `ticket:${tickets}x${one}`, chapter: tickets > 2 ? TIMES : grade > 1 ? MONEY : 'math:plus' };
    },
    wagons: (random, journey) => WAGON[journey.asks](random, journey),
    embers(random, { grade, open, load, wagons }) {
        const old = older('embers', random, { grade, open });
        if (old) return old;
        const { whole, each, far, back, speed, minutes } = row(EMBERS, open(TIMES) ? grade : 1);
        if (load && wagons > 1 && each) {
            const one = pick(random, each), all = one * wagons;
            return { text: `Für jeden Wagen braucht der Zug ${one} Funken. Wie viele braucht er für ${wagons} Wagen?`, entry: written(all, 'Funken'), shown: `${wagons} · ${one} = ${all}`, how: timesWhy(wagons, one), key: `embers:${one}x${wagons}`, chapter: TIMES };
        }
        if (whole) {
            const all = pick(random, whole), there = integer(random, 1, all - 1);
            return { text: `Der Zug braucht ${all} Funken. ${there} ${there === 1 ? 'ist' : 'sind'} schon da. Wie viele fehlen?`, entry: written(all - there, all - there === 1 ? 'Funke' : 'Funken'), shown: `${there} + ${all - there} = ${all}`, how: pairWhy(there, all), key: `pair:${there}:${all}`, chapter: PAIRS };
        }
        if (speed) {
            const fast = pick(random, speed), time = pick(random, minutes.filter((one) => (fast * one) % 60 === 0)), way = (fast * time) / 60, [part, name] = PARTS.find(([minutes]) => time % minutes === 0), parts = time / part, piece = (fast * part) / 60;
            return { text: `In 1 Stunde fährt der Zug ${fast}${GAP}km. Wie weit kommt er in ${time} Minuten?`, entry: written(way, 'km'), shown: `${fast} · ${time} : 60 = ${way}`, how: `${part} Minuten sind ${name} von 1 Stunde: ${fast} : ${60 / part} = ${piece}.${parts > 1 ? ` ${parts} · ${piece} = ${way}.` : ''}`, key: `speed:${fast}:${time}`, chapter: null };
        }
        const one = pick(random, each), way = integer(random, ...far), all = one * way;
        if (back && open(DIVIDE) && random() < 0.5) return { text: `Der Zug hat ${all} Funken. Für 1${GAP}km braucht er ${one}. Wie weit kommt er?`, entry: written(way, 'km'), shown: `${all} : ${one} = ${way}`, how: divideWhy(all, one), key: `far:${all}:${one}`, chapter: DIVIDE };
        return { text: `Für 1${GAP}km braucht der Zug ${one} Funken. Zum Markt sind es ${way}${GAP}km. Wie viele braucht er?`, entry: written(all, 'Funken'), shown: `${way} · ${one} = ${all}`, how: timesWhy(way, one), key: `embers:${way}x${one}`, chapter: TIMES };
    },
};
const things = (many) => (many === 1 ? 'Sache' : 'Sachen');
const WAGON = {
    more(random, { load, holds, wagons }) {
        if (wagons === 1) return { text: `In den Wagen passen ${holds} Sachen. ${load} ${load === 1 ? 'steht' : 'stehen'} auf dem Zettel. Wie viele passen noch dazu?`, entry: written(holds - load, things(holds - load)), shown: `${holds} − ${load} = ${holds - load}`, how: minusWhy(holds, load), key: 'wagons', chapter: 'math:minus' };
        return { text: `${load} Sachen stehen auf dem Zettel, ${holds} passen in den ersten Wagen. Wie viele bleiben übrig?`, entry: written(load - holds, things(load - holds)), shown: `${load} − ${holds} = ${load - holds}`, how: minusWhy(load, holds), key: 'wagons', chapter: 'math:minus' };
    },
    all(random, { load, holds, wagons }) {
        if (wagons === 1) return WAGON.more(random, { load, holds, wagons });
        return { text: `${wagons} Wagen kommen mit. In jeden passen ${holds} Sachen. Wie viele passen hinein?`, entry: written(wagons * holds, 'Sachen'), shown: `${wagons} · ${holds} = ${wagons * holds}`, how: timesWhy(wagons, holds), key: 'wagons', chapter: TIMES };
    },
    wagons(random, { load, holds, wagons }) {
        const less = wagons - 1;
        return {
            text: `${load} Sachen stehen auf dem Zettel. In einen Wagen passen ${holds}. Wie viele Wagen brauchen wir?`, entry: written(wagons, 'Wagen'), shown: `${load} : ${holds}, also ${wagons} Wagen`,
            how: less * holds < load && less ? `${less} · ${holds} = ${less * holds}, das reicht nicht. ${wagons} · ${holds} = ${wagons * holds}, das reicht.` : `${holds} passen hinein, das reicht.`, key: 'wagons', chapter: LEFT,
        };
    },
};
const plusHow = (one) => (one % 100 === 0 ? plusWhy(one / 100, one / 100) : `${one} + ${one} = ${2 * one}. ${2 * one}${GAP}ct = ${euros(2 * one)}.`);

/** Times to choose from, the right one among them: at most `most`, mixed. */
function choice(random, right, others, says, most = 4) {
    const answers = shuffled(random, [right, ...[...new Set(others)].filter((one) => one !== right).slice(0, most - 1)]);
    return { answers: answers.map(says), right: answers.indexOf(right) };
}
const minutesOf = (time) => time % 60;
const lasting = (minutes) => (minutes === 1 ? 'ist es 1 Minute' : `sind es ${minutes} Minuten`);
/** From one time to another, over the full hour if there is one between them. */
function spanHow(from, to) {
    const all = to - from, full = 60 - minutesOf(from);
    if (full === 60 && all < 60) return `Um ${inDigits(from)} beginnt die Stunde. Bis ${inDigits(to)} ${lasting(all)}.`;
    if (all < full || full === 60) return all < 60 ? `Von ${inDigits(from)} bis ${inDigits(to)}: ${minutesOf(to) || 60} − ${minutesOf(from)} = ${all}.` : `1 Stunde hat 60 Minuten. ${all - 60 ? `60 + ${all - 60} = ${all}.` : ''}`.trim();
    if (all === full) return `Bis zur vollen Stunde ${lasting(full)}.`;
    return `Bis zur vollen Stunde ${lasting(full)}, dann noch ${all - full}. ${full} + ${all - full} = ${all}.`;
}

const TIME = {
    read(random, { now, table: { step }, says }) {
        const { answers, right } = choice(random, now, shuffled(random, [now + step, now - step, now + 60, now - 60]), says, integer(random, 2, 4));
        return { text: 'Wie spät ist es auf der Uhr?', answers, right, key: `read:${now}:${answers.length}`, how: `Der kleine Zeiger zeigt die Stunde, der große die Minuten: ${says(now)}.` };
    },
    next(random, { now, trains, next, says }) {
        const { answers, right } = choice(random, trains[next].leaves, trains.map(({ leaves }) => leaves), says);
        return { text: 'Wann fährt der nächste Zug?', answers, right, key: 'next', how: `Es ist ${says(now)}. Danach kommt als Erstes ${says(trains[next].leaves)}.` };
    },
    wait(random, { now, trains, next }) {
        const to = trains[next].leaves;
        return { text: 'Wie viele Minuten warten wir auf den nächsten Zug?', entry: written(to - now, 'Minuten'), shown: `Von ${inDigits(now)} bis ${inDigits(to)}: ${to - now} Minuten`, how: spanHow(now, to), key: `wait:${to - now}`, chapter: SPANS };
    },
    ride(random, { trains, next }) {
        const { leaves, arrives } = pick(random, trains.slice(next));
        return { text: `Abfahrt ${inDigits(leaves)}: Wie viele Minuten dauert die Fahrt?`, entry: written(arrives - leaves, 'Minuten'), shown: `Von ${inDigits(leaves)} bis ${inDigits(arrives)}: ${arrives - leaves} Minuten`, how: spanHow(leaves, arrives), key: `ride:${leaves}`, chapter: SPANS };
    },
    older(random, { grade, open, trains, next }) {
        const { leaves, arrives } = pick(random, trains.slice(next));
        return typedSum(TIMETABLE_SUMS, { grade, open, random, about: { leaves: inDigits(leaves), ride: arrives - leaves } }) ?? TIME.ride(random, { trains, next });
    },
    reach(random, { trains, next, table: { step } }) {
        const last = integer(random, next, trains.length - 2), by = Math.min(trains[last + 1].arrives - step, Math.ceil(trains[last].arrives / 5) * 5);
        const { answers, right } = choice(random, trains[last].leaves, trains.map(({ leaves }) => leaves), inDigits);
        return { text: `Um ${inDigits(by)} wollen wir da sein. Welcher Zug ist der letzte, der reicht?`, answers, right, key: `reach:${last}`, how: `Er kommt um ${inDigits(trains[last].arrives)} an, der danach erst um ${inDigits(trains[last + 1].arrives)}.` };
    },
    late(random, { trains, next, table: { step } }) {
        const { leaves, arrives } = pick(random, trains.slice(next)), late = integer(random, 1, 5) * 5 + (step === 1 ? integer(random, 0, 4) : 0), there = arrives + late;
        const { answers, right } = choice(random, there, shuffled(random, [there + 10, there - 10, leaves + late, arrives - late, there + 60]), inDigits);
        return { text: `Der Zug um ${inDigits(leaves)} hat ${late} Minuten Verspätung. Wann kommt er an?`, answers, right, key: `late:${leaves}:${late}`, how: `Auf der Tafel steht ${inDigits(arrives)}. ${late} Minuten später ist es ${inDigits(there)}.` };
    },
};
