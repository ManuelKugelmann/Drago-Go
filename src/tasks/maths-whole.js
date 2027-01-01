// Whole numbers looked at closely, from class 5 on: rounding (decimals from class 6) and what a result must be near to, Roman numerals, what two numbers share as divisors and as multiples.
// Placed after LehrplanPLUS: Gymnasium 5, 1.1 and 3.2; 6, 1.2; Mittelschule R5, 1.1 and 1.2; R6, 1.2; Realschule 5, 1.1 to 1.3; 6, 1. The Gymnasium does not name ggT and kgV; there they come with the fractions that need them (6).
import { commas, number } from './amount.js';
import { tapped, typed } from './answers.js';
import { integer, pick, shuffled } from './chance.js';
import { MINUS, whole } from './notation.js';
import { divisorsOf, roman, romanParts } from './number-parts.js';

const PLACES = [[10, 'Zehner'], [100, 'Hunderter'], [1000, 'Tausender'], [10_000, 'Zehntausender']], BEHIND = [[1, 'Einer'], [10, 'Zehntel'], [100, 'Hundertstel']], THERE = ['Zehntel', 'Hundertstel', 'Tausendstel'];
const upOrDown = (digit) => (digit > 4 ? 'ab 5 geht es nach oben' : 'bis 4 bleibt es stehen');

const near = (number, step) => Math.max(1, Math.round(number / step)) * step;
/** Which of three results can be the one of 612 · 19 or 4 879 + 3 112? The wrong ones end in the same digit, so only an estimate tells. */
const BESIDE = [[-1, 1], [1, 2], [-1, -2]]; // where two wrong numbers lie, in steps: the right one is not always the one in the middle
function whichFits(random) {
    if (integer(random, 0, 2)) {
        const a = integer(random, 111, 989), b = integer(random, 12, 98), right = a * b, last = right % 10, moved = (by) => (by < 0 ? Math.floor(right / 10 ** (1 - by)) * 10 + last : Math.floor(right / 10) * 10 ** (by + 1) + 10 * integer(random, 0, 10 ** by - 1) + last);
        return tapped(random, `Welches Ergebnis passt zu ${a} · ${b}?`, whole(right), pick(random, BESIDE).map((by) => whole(moved(by))), `Rund gerechnet: ${near(a, 100)} · ${near(b, 10)} = ${whole(near(a, 100) * near(b, 10))}. In der Nähe liegt nur ${whole(right)}.`);
    }
    const plus = integer(random, 0, 1), one = integer(random, 1200, 8900), other = integer(random, 1200, 8900), [a, b] = plus ? [one, other] : [one + other, other], right = plus ? a + b : a - b, [low, high] = [near(a, 100), near(b, 100)], sign = plus ? '+' : MINUS;
    return tapped(random, `Welches Ergebnis passt zu ${whole(a)} ${sign} ${whole(b)}?`, whole(right), pick(random, BESIDE.filter((pair) => pair.every((by) => right + by * 1000 > 0))).map((by) => whole(right + by * 1000)), `Rund gerechnet: ${whole(low)} ${sign} ${whole(high)} = ${whole(plus ? low + high : low - high)}. In der Nähe liegt nur ${whole(right)}.`);
}

export function rounding(random, { from }) {
    const way = integer(random, from < 6 ? 2 : 0, 7);
    if (way > 5) return whichFits(random);
    if (way < 2) { // 3,478 to tenths; nothing that carries on over a nine, so no nought is left at the end
        const at = integer(random, 0, 2), [parts, name] = BEHIND[at], kept = integer(random, 1, 9 * parts) * (at ? 10 : 1) + (at ? integer(random, 1, 8) : 0), digit = integer(random, 0, 9), rest = integer(random, 1, 9);
        const value = at ? kept / parts : kept, all = value + digit / (parts * 10) + (at < 2 ? rest / (parts * 100) : 0), right = value + (digit > 4 ? 1 / parts : 0), other = value + (digit > 4 ? 0 : 1 / parts);
        return number(random, `${commas(all)} auf ${name} gerundet = ?`, right, [other, ...(digit ? [value + digit / (parts * 10)] : []), right + 1, right + 10], `Dahinter steht die ${digit} (${THERE[at]}), und ${upOrDown(digit)}: ${commas(right)}.`);
    }
    const [step, name] = pick(random, PLACES), low = integer(random, 1, step < 1000 ? 99 : 60) * step, digit = integer(random, 0, 9), off = Math.round((digit * step) / 10) + (step > 10 ? integer(random, 1, step / 10 - 1) : 0), all = low + off, up = digit > 4, right = up ? low + step : low;
    if (way === 5 && step > 10) {
        const fits = low + (integer(random, 0, 1) ? integer(random, 1, step / 2 - 1) : -integer(random, 1, step / 2));
        return tapped(random, `Welche Zahl wird auf ${name} gerundet zu ${whole(low)}?`, whole(fits), pick(random, BESIDE.filter((pair) => pair.every((by) => low + by * step > 0))).map((by) => whole(low + (by - Math.sign(by) / 2) * step + Math.sign(by) * integer(random, 1, step / 4))), `Zu ${whole(low)} gehört alles von ${whole(low - step / 2)} bis ${whole(low + step / 2 - 1)}.`);
    }
    return number(random, `${whole(all)} auf ${name} gerundet = ?`, right, [up ? low : low + step, right + step, right * 10], `Hinter ${step === 10 ? 'dem Zehner' : `dem ${name}`} steht die ${digit}, und ${upOrDown(digit)}: ${whole(right)}.`);
}

const WORTH = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }, added = (text) => [...text].reduce((sum, letter) => sum + WORTH[letter], 0); // as if nothing were ever taken away

export function romanNumbers(random) {
    const way = integer(random, 0, 3), value = way === 3 ? integer(random, 1500, 2030) : integer(random, 0, 2) ? integer(random, 4, 60) : integer(random, 61, 399), text = roman(value), parts = romanParts(value);
    const why = parts.length > 1 ? `${parts.map(([part, letters]) => `${letters} = ${whole(part)}`).join(', ')}. Zusammen ${whole(value)}.` : `${text} ist ${whole(value)}.${/^(IV|IX|XL|XC)$/.test(text) ? ' Das kleinere Zeichen davor zieht ab.' : ''}`;
    if (way !== 1) return number(random, `${text} = ?`, value, [added(text), value + (value > 60 ? 10 : 1), value - 1, value + 2], why);
    return tapped(random, `Welche Zahl ist ${whole(value)}?`, text, [value + 2, value - 2, value + 10, value + 1].filter((one) => one > 0).map(roman), why);
}

const shared = (a, b) => (b ? shared(b, a % b) : a);

export function inCommon(random) {
    const way = integer(random, 0, 4);
    if (way < 3) {
        const most = integer(random, 2, 12), [p, q] = pick(random, [[2, 3], [1, 2], [3, 4], [2, 5], [3, 5], [1, 3], [4, 5], [1, 4]]), [a, b] = shuffled(random, [most * p, most * q]), small = Math.min(a, b), [low, high] = [small, Math.max(a, b)];
        if (way < 2) return typed(`Größter gemeinsamer Teiler von ${a} und ${b}`, most, `Teiler von ${low}: ${divisorsOf(low).slice(-6).reverse().join(', ')}${divisorsOf(low).length > 6 ? ' …' : '.'} Der erste, der auch ${high} teilt, ist ${most}.`);
        const wrong = shuffled(random, divisorsOf(high).filter((one) => low % one)), none = shuffled(random, [5, 7, 8, 9, 11, 13].filter((one) => a % one && b % one));
        const right = pick(random, divisorsOf(most).filter((one) => one > 1));
        return tapped(random, `Welche Zahl teilt ${a} und ${b}?`, String(right), [wrong[0], ...none].filter(Boolean).map(String), `${a} : ${right} = ${a / right} und ${b} : ${right} = ${b / right}, beide ohne Rest.`);
    }
    const a = integer(random, 2, 12), b = pick(random, [3, 4, 5, 6, 8, 9, 10, 12].filter((one) => one !== a)), [low, high] = [Math.min(a, b), Math.max(a, b)], all = (a * b) / shared(a, b), row = Array.from({ length: all / high }, (_, i) => high * (i + 1));
    return typed(`Kleinstes gemeinsames Vielfaches von ${a} und ${b}`, all, `Reihe der ${high}: ${row.slice(-5).join(', ')}. Die ${all} steht als erste auch in der Reihe der ${low}.`);
}
