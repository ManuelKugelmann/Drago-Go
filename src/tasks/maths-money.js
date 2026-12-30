// Per cent with money, as it is on bills and in a savings book: tax, cash discount, back to the price before, per mille (class 7); interest for years, months, days, and interest on interest (years from 7, the rest from 9).
// Placed after LehrplanPLUS: Mittelschule R8, 1 and R9, 1; Realschule 7 (II/III), 5; Gymnasium 7, 3 goes on with per cent without naming these.
import { amount, GAP, of } from './amount.js';
import { tapped, typed } from './answers.js';
import { integer, pick } from './chance.js';
import { MINUS, whole } from './notation.js';

const EURO = '€', TAXES = [7, 19], CHANGES = [5, 10, 15, 20, 25, 30, 40, 50], hundredths = (number) => `${Math.floor(number / 100)},${String(number % 100).padStart(2, '0').replace(/0$/, '')}`;

export function pricePercent(random) {
    const way = integer(random, 0, 6);
    if (way < 2) {
        const tax = pick(random, TAXES), one = integer(random, 1, 20), net = one * 100, gross = one * (100 + tax);
        if (way) return amount(random, `Mit ${of(tax, '%')} Steuer kostet es ${of(gross, EURO)}.  Ohne Steuer = ?`, EURO, net, [gross - tax, gross + one * tax, net - 10, net + 10], `${of(gross, EURO)} sind ${of(100 + tax, '%')}. ${whole(gross)} : ${100 + tax} = ${one}, das ist 1${GAP}%. 100${GAP}% sind ${of(net, EURO)}.`);
        return amount(random, `Netto ${of(net, EURO)}, dazu ${of(tax, '%')} Steuer.  Brutto = ?`, EURO, gross, [net + tax, one * tax, gross + 10, net - one * tax], `1${GAP}% ist ${of(one, EURO)}, ${of(tax, '%')} sind ${of(one * tax, EURO)}. ${whole(net)} + ${one * tax} = ${whole(gross)}.`);
    }
    if (way === 2) {
        const off = pick(random, [2, 3]), bill = integer(random, 1, 30) * 100, less = (bill * off) / 100;
        return amount(random, `Rechnung über ${of(bill, EURO)}, ${of(off, '%')} Skonto.  Du zahlst = ?`, EURO, bill - less, [bill - off, less, bill + less, bill - less - 10], `Skonto geht weg, wenn man gleich zahlt. ${of(off, '%')} sind ${of(less, EURO)}. ${whole(bill)} ${MINUS} ${less} = ${whole(bill - less)}.`);
    }
    const change = pick(random, CHANGES), up = integer(random, 0, 1) === 1;
    if (way === 3) {
        const now = up ? 100 + change : 100 - change;
        return tapped(random, `Ein Preis ${up ? 'steigt' : 'fällt'} um ${of(change, '%')}.  Neuer Preis = alter Preis · ?`, hundredths(now), [hundredths(change), hundredths(up ? 100 - change : 100 + change), hundredths(now + 5)], `Aus 100${GAP}% werden ${of(now, '%')}. Das sind ${now} Hundertstel, also ${hundredths(now)}.`);
    }
    if (way === 4) {
        const old = integer(random, 1, 25) * 20, now = (old * (100 - change)) / 100;
        return amount(random, `Nach ${of(change, '%')} Rabatt kostet es ${of(now, EURO)}.  Vorher = ?`, EURO, old, [now + change, now * (1 + change / 100), old + 10, old - 5].filter((one) => Number.isInteger(one * 100)), `${of(now, EURO)} sind noch ${of(100 - change, '%')}. Teile durch ${100 - change}, dann mal 100: ${of(old, EURO)}.`);
    }
    if (way === 5) { const share = integer(random, 2, 9), all = integer(random, 1, 20) * 1000; return typed(`${share}${GAP}‰ von ${of(all, EURO)} = ?${GAP}${EURO}`, (share * all) / 1000, `Promille heißt Tausendstel. 1${GAP}‰ ist ${of(all / 1000, EURO)}. ${share} · ${all / 1000} = ${(share * all) / 1000}.`); }
    const start = integer(random, 1, 9) * 100, step = pick(random, [10, 20, 50]), higher = start + (start * step) / 100, end = higher - (higher * step) / 100;
    return amount(random, `${of(start, EURO)}: erst ${of(step, '%')} teurer, dann ${of(step, '%')} billiger.  Jetzt = ?`, EURO, end, [start, higher, start - step], `Erst ${of(higher, EURO)}. Davon ${of(step, '%')} sind ${of(higher - end, EURO)}, mehr als vorher. ${whole(higher)} ${MINUS} ${higher - end} = ${end}.`);
}

export function interest(random, { from }) {
    const way = integer(random, 0, from < 9 ? 2 : 5), rate = integer(random, 1, 8), hundreds = integer(random, 2, 20), saved = hundreds * 100, year = hundreds * rate;
    if (way === 0) return amount(random, `${of(saved, EURO)} zu ${of(rate, '%')}.  Zinsen in einem Jahr = ?`, EURO, year, [saved + year, year * 10, year + rate, saved / 10], `1${GAP}% von ${of(saved, EURO)} ist ${of(hundreds, EURO)}. ${rate} · ${hundreds} = ${year}.`);
    if (way === 1) return amount(random, `${of(saved, EURO)} bringen ${of(year, EURO)} Zinsen im Jahr.  Zinssatz = ?`, '%', rate, [rate + 1, rate * 10, hundreds, rate + 2], `1${GAP}% ist ${of(hundreds, EURO)}. ${year} : ${hundreds} = ${rate}, also ${of(rate, '%')}.`);
    if (way === 2) return amount(random, `Bei ${of(rate, '%')} gibt es ${of(year, EURO)} Zinsen im Jahr.  Gespart = ?`, EURO, saved, [year * rate, year * 10, saved + 100, saved - 100], `${of(year, EURO)} sind ${of(rate, '%')}. ${year} : ${rate} = ${hundreds}, das ist 1${GAP}%. 100${GAP}% sind ${of(saved, EURO)}.`);
    const dozens = integer(random, 1, 5);
    if (way === 3) { const months = integer(random, 2, 11), sum = dozens * 1200, all = dozens * 12 * rate; return amount(random, `${of(sum, EURO)} zu ${of(rate, '%')}.  Zinsen in ${months} Monaten = ?`, EURO, dozens * rate * months, [all, all * months, dozens * rate, dozens * rate * months + 10], `Im Jahr ${of(all, EURO)}, im Monat ${all} : 12 = ${dozens * rate}. ${months} · ${dozens * rate} = ${dozens * rate * months}.`); }
    if (way === 4) { const days = integer(random, 1, 11) * 10, sum = dozens * 3600, all = dozens * 36 * rate, right = (dozens * rate * days) / 10; return amount(random, `${of(sum, EURO)} zu ${of(rate, '%')}.  Zinsen in ${days} Tagen = ?`, EURO, right, [all, right * 10, right + 5, right * 2], `Im Jahr ${of(all, EURO)}. Die Bank rechnet mit 360 Tagen: ${whole(all)} : 360 · ${days} = ${right}.`); }
    const sum = pick(random, [10_000, 20_000, 30_000]), first = (sum * rate) / 100, second = ((sum + first) * rate) / 100, end = sum + first + second;
    return amount(random, `${of(sum, EURO)} zu ${of(rate, '%')}, die Zinsen bleiben liegen.  Nach 2 Jahren = ?`, EURO, end, [sum + 2 * first, sum + first, end + 100], `Nach einem Jahr ${of(sum + first, EURO)}. Davon wieder ${of(rate, '%')}: ${of(second, EURO)}. Zusammen ${of(end, EURO)}.`);
}
