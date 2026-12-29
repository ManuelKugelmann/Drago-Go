// Reckoning in proportion: rule of three (class 5, the other way round from 8), percent backwards, discount and interest (6). Words: src/data/tasks/maths-5-9.js.
import { ON_OFFER, SHARED_WORK, TOGETHER } from '../data/tasks/maths-5-9.js';
import { tapped } from './answers.js';
import { integer, pick } from './chance.js';
import { MINUS, whole } from './notation.js';
import { stripFigure } from './shape-figures.js';
import { forOneFigure } from './written-figures.js';

const of = (number, unit) => `${whole(number)}\u00a0${unit}`;
const told = (text, numbers) => text.replace(/\{(\w+)\}/g, (_, name) => whole(numbers[name]));
const amount = (random, question, unit, right, wrong, why, figure) => tapped(random, question, of(right, unit), wrong.filter((one) => one > 0 && Number.isInteger(one)).map((one) => of(one, unit)), why, figure);
const PLENTY = 24; // that many days or hours of work are shared at the least

export function ruleOfThree(random, { from }) {
    const n = integer(random, 2, 8), other = integer(random, 2, 8), m = other === n ? n + 1 : other;
    if (from > 7 && integer(random, 0, 1)) {
        const { text, unit } = pick(random, SHARED_WORK), least = n * m * integer(random, 1, 2), all = least < PLENTY ? least * Math.ceil(PLENTY / least) : least, time = all / n, right = all / m;
        return amount(random, told(text, { n, m, time }), unit, right, [...[(time * m) / n].filter((one) => one > 1), right + 1, right + 2, right + 3], `Für einen allein: ${n} · ${time} = ${all}. ${all} : ${m} = ${right}.`, forOneFigure([n, of(time, unit)], of(all, unit), [m, of(right, unit)], [`· ${n}`, `: ${m}`]));
    }
    const { text, unit, one: [least, most, step] } = pick(random, TOGETHER), one = least + integer(random, 0, (most - least) / step) * step, all = n * one, right = m * one;
    return amount(random, told(text, { n, m, all }), unit, right, [all + m - n, all * m, right + one, all + one], `Erst eins: ${whole(all)} : ${n} = ${one}. Dann ${m} · ${one} = ${whole(right)}.`, forOneFigure([n, of(all, unit)], of(one, unit), [m, of(right, unit)], [`: ${n}`, `· ${m}`]));
}

const PARTS = [5, 10, 20, 25, 50], CHEAPER = [5, 10, 20, 25, 30, 40, 50];
export function percentTurned(random) {
    const way = integer(random, 0, 3);
    if (way === 0) {
        const part = pick(random, PARTS), some = integer(random, 2, 20), unit = pick(random, ['€', 'kg', 'm', 'l']), times = 100 / part;
        return amount(random, `${of(part, '%')} sind ${of(some, unit)}. Wie viel sind 100\u00a0%?`, unit, some * times, [some + 100 - part, (some * times) / 2, some * part, some * times + 10], `100 : ${part} = ${times}. 100\u00a0% sind ${times}-mal so viel: ${times} · ${some} = ${some * times}.`, stripFigure(part, { part: of(some, unit), whole: of(some * times, unit) }, 'whole'));
    }
    if (way === 1) {
        const price = integer(random, 1, 10) * 20, less = pick(random, CHEAPER), off = (price * less) / 100;
        return amount(random, `${pick(random, ON_OFFER)} kostet ${of(price, '€')}. Es gibt ${of(less, '%')} Rabatt.  Neuer Preis = ?`, '€', price - off, [price - less, off, price + off, price - off + 1], `${of(less, '%')} von ${of(price, '€')} sind ${of(off, '€')}. ${price} ${MINUS} ${off} = ${price - off}.`, stripFigure(less, { part: of(off, '€'), whole: of(price, '€') }, 'part'));
    }
    if (way === 2) {
        const saved = integer(random, 2, 12) * 100, interest = integer(random, 1, 5), one = saved / 100, more = one * interest;
        return amount(random, `Du sparst ${of(saved, '€')} und bekommst ${of(interest, '%')} Zins.  Nach einem Jahr = ?`, '€', saved + more, [saved + interest, more, saved + more * 10, saved + more + 1], `1\u00a0% von ${of(saved, '€')} ist ${of(one, '€')}. ${interest} · ${one} = ${more}. ${whole(saved)} + ${more} = ${whole(saved + more)}.`);
    }
    const all = integer(random, 2, 20) * 10, tenth = all / 10, times = integer(random, 1, 9);
    return amount(random, `Von ${of(all, '€')} sind ${of(tenth * times, '€')} ausgegeben.  Anteil = ?`, '%', times * 10, [tenth * times, 100 - times * 10, times * 10 + 10, times * 10 + 5], `10\u00a0% von ${of(all, '€')} sind ${of(tenth, '€')}. ${tenth * times} : ${tenth} = ${times}, also ${of(times * 10, '%')}.`, stripFigure(times * 10, { part: of(tenth * times, '€'), whole: of(all, '€') }, 'percent'));
}
