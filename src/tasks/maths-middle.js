// What the Gymnasium has beside reckoning with new kinds of numbers: brackets, primes, units with a comma, rectangles (class 5), triangles and trapeziums, bodies, mean values (6), angles, median (7), circles, two equations (8).
// Each generator takes (random) and returns a task; the wrong answers are the mistakes that come up in class (from left to right without a bracket, the whole rectangle instead of the triangle).
// Placed after LehrplanPLUS Gymnasium Mathematik: 5, 3.1 (prime factors, divisible by 2, 3, 5, 10), 3.2 (terms), 4.1 and 4.2 (units with a comma, Umfang, Flächeninhalt); 6, 2.1, 2.2 and 3; 7, 2.2, 4 and 5 (Thales); 8, 6 and 7.
import { amount, commas, GAP, number, of, positive } from './amount.js';
import { tapped, typed } from './answers.js';
import { integer, pick, shuffled } from './chance.js';
import { MINUS, whole } from './notation.js';
import { orderFigure, stepsFigure } from './written-figures.js';
import { boxFigure, circleFigure, cornersFigure, crossFigure, flatFigure, pieFigure, solidFigure, thalesFigure } from './shape-figures.js';

// Brackets first, then times and divided, then plus and minus.
const POINT = 'Punkt vor Strich', BRACKET = 'Erst die Klammer', same = (words) => words;
/** text: the sum, first: what of it is reckoned first ([words, value]; `is` in text marks it), then: what is left with these values */
const TERMS = [
    { draw: (random) => [integer(random, 2, 30), integer(random, 3, 9), integer(random, 3, 9)], text: ([a, b, c], is = same) => `${a} + ${is(`${b} · ${c}`)}`, right: ([a, b, c]) => a + b * c, wrong: ([a, b, c]) => [(a + b) * c, a + b + c], rule: POINT, first: ([, b, c]) => [[`${b} · ${c}`, b * c]], then: ([a]) => (is) => `${a} + ${is}` },
    { draw(random) { const b = integer(random, 3, 9), c = integer(random, 3, 9); return [b * c + integer(random, 2, 40), b, c]; }, text: ([a, b, c], is = same) => `${a} ${MINUS} ${is(`${b} · ${c}`)}`, right: ([a, b, c]) => a - b * c, wrong: ([a, b, c]) => [(a - b) * c, a - b - c], rule: POINT, first: ([, b, c]) => [[`${b} · ${c}`, b * c]], then: ([a]) => (is) => `${a} ${MINUS} ${is}` },
    { draw: (random) => [integer(random, 2, 9), integer(random, 2, 9), integer(random, 3, 9)], text: ([a, b, c], is = same) => `(${is(`${a} + ${b}`)}) · ${c}`, right: ([a, b, c]) => (a + b) * c, wrong: ([a, b, c]) => [a + b * c, a * c + b], rule: BRACKET, first: ([a, b]) => [[`${a} + ${b}`, a + b]], then: ([, , c]) => (is) => `${is} · ${c}` },
    { draw(random) { const rest = integer(random, 3, 9), b = integer(random, 3, 25); return [integer(random, 3, 9), rest + b, b]; }, text: ([a, b, c], is = same) => `${a} · (${is(`${b} ${MINUS} ${c}`)})`, right: ([a, b, c]) => a * (b - c), wrong: ([a, b, c]) => [a * b - c, a * (b + c)], rule: BRACKET, first: ([, b, c]) => [[`${b} ${MINUS} ${c}`, b - c]], then: ([a]) => (is) => `${a} · ${is}` },
    { draw: (random) => [integer(random, 3, 9), integer(random, 3, 9), integer(random, 3, 9), integer(random, 2, 9)], text: ([a, b, c, d], is = same) => `${is(`${a} · ${b}`)} + ${is(`${c} · ${d}`)}`, right: ([a, b, c, d]) => a * b + c * d, wrong: ([a, b, c, d]) => [(a * b + c) * d, a * (b + c) * d], rule: POINT, first: ([a, b, c, d]) => [[`${a} · ${b}`, a * b], [`${c} · ${d}`, c * d]], then: () => (is, other) => `${is} + ${other}` },
    { draw(random) { const by = integer(random, 3, 9), times = integer(random, 3, 9), a = integer(random, 2, by * times - 2); return [a, by * times - a, by]; }, text: ([a, b, c], is = same) => `(${is(`${a} + ${b}`)}) : ${c}`, right: ([a, b, c]) => (a + b) / c, wrong: ([a, b, c]) => [(a + b) / c + 1, (a + b) / c - 1], rule: BRACKET, first: ([a, b]) => [[`${a} + ${b}`, a + b]], then: ([, , c]) => (is) => `${is} : ${c}` },
    { draw(random) { const c = integer(random, 3, 9), times = integer(random, 3, 9); return [integer(random, times + 2, 50), c * times, c]; }, text: ([a, b, c], is = same) => `${a} ${MINUS} ${is(`${b} : ${c}`)}`, right: ([a, b, c]) => a - b / c, wrong: ([a, b, c]) => [a + b / c, a - b / c + 10], rule: POINT, first: ([, b, c]) => [[`${b} : ${c}`, b / c]], then: ([a]) => (is) => `${a} ${MINUS} ${is}` },
    { draw(random) { const c = integer(random, 5, 20), b = c + integer(random, 5, 20); return [b + integer(random, 5, 40), b, c]; }, text: ([a, b, c], is = same) => `${a} ${MINUS} (${is(`${b} ${MINUS} ${c}`)})`, right: ([a, b, c]) => a - (b - c), wrong: ([a, b, c]) => [a - b - c, a - b + c + 10], rule: BRACKET, first: ([, b, c]) => [[`${b} ${MINUS} ${c}`, b - c]], then: ([a]) => (is) => `${a} ${MINUS} ${is}` },
];
export function terms(random) {
    const { draw, text, right, wrong, rule, first, then } = pick(random, TERMS), drawn = draw(random), answer = right(drawn), done = first(drawn), values = done.map(([, value]) => value), left = then(drawn);
    return tapped(random, `${text(drawn)} = ?`, whole(answer), [...positive(wrong(drawn)), answer + 10, answer + 1].map(whole),
        `${rule}: ${done.map((one) => one.join(' = ')).join(' und ')}. ${left(...values)} = ${answer}.`, orderFigure(text(drawn, (part) => `{${part}}`), left, values, answer));
}

const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97], FACTORS = [2, 2, 2, 3, 3, 5, 5, 7, 11], LARGEST = 330;
const NO_PRIMES = [21, 27, 33, 39, 49, 51, 57, 63, 69, 77, 87, 91, 93]; // they look like some
const parted = (one) => { const by = PRIMES.find((prime) => one % prime === 0); return `${one} = ${by} · ${one / by}`; };
const crossed = (one) => [...String(one)].map(Number), crossSum = (one) => crossed(one).reduce((sum, digit) => sum + digit, 0);
/** How one sees whether a number can be divided. */
const DIVISIBLE = {
    2: () => 'Durch 2 teilbar sind gerade Zahlen: Am Ende steht 0, 2, 4, 6 oder 8.',
    3: (one) => `Quersumme: ${crossed(one).join(' + ')} = ${crossSum(one)}. ${crossSum(one)} ist durch 3 teilbar, also auch ${one}.`,
    5: () => 'Durch 5 teilbar: Am Ende steht 0 oder 5.',
    6: (one) => `Am Ende steht eine gerade Zahl, und die Quersumme ${crossed(one).join(' + ')} = ${crossSum(one)} ist durch 3 teilbar.`,
    10: () => 'Durch 10 teilbar: Am Ende steht eine 0.',
};
export function primes(random) {
    const way = integer(random, 0, 3);
    if (way < 2) { // 60 = 2 · 2 · 3 · ?
        const factors = [];
        let all = 1;
        for (let left = integer(random, 3, 4); left; left--) { const next = pick(random, FACTORS.filter((one) => all * one * 2 ** (left - 1) <= LARGEST)); factors.push(next); all *= next; }
        const missing = factors.splice(integer(random, 0, factors.length - 1), 1)[0], known = factors.sort((a, b) => a - b), rest = all / missing;
        return typed(`${all} = ${known.join(' · ')} · ?`, missing, `${known.join(' · ')} = ${rest}. ${all} : ${rest} = ${missing}.`);
    }
    if (way === 2) {
        const right = pick(random, PRIMES.slice(4)), [one, other] = shuffled(random, NO_PRIMES);
        return tapped(random, 'Welche Zahl ist eine Primzahl?', String(right), [one, other].map(String), `${right} ist nur durch 1 und ${right} teilbar. Aber ${parted(one)} und ${parted(other)}.`);
    }
    const by = pick(random, [2, 3, 3, 3, 5, 6, 6, 10]), right = integer(random, Math.ceil(101 / by), Math.floor(498 / by)) * by, near = shuffled(random, [1, 2, 3, 4, 5, 6, 7].flatMap((off) => [right - off, right + off]).filter((one) => one % by));
    const wrong = by === 6 ? [near.find((one) => one % 2 === 0), near.find((one) => one % 3 === 0)] : near; // half of it is right in each
    return tapped(random, `Welche Zahl ist ${by === 6 ? 'durch 2 und durch 3' : `durch ${by}`} teilbar?`, String(right), wrong.map(String), DIVISIBLE[by](right));
}

/** big, small, how many small ones make a big one, what is drawn of the big one: [least, most, step] */
const UNITS = [
    ['km', 'm', 1000, [0.25, 9.5, 0.25]], ['km', 'm', 1000, [0.1, 4.9, 0.1]], ['m', 'cm', 100, [0.05, 4.95, 0.15]], ['m', 'dm', 10, [0.5, 9.5, 0.3]], ['dm', 'cm', 10, [0.5, 9.5, 0.3]], ['cm', 'mm', 10, [0.4, 9.6, 0.2]],
    ['t', 'kg', 1000, [0.25, 7.5, 0.25]], ['kg', 'g', 1000, [0.05, 2.95, 0.15]], ['kg', 'g', 1000, [0.25, 4.75, 0.25]], ['g', 'mg', 1000, [0.5, 4.5, 0.5]], ['€', 'ct', 100, [0.05, 9.95, 0.15]],
];
const inMinutes = (minutes) => `${Math.floor(minutes / 60)}${GAP}h ${minutes % 60}${GAP}min`;
export function unitsComma(random) {
    if (integer(random, 0, 4) === 0) { // hours have sixty minutes: no comma helps there
        const minutes = integer(random, 13, 47) * 5, hours = Math.floor(minutes / 60);
        if (!(minutes % 60)) return tapped(random, `${of(hours, 'h')} = ?`, of(minutes, 'min'), [hours * 100, minutes + 60].map((one) => of(one, 'min')), `1 h = 60 min. ${hours} · 60 = ${minutes}.`);
        if (integer(random, 0, 1)) return tapped(random, `${inMinutes(minutes)} = ?`, of(minutes, 'min'), [hours * 100 + (minutes % 60), minutes + 60].map((one) => of(one, 'min')), `1 h = 60 min. ${hours} · 60 + ${minutes % 60} = ${minutes}.`);
        return tapped(random, `${of(minutes, 'min')} = ?`, inMinutes(minutes), [inMinutes(minutes + 10), inMinutes(minutes + 60)], `1 h = 60 min. ${hours} · 60 = ${hours * 60}. ${minutes} ${MINUS} ${hours * 60} = ${minutes % 60}.`);
    }
    const [big, small, factor, [least, most, step]] = pick(random, UNITS), much = Number((least + integer(random, 0, Math.round((most - least) / step)) * step).toFixed(3)), many = Math.round(much * factor);
    const is = `1${GAP}${big} = ${whole(factor)}${GAP}${small}.`, places = String(factor).length - 1, moved = `Das Komma rückt ${places === 1 ? 'eine Stelle' : `${places} Stellen`} nach`, hint = `${is} Rückt das Komma nach rechts oder nach links?`;
    if (integer(random, 0, 1)) return { ...tapped(random, `${of(much, big)} = ?`, of(many, small), positive([many * 10, many / 10, many * 100]).map((one) => of(one, small)), `${is} ${moved} rechts: ${of(many, small)}.`), hint };
    return { ...tapped(random, `${of(many, small)} = ?`, of(much, big), positive([much / 10, much * 10, much * 100]).map((one) => of(one, big)), `${is} ${moved} links: ${of(much, big)}.`), hint };
}

const AREA_UNITS = [['m²', 'dm²', 100], ['dm²', 'cm²', 100], ['cm²', 'mm²', 100], ['ha', 'm²', 10_000], ['km²', 'ha', 100]];
export function rectangles(random) {
    const way = integer(random, 0, 6), a = integer(random, 4, 15), b = integer(random, 2, Math.min(a - 1, 9)), unit = pick(random, ['cm', 'cm', 'm', 'dm']), sides = `Rechteck: ${of(a, unit)} lang, ${of(b, unit)} breit.`, drawn = (high, what) => flatFigure('rectangle', { a, h: high }, { a: of(a, unit), h: of(high, unit) }, what);
    if (way < 2) return amount(random, `${sides}  Flächeninhalt = ?`, `${unit}²`, a * b, [2 * (a + b), a + b, a * b + a], `Länge mal Breite: ${a} · ${b} = ${a * b}.`, drawn(b));
    if (way < 4) return amount(random, `${sides}  Umfang = ?`, unit, 2 * (a + b), [a * b, a + b, 2 * a + b], `Einmal ganz herum: ${a} + ${b} = ${a + b}. 2 · ${a + b} = ${2 * (a + b)}.`, drawn(b, { round: true }));
    if (way === 4) return amount(random, `Rechteck: ${of(a * b, `${unit}²`)} groß, ${of(a, unit)} lang.  Breite = ?`, unit, b, [a * b - a, b + 1, b + 2], `Länge mal Breite ist der Flächeninhalt: ${a * b} : ${a} = ${b}.`, drawn(b, { asked: 'h' }));
    if (way === 5) return amount(random, `Quadrat: ${of(4 * a, unit)} Umfang.  Flächeninhalt = ?`, `${unit}²`, a * a, [4 * a * a, a * 4 + a, a], `Eine Seite: ${4 * a} : 4 = ${a}. ${a} · ${a} = ${a * a}.`, drawn(a));
    const [big, small, factor] = pick(random, AREA_UNITS), many = integer(random, 2, 12);
    const is = `1${GAP}${big} = ${whole(factor)}${GAP}${small}.`;
    return { ...amount(random, `${of(many, big)} = ?`, small, many * factor, [many * (factor / 10), many * factor * 10], `${is} ${many} · ${whole(factor)} = ${whole(many * factor)}.`), hint: `${is} Rechne mal.` };
}

export function areas(random) {
    const way = integer(random, 0, 5), a = integer(random, 4, 14), h = integer(random, 3, 12), unit = pick(random, ['cm', 'cm', 'm', 'dm']), size = `${unit}²`, asks = ' Flächeninhalt = ?', drawn = (form, base, high, above = 0, what) => flatFigure(form, { a: base, h: high, ...(above && { c: above }) }, { a: of(base, unit), h: of(high, unit), ...(above && { c: of(above, unit) }) }, what);
    if (way < 3) {
        const base = a * h % 2 ? a + 1 : a, all = base * h;
        if (way === 2) return amount(random, `Dreieck: ${of(all / 2, size)} groß, Grundseite ${of(base, unit)}.  Höhe = ?`, unit, h, [h / 2, h * 2, h + 1], `Das Rechteck darum ist doppelt so groß: ${all}. ${all} : ${base} = ${h}.`, drawn('triangle', base, h, 0, { asked: 'h' }));
        return amount(random, `Dreieck: Grundseite ${of(base, unit)}, Höhe ${of(h, unit)}. ${asks}`, size, all / 2, [all, base + h, all / 2 + base], `Es ist halb so groß wie das Rechteck darum: ${base} · ${h} = ${all}. ${all} : 2 = ${all / 2}.`, drawn('triangle', base, h));
    }
    if (way === 3) return amount(random, `Parallelogramm: Grundseite ${of(a, unit)}, Höhe ${of(h, unit)}. ${asks}`, size, a * h, [(a * h) / 2, 2 * (a + h), a * h + a], `So groß wie ein Rechteck mit derselben Grundseite und Höhe: ${a} · ${h} = ${a * h}.`, drawn('parallelogram', a, h));
    const c = integer(random, 2, a - 1), both = a + c, high = both % 2 && h % 2 ? h + 1 : h;
    return amount(random, `Trapez: ${of(a, unit)} und ${of(c, unit)} sind parallel, Höhe ${of(high, unit)}. ${asks}`, size, (both * high) / 2, [both * high, a * high, a * c], `${a} + ${c} = ${both}. ${both} · ${high} = ${both * high}. Davon die Hälfte: ${both * high} : 2 = ${(both * high) / 2}.`, drawn('trapezoid', a, high, c));
}

const VOLUME_UNITS = [['m³', 'l', 1000, [0.5, 1.5, 2, 2.5, 3, 4, 7]], ['l', 'cm³', 1000, [0.25, 0.5, 0.75, 1.5, 2, 3, 5]], ['dm³', 'cm³', 1000, [0.5, 2, 2.5, 4, 6]], ['l', 'ml', 1000, [0.2, 0.3, 0.7, 1.2, 2.4]]];
export function volumes(random) {
    const way = integer(random, 0, 5), a = integer(random, 3, 10), b = integer(random, 2, 6), c = integer(random, 2, 5), box = (unit, sides, asked) => boxFigure(sides, sides.map((one) => of(one, unit)), asked);
    if (way < 2) return amount(random, `Quader: ${of(a, 'cm')} lang, ${of(b, 'cm')} breit, ${of(c, 'cm')} hoch.  Volumen = ?`, 'cm³', a * b * c, [2 * (a * b + b * c + a * c), a * b + c, a + b + c], `Länge mal Breite mal Höhe: ${a} · ${b} = ${a * b}. ${a * b} · ${c} = ${a * b * c}.`, box('cm', [a, b, c]));
    if (way === 2) { const edge = integer(random, 2, 6); return amount(random, `Würfel: Jede Kante ist ${of(edge, 'cm')} lang.  Volumen = ?`, 'cm³', edge ** 3, [edge * 3, 6 * edge * edge, edge * edge], `Kante mal Kante mal Kante: ${edge} · ${edge} · ${edge} = ${edge ** 3}.`, box('cm', [edge, edge, edge])); }
    if (way === 3) { const edge = integer(random, 2, 10), all = edge ** 3; return amount(random, `Würfel: ${of(all, 'cm³')} Volumen.  Kante = ?`, 'cm', edge, [all / 3, edge + 1, edge + 2, edge * edge], `Welche Zahl dreimal mit sich malgenommen ist ${whole(all)}? ${edge} · ${edge} · ${edge} = ${whole(all)}.`); }
    if (way === 4) return amount(random, `Becken: ${of(a, 'm')} lang, ${of(b, 'm')} breit, ${of(a * b * c, 'm³')} Wasser.  Tiefe = ?`, 'm', c, [c + 1, c + 2, a], `Der Boden: ${a} · ${b} = ${a * b}. ${a * b * c} : ${a * b} = ${c}.`, box('m', [a, b, c], 2));
    const [big, small, factor, list] = pick(random, VOLUME_UNITS), many = pick(random, list);
    return amount(random, `${of(many, big)} = ?`, small, many * factor, [many * 100, many * 10_000], `1${GAP}${big} = ${whole(factor)}${GAP}${small}. ${commas(many)} · ${whole(factor)} = ${whole(many * factor)}.`);
}

const SHARES = [[4, 25], [5, 20], [10, 10], [20, 5], [25, 4], [50, 2]]; // of so many one is that many per cent
const COUNTED = ['Drachen fliegen', 'Drachen schlafen', 'Eiern sind blau', 'Kugeln sind rot', 'Kindern lesen gern', 'Tagen waren sonnig'];
export function mean(random) {
    if (integer(random, 0, 2) === 0) { // how often of all
        const [all, one] = pick(random, SHARES), some = integer(random, 1, all - 1);
        return tapped(random, `${some} von ${all} ${pick(random, COUNTED)}. Wie viel Prozent sind das?`, of(some * one, '%'), positive([some, (all - some) * one, some * one + 10]).map((part) => of(part, '%')), `1 von ${all} sind ${one}${GAP}%. ${some} · ${one} = ${some * one}.`, pieFigure(some * one, [of(some * one, '%'), `${some} von ${all}`]));
    }
    const many = integer(random, 3, 5), right = integer(random, 6, 30), off = []; // how far each number is from the mean: always back towards it, so the last one makes it even
    let over = 0;
    for (let left = many - 1; left; left--) { const next = integer(random, 1, 5) * (over > 0 ? -1 : 1); off.push(next); over += next; }
    const numbers = shuffled(random, [...off, -over]).map((one) => right + one);
    const sum = right * many;
    return number(random, `Wie groß ist der Mittelwert von ${numbers.slice(0, -1).join(', ')} und ${numbers.at(-1)}?`, right, [sum, right + 1, right - 1], `Alles zusammen: ${numbers.join(' + ')} = ${sum}. Es sind ${many} Zahlen: ${sum} : ${many} = ${right}.`);
}

const SAME_ANGLES = [['Stufenwinkel', 'Stufenwinkel liegen auf derselben Seite'], ['Wechselwinkel', 'Wechselwinkel liegen auf verschiedenen Seiten'], ['Scheitelwinkel', 'Scheitelwinkel liegen einander gegenüber']];
/** Thales comes at the end of class 7, so it is asked from class 8 on. */
export function angles(random, { from }) {
    const way = integer(random, 0, from > 7 ? 7 : 6), a = integer(random, 4, 16) * 5, b = integer(random, 4, Math.min(16, 32 - a / 5)) * 5, one = integer(random, 5, 31) * 5, about = (question, right, wrong, why, figure) => amount(random, question, '°', right, wrong, why, figure);
    if (way < 2) return about(`Dreieck: Zwei Winkel haben ${a}° und ${b}°.  Der dritte = ?`, 180 - a - b, [a + b, 180 - a, 360 - a - b], `Im Dreieck sind es zusammen 180°: ${a} + ${b} = ${a + b}. 180 ${MINUS} ${a + b} = ${180 - a - b}.`, cornersFigure([a, b, 180 - a - b]));
    if (way === 2) { const least = Math.max(12, 37 - (a + b) / 5), c = integer(random, least, Math.max(least, 24)) * 5; return about(`Viereck: Drei Winkel haben ${a}°, ${b}° und ${c}°.  Der vierte = ?`, 360 - a - b - c, [a + b + c, 380 - a - b - c, 340 - a - b - c], `Im Viereck sind es zusammen 360°: ${a} + ${b} + ${c} = ${a + b + c}. 360 ${MINUS} ${a + b + c} = ${360 - a - b - c}.`, cornersFigure([a, b, c, 360 - a - b - c])); }
    if (way === 3) { const top = integer(random, 2, 14) * 10; return about(`Gleichschenkliges Dreieck: oben ${top}°.  Ein Winkel unten = ?`, (180 - top) / 2, [180 - top, top, (180 - top) / 2 + 10], `180 ${MINUS} ${top} = ${180 - top}. Die zwei unten sind gleich groß: ${180 - top} : 2 = ${(180 - top) / 2}.`, cornersFigure([(180 - top) / 2, (180 - top) / 2, top], [0, 1])); }
    if (way === 4) return about(`Zwei Geraden kreuzen sich. Ein Winkel hat ${one}°.  Nebenwinkel = ?`, 180 - one, [one, 360 - one, 190 - one], `Nebenwinkel sind zusammen 180°: 180 ${MINUS} ${one} = ${180 - one}.`, crossFigure(one, 'neighbour'));
    if (way === 7) { const at = integer(random, 4, 14) * 5; return about(`Thaleskreis über AB, C liegt darauf. Bei A: ${at}°.  Bei B = ?`, 90 - at, [180 - at, at, 100 - at], `Satz des Thales: Bei C sind es 90°. 180 ${MINUS} 90 ${MINUS} ${at} = ${90 - at}.`, thalesFigure(at)); }
    const [name, why] = pick(random, SAME_ANGLES);
    return about(`Eine Gerade kreuzt zwei Parallelen. Winkel: ${one}°.  ${name} = ?`, one, [180 - one, 360 - one, one + 10], `${why} und sind gleich groß: ${one}°.`, crossFigure(one, name));
}

/** The number that stands there most often: three times, another one twice. */
function mostOften(random) {
    const [often, twice, ...once] = shuffled(random, Array.from({ length: 18 }, (_, i) => i + 2)).slice(0, 4), numbers = shuffled(random, [often, often, often, twice, twice, ...once]);
    return number(random, `Wie groß ist der Modalwert von ${numbers.slice(0, -1).join(', ')} und ${numbers.at(-1)}?`, often, [twice, ...once], `Der Modalwert kommt am häufigsten vor: Die ${often} steht dreimal da.`);
}

/** Of numbers in a row the one in the middle, and from the smallest to the largest. */
export function dataValues(random) {
    if (integer(random, 0, 4) === 0) return mostOften(random);
    const many = pick(random, [5, 5, 7]), numbers = shuffled(random, Array.from({ length: 24 }, (_, i) => i + 2)).slice(0, many), row = [...numbers].sort((a, b) => a - b), middle = row[(many - 1) / 2], wide = row.at(-1) - row[0], said = `${numbers.slice(0, -1).join(', ')} und ${numbers.at(-1)}`;
    if (integer(random, 0, 1)) return number(random, `Wie groß ist der Median von ${said}?`, middle, [numbers[(many - 1) / 2], row[(many + 1) / 2], row[(many - 3) / 2]], `Der Größe nach: ${row.join(', ')}. In der Mitte steht ${middle}.`);
    return number(random, `Wie groß ist die Spannweite von ${said}?`, wide, [row.at(-1), row.at(-1) - row[1], wide + 1], `Größte minus kleinste Zahl: ${row.at(-1)} ${MINUS} ${row[0]} = ${wide}.`);
}

const PARTS = [['Halbkreis', 2], ['Viertelkreis', 4]];
/** Circles and cylinders as multiples of π: nobody has to multiply by 3,14 in the head. */
export function circles(random) {
    const way = integer(random, 0, 5), r = integer(random, 2, 12), pi = (unit) => `? · π${GAP}${unit}`;
    if (way === 4) { // a part of it
        const [name, part] = pick(random, PARTS), radius = 2 * integer(random, 1, 6), all = radius * radius, right = all / part;
        return typed(`${name}: Radius ${of(radius, 'cm')}.  Flächeninhalt = ${pi('cm²')}`, right, `Der ganze Kreis hat ${radius} · ${radius} = ${all}, mal π. Davon ${part === 2 ? 'die Hälfte' : 'ein Viertel'}: ${all} : ${part} = ${right}.`);
    }
    if (way === 0) return typed(`Kreis: Radius ${of(r, 'cm')}.  Umfang = ${pi('cm')}`, 2 * r, `Umfang = 2 · r · π, und 2 · ${r} = ${2 * r}.`, circleFigure(`r = ${of(r, 'cm')}`, { round: true }));
    if (way === 1) return typed(`Kreis: Radius ${of(r, 'cm')}.  Flächeninhalt = ${pi('cm²')}`, r * r, `Flächeninhalt = r² · π, und ${r} · ${r} = ${r * r}.`, circleFigure(`r = ${of(r, 'cm')}`));
    if (way === 2) return typed(`Kreis: Durchmesser ${of(2 * r, 'cm')}.  Flächeninhalt = ${pi('cm²')}`, r * r, `Der Radius ist die Hälfte: ${2 * r} : 2 = ${r}. ${r} · ${r} = ${r * r}.`, circleFigure(`d = ${of(2 * r, 'cm')}`, { across: true }));
    const radius = integer(random, 2, 6), high = integer(random, 2, 10), ends = 2 * radius * radius, mantle = 2 * radius * high, drawn = solidFigure('cylinder', { r: `r = ${of(radius, 'cm')}`, h: `h = ${of(high, 'cm')}` });
    if (way === 5) return typed(`Zylinder: Radius ${of(radius, 'cm')}, Höhe ${of(high, 'cm')}.  Oberfläche = ${pi('cm²')}`, ends + mantle, `Zwei Kreise: 2 · ${radius} · ${radius} = ${ends}. Der Mantel: 2 · ${radius} · ${high} = ${mantle}. Zusammen ${ends + mantle}, mal π.`, drawn);
    return typed(`Zylinder: Radius ${of(radius, 'cm')}, Höhe ${of(high, 'cm')}.  Volumen = ${pi('cm³')}`, radius * radius * high, `Grundfläche mal Höhe: ${radius} · ${radius} · ${high} = ${radius * radius * high}, und das mal π.`, drawn);
}

/** Two equations with two unknown numbers: put together, or one put into the other. */
export function equationPair(random) {
    const x = integer(random, 2, 12), y = integer(random, 1, 9);
    if (integer(random, 0, 1)) {
        const big = Math.max(x, y + 1), sum = big + y, off = big - y;
        return typed(`x + y = ${sum} und x ${MINUS} y = ${off};  x`, big, `Beide Gleichungen zusammen: 2x = ${sum} + ${off} = ${sum + off}. Also x = ${big}.`, stepsFigure([['x + y', sum], [`x ${MINUS} y`, off, 'zusammen'], ['2x', sum + off, ': 2'], ['x', big]]));
    }
    const times = integer(random, 2, 5), sum = times * x + x;
    return typed(`y = ${times}x und x + y = ${sum};  x`, x, `Setz ${times}x für y ein: x + ${times}x = ${times + 1}x = ${sum}. ${sum} : ${times + 1} = ${x}.`, stepsFigure([['x + y', sum, `y = ${times}x`], [`x + ${times}x`, sum], [`${times + 1}x`, sum, `: ${times + 1}`], ['x', x]]));
}
