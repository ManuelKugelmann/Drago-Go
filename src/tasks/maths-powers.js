// Powers of ten, for what is very large and very small, with their names (from class 6, the names from 7), and roots pulled out of a root (9).
// Placed after LehrplanPLUS: Gymnasium 5, 3.1; 6, 1.4; 9, 1; Mittelschule R9, 2; Realschule 7 (II/III), 1; 9 (II/III), 1.
import { commas, GAP, number } from './amount.js';
import { tapped, typed } from './answers.js';
import { integer, pick } from './chance.js';
import { MINUS, whole } from './notation.js';

const HIGH = '⁰¹²³⁴⁵⁶⁷⁸⁹', raised = (number) => `${number < 0 ? '⁻' : ''}${HIGH[Math.abs(number)]}`, signed = (number) => `${number < 0 ? MINUS : ''}${Math.abs(number)}`;
const NAMES = [['Kilo', 3, 'tausend'], ['Mega', 6, 'eine Million'], ['Giga', 9, 'eine Milliarde'], ['Tera', 12, 'eine Billion'], ['Milli', -3, 'ein Tausendstel'], ['Mikro', -6, 'ein Millionstel'], ['Nano', -9, 'ein Milliardstel']], CARRIED = [['Meter', 'meter'], ['Gramm', 'gramm'], ['Watt', 'watt'], ['Liter', 'liter']];

export function powersOfTen(random, { from }) {
    const way = integer(random, 0, from < 7 ? 3 : 4), tenths = integer(random, 11, 99), high = integer(random, 3, 7);
    const front = tenths / 10, all = Math.round(front * 10 ** high), said = commas(front);
    if (way === 0) return number(random, `${said} · 10${raised(high)} = ?`, all, [all / 10, all * 10, tenths * high], `Das Komma rückt ${high} Stellen nach rechts: ${whole(all)}.`);
    if (way === 1) return typed(`${whole(all)} = ${said} · 10 hoch ?`, high, `Von ${said} bis ${whole(all)} rückt das Komma ${high} Stellen nach rechts. Also 10${raised(high)}.`);
    const low = integer(random, 2, 6), digit = integer(random, 2, 9), small = `0,${'0'.repeat(low - 1)}${digit}`;
    if (way === 2) return tapped(random, `${small} = ${digit} · 10 hoch ?`, signed(-low), [`${low}`, signed(-low - 1), signed(1 - low)], `Die ${digit} steht an der ${low}. Stelle hinter dem Komma. Kleiner als 1, also mit Minus: 10${raised(-low)}.`);
    if (way === 3) { const other = integer(random, 2, 6); return typed(`10${raised(high)} · 10${raised(other)} = 10 hoch ?`, high + other, `So viele Nullen kommen zusammen: ${high} + ${other} = ${high + other}.`); }
    const [name, power, means] = pick(random, NAMES), [unit, ending] = pick(random, CARRIED), wrong = [power > 0 ? -power : -power, power + 3, power - 3].filter((one) => one !== 0);
    return tapped(random, `1${GAP}${name}${ending} = 10 hoch ? ${unit}`, signed(power), wrong.map(signed), `${name} heißt ${means}: 10 hoch ${signed(power)}.`);
}

export function rootTerms(random) {
    const way = integer(random, 0, 4), under = pick(random, [2, 3, 5, 6, 7, 10]), k = integer(random, 2, 9), square = k * k, a = integer(random, 2, 9), b = integer(random, 2, 9);
    if (way < 2) return typed(`√${square * under} = ? · √${under}`, k, `${square * under} = ${square} · ${under}. Die Wurzel aus ${square} ist ${k}, sie darf heraus: ${k} · √${under}.`);
    if (way === 2) { const [p, q] = [[1, 2], [1, 3], [2, 3], [1, 4], [1, 5], [3, 4]][integer(random, 0, 5)], [one, other] = [under * p * p, under * q * q]; return typed(`√${one} · √${other}`, under * p * q, `Unter eine Wurzel: ${one} · ${other} = ${one * other}. Und ${under * p * q} · ${under * p * q} = ${one * other}.`); }
    if (way === 3) return typed(`√${square * under} : √${under}`, k, `Unter eine Wurzel: ${square * under} : ${under} = ${square}. Die Wurzel aus ${square} ist ${k}.`);
    return typed(`${a} · √${under} + ${b} · √${under} = ? · √${under}`, a + b, `Zähl sie wie Äpfel: ${a} und ${b} von derselben Sorte sind ${a + b}.`);
}
