// Quantities, shapes and word problems of the Grundschule: money, lengths, time, weights, litres. All are tapped, because the
// answer has a unit; the wrong answers are the mistakes that come up in class (4 m 5 cm = 45 cm, 1 h 20 min = 120 min).
// Each generator takes (random, level) and returns a task. What is asked in words is data (src/data/tasks/maths-1-4.js).
import { KNOWN, STORIES } from '../data/tasks/maths-1-4.js';
import { tapped } from './answers.js';
import { integer, pick } from './chance.js';
import { divideFigure, hoursFigure, paidFigure, rowsFigure, sharedFigure, signsFigure, spanFigure, takenFigure, togetherFigure } from './figures.js';
import { MINUS, whole } from './notation.js';
import { measureFigure } from './shape-figures.js';
import { missingWhy, togetherWhy } from './why.js';

const GAP = '\u00a0'; // number and unit stay on one line
const glued = (text) => text.replace(/(\d) /g, `$1${GAP}`);
const of = (number, unit) => `${whole(number)}${GAP}${unit}`;
const stepped = (random, from, to, step) => integer(random, Math.ceil(from / step), Math.floor(to / step)) * step;
const positive = (numbers) => numbers.filter((number) => number > 0);

/** Something one knows by heart. */
function known(random, list, grade) {
    const { text, why, forms: [right, ...wrong] } = pick(random, list.filter((item) => item.from <= grade));
    return tapped(random, glued(text), glued(right), wrong.map(glued), glued(why));
}
/** Two units in one: 4 m 5 cm = 405 cm. */
function together(random, big, small, factor, bigs, part) {
    const right = bigs * factor + part;
    const wrong = [bigs * (factor / 10) + part, part * 10 < factor ? bigs * factor + part * 10 : bigs * factor * 10 + part, bigs + part];
    return tapped(random, `${of(bigs, big)} ${of(part, small)} = ?`, of(right, small), wrong.map((number) => of(number, small)), togetherWhy(bigs, big, part, small, factor));
}
/** What is missing to a whole one: 1 kg − 400 g = 600 g. */
function missing(random, big, small, factor, step) {
    const part = stepped(random, step, factor - step, step), right = factor - part, ten = factor / 10;
    return tapped(random, `${of(1, big)} ${MINUS} ${of(part, small)} = ?`, of(right, small), positive([right + ten, factor + part, right - ten]).map((number) => of(number, small)), missingWhy(big, small, factor, part), signsFigure(factor, part, false));
}
/** The most of three: 3 m 50 cm, 3 m 5 cm, 2 m 95 cm. */
function most(random, question, big, small) {
    const bigs = integer(random, 2, 9), digit = integer(random, 2, 8);
    return tapped(random, question, `${of(bigs, big)} ${of(digit * 10, small)}`, [`${of(bigs, big)} ${of(digit, small)}`, `${of(bigs - 1, big)} ${of(95, small)}`],
        `Schau zuerst auf ${big}, dann auf ${small}: ${of(bigs * 100 + digit * 10, small)} ist mehr als ${of(bigs * 100 + digit, small)}.`);
}

const euros = (cents) => `${Math.floor(cents / 100)},${String(cents % 100).padStart(2, '0')}${GAP}€`;

export function money(random, { from }) {
    const way = integer(random, 0, 3);
    if (way === 0) return known(random, KNOWN.money, from);
    if (from < 3) {
        if (way === 1) return most(random, 'Wo ist am meisten Geld?', '€', 'ct');
        const [unit, pieces] = way === 2 ? ['€', [1, 2, 5, 10, 20]] : ['ct', [5, 10, 20]];
        const paid = [0, 1, 2].map(() => pick(random, pieces)), sum = paid.reduce((all, piece) => all + piece, 0);
        const off = unit === '€' ? 1 : 5;
        return tapped(random, `${paid.map((piece) => of(piece, unit)).join(' + ')} = ?`, of(sum, unit), positive([sum + off, sum - paid[2], sum + 10]).map((number) => of(number, unit)),
            `Eins nach dem anderen: ${paid[0]} + ${paid[1]} = ${paid[0] + paid[1]}. ${paid[0] + paid[1]} + ${paid[2]} = ${sum}.`, paidFigure(paid));
    }
    if (way === 1) { // 3 € 5 ct = 3,05 €
        const whole = integer(random, 1, 9), cents = integer(random, 0, 1) ? integer(random, 1, 9) : integer(random, 2, 19) * 5, digits = String(cents);
        const wrong = cents < 10 ? [`${whole},${cents}0`, `${whole}${cents},00`] : [`${whole}${digits[0]},${digits[1]}0`, `${whole},0${digits[0]}`];
        return tapped(random, `${of(whole, '€')} ${of(cents, 'ct')} = ?`, euros(whole * 100 + cents), wrong.map((text) => `${text}${GAP}€`),
            `Vor dem Komma stehen die Euro, dahinter immer zwei Stellen für die Cent: ${euros(whole * 100 + cents)}.`);
    }
    if (way === 2) { // change
        const paid = pick(random, [5, 10, 20]), price = stepped(random, 110, paid * 100 - 120, 10), back = paid * 100 - price;
        return tapped(random, `${of(paid, '€')} ${MINUS} ${euros(price)} = ?`, euros(back), positive([back + 100, back - 10, back + 10]).map(euros),
            `Leg dazu, bis es ${of(paid, '€')} sind: ${euros(price)} + ${euros(back)} = ${euros(paid * 100)}.`);
    }
    const a = stepped(random, 120, 600, 10), b = stepped(random, 120, 390, 10), carried = (a % 100) + (b % 100) >= 100;
    return tapped(random, `${euros(a)} + ${euros(b)} = ?`, euros(a + b), [carried ? a + b - 100 : a + b + 100, a + b + 10].map(euros),
        `Erst die Euro, dann die Cent: ${Math.floor(a / 100)} + ${Math.floor(b / 100)} = ${Math.floor(a / 100) + Math.floor(b / 100)}, ${a % 100} + ${b % 100} = ${(a % 100) + (b % 100)}.${carried ? ' 100 Cent sind 1 Euro.' : ''}`);
}

export function lengths(random, { from }) {
    const way = integer(random, 0, from < 3 ? 2 : 4);
    if (way === 0) return known(random, KNOWN.lengths, from);
    if (from < 3) return way === 1 ? missing(random, 'm', 'cm', 100, 5) : most(random, 'Was ist am längsten?', 'm', 'cm');
    if (way === 1) return together(random, 'm', 'cm', 100, integer(random, 1, 9), integer(random, 0, 1) ? integer(random, 2, 9) : integer(random, 11, 98));
    if (way === 2) return together(random, 'cm', 'mm', 10, integer(random, 2, 12), integer(random, 1, 9));
    if (way === 3) return together(random, 'km', 'm', 1000, integer(random, 1, 9), pick(random, [50, 80, 100, 200, 300, 400, 500, 700, 750]));
    const metres = integer(random, 1, 4), part = integer(random, 0, 1) ? integer(random, 1, 9) : integer(random, 11, 98); // 1,05 m = 105 cm
    return tapped(random, `${metres},${String(part).padStart(2, '0')}${GAP}m = ?`, of(metres * 100 + part, 'cm'), [metres * 10 + part, metres * 1000 + part].map((number) => of(number, 'cm')),
        `Vor dem Komma stehen die Meter, dahinter die Zentimeter: ${metres * 100} + ${part} = ${metres * 100 + part}.`);
}

export function weights(random, { from }) {
    const way = integer(random, 0, 2);
    if (way === 0) return known(random, KNOWN.weights, from);
    if (way === 1) return missing(random, 'kg', 'g', 1000, 50);
    return together(random, 'kg', 'g', 1000, integer(random, 1, 9), pick(random, [20, 50, 75, 100, 250, 300, 400, 500, 750]));
}

export function litres(random, { from }) {
    const way = integer(random, 0, 2);
    if (way === 0) return known(random, KNOWN.litres, from);
    if (way === 1) return missing(random, 'l', 'ml', 1000, 50);
    return together(random, 'l', 'ml', 1000, integer(random, 1, 5), pick(random, [20, 50, 75, 100, 200, 250, 330, 500, 750]));
}

const clock = (minutes) => `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}${GAP}Uhr`;

export function timeSpans(random, { from }) {
    const way = integer(random, 0, from < 3 ? 2 : 4);
    if (way === 0) return known(random, KNOWN.timeSpans, from);
    if (from < 3) {
        const start = integer(random, 7, 15), hours = integer(random, 2, 5), end = start + hours;
        if (way === 1) return tapped(random, `Es ist ${of(start, 'Uhr')}. Wie spät ist es in ${of(hours, 'Stunden')}?`, of(end, 'Uhr'), [end + 1, start - hours, end - 1].map((hour) => of(hour, 'Uhr')), `Zähle die Stunden weiter: ${start} + ${hours} = ${end}.`, hoursFigure(start, hours, 'end'));
        return tapped(random, `Von ${of(start, 'Uhr')} bis ${of(end, 'Uhr')}: Wie viele Stunden sind das?`, String(hours), [hours + 1, hours - 1].map(String), `Zähle von ${start} bis ${end}: ${end} ${MINUS} ${start} = ${hours}.`, hoursFigure(start, hours, 'way'));
    }
    if (way === 1) {
        const hours = integer(random, 1, 3), minutes = stepped(random, 5, 55, 5), right = hours * 60 + minutes;
        return tapped(random, `${of(hours, 'h')} ${of(minutes, 'min')} = ?`, of(right, 'min'), [hours * 100 + minutes, hours * 10 + minutes, right + 10].map((number) => of(number, 'min')), togetherWhy(hours, 'h', minutes, 'min', 60));
    }
    if (way === 2) {
        const hours = integer(random, 1, 2), minutes = stepped(random, 5, 55, 5), all = hours * 60 + minutes, show = (h, min) => `${of(h, 'h')} ${of(min, 'min')}`;
        const wrong = [all % 100 && all > 100 && all % 100 < 60 ? show(Math.floor(all / 100), all % 100) : show(hours + 1, minutes), show(hours, minutes < 50 ? minutes + 10 : minutes - 10)];
        return tapped(random, `${of(all, 'min')} = ?`, show(hours, minutes), [...wrong, show(hours + 1, minutes)],
            `1 h = 60 min. ${all} ${MINUS} ${hours * 60} = ${minutes}, also ${show(hours, minutes)}.`);
    }
    if (way === 3) {
        const minutes = integer(random, 2, 9);
        return tapped(random, `${of(minutes, 'min')} = ?`, of(minutes * 60, 's'), [minutes * 100, minutes * 10].map((number) => of(number, 's')), `1 min = 60 s. ${minutes} · 60 = ${minutes * 60}.`);
    }
    const start = integer(random, 7, 17) * 60 + stepped(random, 5, 55, 5), length = stepped(random, 15, 55, 5), end = start + length;
    const gap = 60 - (start % 60);
    const asDigits = (minutes) => Math.floor(minutes / 60) * 100 + (minutes % 60); // 10:15 − 9:40 worked out as 1015 − 940
    return tapped(random, `Von ${clock(start)} bis ${clock(end)}: Wie viele Minuten sind das?`, String(length), [asDigits(end) - asDigits(start), length + 10, length - 5].map(String),
        gap && gap < length ? `Erst bis zur vollen Stunde: ${gap} Minuten. Dann noch ${length - gap}. ${gap} + ${length - gap} = ${length}.` : `Zähle in Fünferschritten auf der Uhr weiter: Es sind ${length} Minuten.`, spanFigure(start, end));
}

const PARTS = { '½': 1 / 2, '¼': 1 / 4, '¾': 3 / 4 }, CUT = { '½': [1, 2], '¼': [1, 4], '¾': [3, 4] }; // CUT: so many of so many equal parts, for the drawing
const EVERYDAY = [['l', 'ml', 1000], ['kg', 'g', 1000], ['km', 'm', 1000], ['m', 'cm', 100], ['h', 'min', 60]];

/** ¾ l = 750 ml; the mistakes are the part of a hundred (¾ h = 75 min) and another part. */
export function everydayFractions(random) {
    const [big, small, factor] = pick(random, EVERYDAY), part = pick(random, Object.keys(PARTS)), bigs = integer(random, 0, 2), base = bigs * factor;
    const others = Object.values(PARTS).filter((share) => share !== PARTS[part]).map((share) => base + share * factor);
    return tapped(random, `${bigs || ''}${part}${GAP}${big} = ?`, of(base + PARTS[part] * factor, small), [base + PARTS[part] * 100, ...others].map((number) => of(number, small)),
        `1 ${big} = ${of(factor, small)}. ${part} davon sind ${of(PARTS[part] * factor, small)}.${base ? ` Dazu ${of(base, small)}: ${of(base + PARTS[part] * factor, small)}.` : ''}`, measureFigure(CUT[part], `${part}${GAP}${big}`, of(PARTS[part] * factor, small), bigs, `1${GAP}${big} = ${of(factor, small)}`));
}

export function shapes(random, { from }) {
    return known(random, KNOWN.shapes, from);
}

const SUMS = {
    plus: (a, b) => [a + b, Math.abs(a - b), a + b + 10, a + b - 10, a + b + 1],
    minus: (a, b) => [a - b, a + b, a - b + 10, a - b - 10, a - b + 1],
    times: (a, b) => [a * b, a + b, a * b + b, a * b - b],
    divide: (a, b) => [a, a * b - b, a + 1, a - 1, a + 2],
    group: (a, b) => SUMS.divide(a, b),
    price: (a, b) => [b, a * b - a, b + 1, b - 1]
};
/** What there is to reckon in the story. */
const RECKONED = {
    plus: (a, b) => `Es kommt etwas dazu, also plus: ${a} + ${b} = ${a + b}.`,
    minus: (a, b) => `Es wird weniger, also minus: ${a} ${MINUS} ${b} = ${a - b}.`,
    times: (a, b) => `Es ist ${a}\u2011mal das Gleiche, also mal: ${a} · ${b} = ${a * b}.`,
    divide: (a, b) => `Es wird gerecht aufgeteilt, also geteilt: ${a * b} : ${b} = ${a}.`,
    group: (a, b) => `Frag: Wie oft passt die ${b} in ${a * b}? ${a * b} : ${b} = ${a}.`,
    price: (a, b) => `Alle kosten gleich viel, also geteilt: ${a * b} : ${a} = ${b}.`
};
const DRAWN = { plus: togetherFigure, minus: takenFigure, times: rowsFigure, divide: (a, b) => sharedFigure(a * b, b), group: (a, b) => divideFigure(a * b, b), price: (a, b) => sharedFigure(a * b, a) };
const drawn = (random, range, step = 1) => (range.of ? pick(random, range.of) : stepped(random, ...range, step));

// The units are words in the plural: no "1 Eier".
const countable = (numbers, unit) => positive(numbers).filter((number) => number > 1 || unit.length <= 2);

export function stories(random, { from }) {
    const { text, sum, a: as, b: bs, step, unit } = pick(random, STORIES.filter((story) => story.from <= from && (story.to ?? from) >= from));
    const a = drawn(random, as, step), b = drawn(random, bs, step), [right, ...wrong] = SUMS[sum](a, b);
    return tapped(random, glued(text.replace('{a}', a).replace('{b}', b).replace('{n}', a * b)), of(right, unit), countable(wrong, unit).map((number) => of(number, unit)), RECKONED[sum](a, b), DRAWN[sum](a, b));
}
