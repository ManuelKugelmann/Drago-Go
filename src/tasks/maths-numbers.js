// Classes 1 to 4: what numbers are like, apart from the four ways to reckon: neighbours, places, larger and smaller, double and half, even and odd, series, riddles, chance, squares on a grid.
// Placed after LehrplanPLUS Grundschule Mathematik 1/2 and 3/4: 1.1 to 1.3, 2.5, 4.2. Doubling and riddles are not named there; they practise the inverse sums that are (1.2).
// The numbers go as far as the class: `max` of the level.
import { CHOICES, COLOURS, EVENTS, SURE } from '../data/tasks/maths-chance.js';
import { tapped, typed } from './answers.js';
import { integer, pick, shuffled } from './chance.js';
import { MINUS, whole } from './notation.js';
import { divideFigure, rowsFigure, seriesFigure, signsFigure, takenFigure, tensFigure, timesFigure, togetherFigure, twiceFigure } from './figures.js';
import { divideWhy, timesWhy } from './why.js';

const large = (max) => max > 100, small = (max) => max <= 20;

export function neighbours(random, { max }) {
    const step = small(max) ? 1 : pick(random, large(max) ? [1, 10, 100] : [1, 10]), after = integer(random, 0, 1);
    if (step === 1) {
        const at = integer(random, 2, max - 1);
        if (integer(random, 0, 2) === 0) return typed(`Zwischen ${at - 1} und ${at + 1} liegt ?`, at, `Zähl weiter: ${at - 1}, ${at}, ${at + 1}.`, signsFigure(at - 1, 1, true));
        return after ? typed(`Die Zahl nach ${at}`, at + 1, `Zähl eins weiter: ${at}, ${at + 1}.`, signsFigure(at, 1, true)) : typed(`Die Zahl vor ${at}`, at - 1, `Zähl eins zurück: ${at}, ${at - 1}.`, signsFigure(at, 1, false));
    }
    const low = integer(random, 1, max / step - 1) * step, at = low + integer(random, 1, step - 1), name = step === 10 ? 'Zehner' : 'Hunderter';
    return typed(`Der ${name} ${after ? 'nach' : 'vor'} ${at}`, after ? low + step : low, `${at} liegt zwischen ${low} und ${low + step}. ${after ? `Danach kommt ${low + step}` : `Davor kommt ${low}`}.`, after ? signsFigure(at, low + step - at, true) : signsFigure(at, at - low, false));
}

const PLACES = [[1000, 'Tausender'], [100, 'Hunderter'], [10, 'Zehner'], [1, 'Einer']];
export function placeValue(random, { max, from }) {
    const places = PLACES.slice(large(max) ? (from > 3 ? 0 : 1) : 2), first = small(max) ? 1 : 9, digits = places.map((_, i) => integer(random, 1, i ? 9 : first)), gone = large(max) ? integer(random, 1, places.length) : places.length;
    if (large(max) && integer(random, 0, 3) === 0) {
        const tens = integer(random, 11, 99);
        return typed(`${tens * 10} sind ? Zehner`, tens, `100 sind 10 Zehner. ${tens * 10} : 10 = ${tens}.`);
    }
    if (!large(max) && integer(random, 0, 1)) {
        const at = integer(random, 0, 1);
        return typed(`${digits[0]}${digits[1]} hat ? ${places[at][1]}`, digits[at], `${digits[0]}${digits[1]} = ${digits[0] * 10} + ${digits[1]}: vorn die Zehner, hinten die Einer.`, tensFigure(digits[0], digits[1], at));
    }
    const used = places.map(([value, name], i) => [value * digits[i], `${digits[i]} ${name}`]).filter((_, i) => i !== gone), sum = used.reduce((all, [value]) => all + value, 0), names = used.map(([, name]) => name);
    return typed(`${names.slice(0, -1).join(', ')} und ${names.at(-1)}`, sum, `${used.map(([value]) => whole(value)).join(' + ')} = ${whole(sum)}.${gone < places.length ? ` Ohne ${places[gone][1]} steht dort eine 0.` : ''}`, large(max) ? null : tensFigure(...digits));
}

export function largerSmaller(random, { max, from }) {
    const way = integer(random, 0, from > 2 ? 2 : 1), off = integer(random, 1, small(max) ? 1 : 5), a = integer(random, 3, max - off), b = integer(random, 1, a - 2), x = integer(random, 3, 9), y = integer(random, 2, 9);
    const [term, value] = [[`${a - b} + ${b}`, a], [`${a} ${MINUS} ${b}`, a - b], [`${x} · ${y}`, x * y]][way], sign = pick(random, ['<', '=', '>']);
    const other = sign === '=' ? value : sign === '<' ? value + off : Math.max(1, value - off);
    return tapped(random, `Was passt?  ${term} ___ ${other}`, sign, ['<', '=', '>'], `${term} = ${value}. ${sign === '=' ? 'Beides ist gleich viel.' : `Die Spitze zeigt zur kleineren Zahl: ${value} ${sign} ${other}.`}`);
}

export function doubling(random, { max }) {
    const one = small(max) ? integer(random, 1, max / 2) : integer(random, 0, 1) ? integer(random, 1, max / 20) * 10 : integer(random, 2, large(max) ? 100 : 25);
    if (integer(random, 0, 1)) return typed(`Das Doppelte von ${one}`, 2 * one, `Zweimal dasselbe: ${one} + ${one} = ${whole(2 * one)}.`, twiceFigure(one));
    return typed(`Die Hälfte von ${whole(2 * one)}`, one, `${one} + ${one} = ${whole(2 * one)}, also ist die Hälfte ${one}.`, twiceFigure(one));
}

export function evenOdd(random, { max }) {
    const half = Math.floor(max / 2), odd = integer(random, 0, 1), right = 2 * integer(random, 1, half - 1) + odd, first = integer(random, 0, half - 2), second = (first + integer(random, 1, half - 2)) % (half - 1);
    const why = odd ? 'Ungerade Zahlen enden auf 1, 3, 5, 7 oder 9.' : 'Gerade Zahlen enden auf 0, 2, 4, 6 oder 8.';
    return tapped(random, `Welche Zahl ist ${odd ? 'ungerade' : 'gerade'}?`, String(right), [first, second].map((at) => String(2 * at + (odd ? 2 : 1))), `${right > 9 ? `${right} hat am Ende eine ${right % 10}. ` : ''}${why}`);
}

export function series(random, { max, from }) {
    const ask = small(max) ? 'Zähl weiter' : 'Setze fort';
    if (from > 2 && integer(random, 0, 3) === 0) {
        const start = integer(random, 1, 12), row = [1, 2, 4, 8].map((times) => times * start);
        return typed(`${ask}:  ${row.join(', ')}, ?`, 16 * start, `Jede Zahl ist doppelt so groß wie die vor ihr: ${8 * start} + ${8 * start} = ${16 * start}.`);
    }
    const step = pick(random, small(max) ? [1, 2] : large(max) ? [15, 20, 25, 50, 100] : [2, 3, 4, 5, 10]), down = integer(random, 0, 1), round = large(max) ? 5 : 1;
    const low = integer(random, 1, Math.floor((max - 4 * step) / round)) * round, row = [0, 1, 2, 3, 4].map((i) => low + step * (down ? 4 - i : i)), sign = down ? MINUS : '+';
    return typed(`${ask}:  ${row.slice(0, 4).join(', ')}, ?`, row[4], `Von Zahl zu Zahl immer ${sign} ${step}: ${row[3]} ${sign} ${step} = ${row[4]}.`, seriesFigure(row[0], down ? -step : step, 4));
}

export function riddle(random, { max, from }) {
    const x = integer(random, 2, 9), y = integer(random, 2, 9), way = integer(random, 0, from > 3 ? 4 : from > 2 ? 3 : 1), say = (does, gets) => `Ich rechne meine Zahl ${does} und bekomme ${gets}.  Meine Zahl`;
    if (way < 2) {
        const all = integer(random, large(max) ? 60 : 12, large(max) ? 400 : max), part = integer(random, 2, large(max) ? 50 : 10);
        return way ? typed(say(`${MINUS} ${part}`, all - part), all, `Rechne rückwärts: ${all - part} + ${part} = ${all}.`, togetherFigure(all - part, part)) : typed(say(`+ ${part}`, all), all - part, `Rechne rückwärts: ${all} ${MINUS} ${part} = ${all - part}.`, takenFigure(all, part));
    }
    if (way === 2) return typed(say(`· ${y}`, x * y), x, `Rechne rückwärts: ${x * y} : ${y} = ${x}.`, divideFigure(x * y, y));
    if (way === 3) return typed(say(`: ${y}`, x), x * y, `Rechne rückwärts: ${x} · ${y} = ${x * y}.`, rowsFigure(x, y));
    const more = integer(random, 1, 9), all = x * y + more;
    return typed(`Ich rechne meine Zahl · ${y}, dann + ${more}. Das gibt ${all}.  Meine Zahl`, x, `Rechne rückwärts: ${all} ${MINUS} ${more} = ${x * y}, dann ${x * y} : ${y} = ${x}.`);
}

export function chance(random, { from }) {
    const way = integer(random, 0, 2);
    if (way === 0) {
        const [what, happens, why] = pick(random, EVENTS);
        return tapped(random, `${what}  Das ist …`, happens, SURE, why);
    }
    if (way === 1) {
        const [[one, first], [other, second]] = shuffled(random, COLOURS), some = integer(random, 1, 9), rest = integer(random, 0, 2) ? integer(random, 1, 9) : some, right = some === rest ? 'beides gleich' : some > rest ? first : second;
        return tapped(random, `Im Beutel: ${some} ${one} und ${rest} ${other} Kugeln.  Was ziehst du eher?`, right, [first, second, 'beides gleich'], some === rest ? 'Von beiden Farben sind gleich viele da.' : `${Math.max(some, rest)} ist mehr als ${Math.min(some, rest)}. Also kommt eher ${right}.`);
    }
    const [what, ...things] = pick(random, CHOICES), many = things.slice(0, from > 3 ? integer(random, 2, 3) : 2).map((_, i) => integer(random, 2, i ? (from > 2 ? 4 : 3) : from > 2 ? 6 : 4)), all = many.reduce((product, one) => product * one);
    return typed(`${what}: ${many.map((one, i) => `${one} ${things[i]}`).join(', ')}.  Möglichkeiten`, all, `Alles passt zusammen: ${many.join(' · ')} = ${all}.`);
}

export function squares(random, { from }) {
    const way = integer(random, 0, from > 3 ? 2 : 1), rows = integer(random, 2, 9), each = integer(random, 3, 9);
    if (way === 0) return typed(`Rechteck: ${rows} Reihen mit je ${each} Kästchen.  Kästchen`, rows * each, timesWhy(rows, each), timesFigure(rows, each));
    if (way === 1) return typed(`Rechteck: ${each + rows} Kästchen lang, ${each} breit.  Umfang`, 2 * (2 * each + rows), `Einmal rundherum: ${each + rows} + ${each} + ${each + rows} + ${each} = ${2 * (2 * each + rows)}.`);
    return typed(`Rechteck: ${rows * each} Kästchen in ${rows} Reihen.  In jeder Reihe`, each, divideWhy(rows * each, rows), divideFigure(rows * each, rows));
}
