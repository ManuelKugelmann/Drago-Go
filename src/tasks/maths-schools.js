// What rounds off the plans of the schools after the primary one: counting with two digits, decimals that never end, mixtures, gross and net weight, how many solutions an equation with x² has, lines at right angles.
// Placed after LehrplanPLUS: Realschule 5, 1.2 (binary), 6, 1 (repeating decimals), 8, 5 and 9, 5 (lines at right angles), 10, 4 (discriminant); Gymnasium 6, 1.2 and 9, 2.1; Mittelschule 7 to 9, 1 and 7 (mixtures), 8, 1 (gross, net, tare).
import { amount, commas, of } from './amount.js';
import { tapped, typed } from './answers.js';
import { integer, pick } from './chance.js';
import { MINUS, whole } from './notation.js';

const bits = (value) => value.toString(2), worthOf = (value) => [32, 16, 8, 4, 2, 1].filter((one) => value & one), alone = (value) => worthOf(value).length === 1, added = (value) => `${worthOf(value).join(' + ')} = ${value}`;
const inBits = (...task) => ({ ...typed(...task), bits: true }); // written in the binary system (tasks/entry.js)
export function binary(random) {
    const way = integer(random, 0, 4);
    if (way === 0) { const value = integer(random, 2, 31); return inBits(`Zehnersystem ${value}.  Zweiersystem = ?`, bits(value), alone(value) ? `${value} ist selbst ein Stellenwert. Er bekommt eine 1, alle Stellen rechts davon eine 0: ${bits(value)}.` : `Such die Stellenwerte: ${added(value)}. Sie bekommen eine 1, alle anderen eine 0. Nullen vorn lässt du weg: ${bits(value)}.`); }
    if (way === 1) { const value = integer(random, 2, 30); return inBits(`Zweiersystem: Nach ${bits(value)} kommt ?`, bits(value + 1), `${bits(value)} ist im Zehnersystem ${value}. Danach kommt ${alone(value + 1) ? value + 1 : `${worthOf(value + 1).join(' + ')} = ${value + 1}`}: im Zweiersystem ${bits(value + 1)}.`); }
    const value = integer(random, 2, 63);
    return typed(`Zweiersystem ${bits(value)}.  Zehnersystem = ?`, value, `Von rechts zählen die Stellen 1, 2, 4, 8, 16${value > 31 ? ', 32' : ''}. ${alone(value) ? `Nur an einer steht eine 1: Sie zählt ${value}.` : `Wo eine 1 steht: ${added(value)}.`}`);
}

/** The digits behind the comma: those that come once, and those that come again and again. */
function digitsOf(top, bottom) {
    const rests = [], digits = [];
    for (let rest = top; rest; rest = (rest * 10) % bottom) {
        if (rests.includes(rest)) return [digits.slice(0, rests.indexOf(rest)), digits.slice(rests.indexOf(rest))];
        rests.push(rest); digits.push(Math.floor((rest * 10) / bottom));
    }
    return [digits, []];
}
const endless = ([once, again]) => `0,${[...once, ...again, ...again, ...(again.length > 2 ? [] : again)].join('')}…`;
const shared = (a, b) => (b ? shared(b, a % b) : a), tops = (bottom) => Array.from({ length: bottom - 1 }, (_, n) => n + 1).filter((top) => shared(top, bottom) === 1);
const NEVER_ENDS = [3, 3, 6, 9, 11, 11, 12, 15, 27, 33], ENDS = [2, 4, 5, 8, 10, 16, 20, 25, 40, 50], STUCK = { 3: 'eine 3', 6: 'eine 3', 9: 'eine 3', 12: 'eine 3', 15: 'eine 3', 7: 'eine 7', 14: 'eine 7', 11: 'eine 11' };
const HUNDREDTHS = 100, inHundredths = (count) => `0,${String(count).padStart(2, '0')}`;
const ROUNDED = [...new Set(NEVER_ENDS)].flatMap((bottom) => tops(bottom).map((top) => [top, bottom])).filter(([top, bottom]) => Math.round((top * HUNDREDTHS) / bottom) % 10); // none that ends with a 0: "0,30" would have to be typed with it
const anyOf = (random, bottoms) => { const bottom = pick(random, bottoms); return [pick(random, tops(bottom)), bottom]; };
export function periodic(random) {
    const way = integer(random, 0, 6), [top, bottom] = way === 5 ? pick(random, ROUNDED) : anyOf(random, way === 3 || way === 4 ? [11, 27, 33] : NEVER_ENDS), [once, again] = digitsOf(top, bottom), long = endless([once, again]), short = `${top}/${bottom}`;
    if (way < 2) return tapped(random, `Welche Dezimalzahl ist ${short}?`, long, [`0,${[...once, ...again].join('')}`, endless(digitsOf(pick(random, tops(bottom).filter((one) => one !== top)), bottom))], `Rechne ${top} : ${bottom}. Derselbe Rest kommt immer wieder, darum wiederholt sich die ${again.join('')} ohne Ende.`);
    if (way === 2) {
        const cut = [...once, ...again], other = pick(random, tops(bottom).filter((one) => one !== top));
        return tapped(random, `Welcher Bruch ist ${long}?`, short, [`${Number(cut.join(''))}/${10 ** cut.length}`, `${other}/${bottom}`], `Rechne nach: ${top} geteilt durch ${bottom} gibt ${long}`);
    }
    if (way < 5) {
        const many = again.length, at = integer(random, many * 2 + 1, 12), rest = at % many, digit = again[(at - 1) % many];
        return typed(`${short} = ${long}  Die ${at}. Stelle nach dem Komma = ?`, digit, `Immer ${many} Ziffern wiederholen sich: ${again.join(', ')}. ${at} : ${many} = ${rest ? `${(at - rest) / many} Rest ${rest}, also die ${rest}.` : `${at / many} ohne Rest, also die letzte`} davon: ${digit}.`);
    }
    if (way === 5) {
        const right = Math.round((top * HUNDREDTHS) / bottom), third = [...once, ...again, ...again, ...again][2], up = third > 4;
        return tapped(random, `${short} auf Hundertstel gerundet = ?`, inHundredths(right), [inHundredths(right + (up ? -1 : 1)), inHundredths((right + 10) % HUNDREDTHS)], `${top} geteilt durch ${bottom} gibt ${long} Die dritte Stelle ist eine ${third}, also rundest du ${up ? 'auf' : 'ab'}: ${inHundredths(right)}.`);
    }
    const stuck = Number(pick(random, Object.keys(STUCK))), ends = pick(random, ENDS), also = pick(random, ENDS.filter((one) => one !== ends)), any = (under) => `${pick(random, tops(under))}/${under}`;
    return tapped(random, `Welcher Bruch gibt eine Dezimalzahl, die nie aufhört?`, any(stuck), [any(ends), any(also)], `Sie hört nur auf, wenn unten nichts als die Faktoren 2 und 5 stecken. In ${stuck} steckt aber ${STUCK[stuck]}.`);
}

const POURED = [['Sirup', 'Wasser'], ['Saft', 'Wasser'], ['Essig', 'Öl'], ['Saft', 'Tee']], RATIOS = [[1, 2], [1, 3], [1, 4], [1, 5], [1, 7], [1, 9], [2, 3], [2, 5], [3, 5], [3, 7], [3, 2], [5, 3]];
const bought = (many, price) => `${many} kg zu ${many > 1 ? 'je ' : ''}${price} €`;
export function mixtures(random) {
    const way = integer(random, 0, 5);
    if (way < 3) {
        const [many, more] = pick(random, [[1, 2], [1, 3], [2, 3], [1, 4], [3, 2], [4, 1], [3, 1], [2, 1], [3, 5], [5, 2], [1, 5]]), off = integer(random, 1, 2), price = many * off + integer(random, 1, 8), [dear, cheap] = [price + more * off, price - many * off], by = way < 2 ? integer(random, 1, 3) : integer(random, 1, 4), [a, b] = [many * by, more * by];
        if (way === 2) return typed(`${bought(b, cheap)} und ? kg zu je ${dear} €.  1 kg kostet dann ${price} €`, a, `${b} kg ${b > 1 ? 'sind je' : 'ist'} ${price - cheap} € zu billig: ${b} · ${price - cheap} = ${b * (price - cheap)}. 1 kg zu ${dear} € ist ${dear - price} € zu teuer: ${b * (price - cheap)} : ${dear - price} = ${a}.`);
        const all = a * dear + b * cheap;
        return amount(random, `${bought(a, dear)} und ${bought(b, cheap)} gemischt.  Preis für 1 kg = ?`, '€', price, [(dear + cheap) / 2, all, price + 1], `${a} · ${dear} + ${b} · ${cheap} = ${all}. Das sind ${a + b} kg: ${all} : ${a + b} = ${price}.`);
    }
    const [one, other] = pick(random, POURED), [a, b] = pick(random, RATIOS), part = pick(random, [20, 25, 30, 40, 50, 60, 80, 100, 120, 150, 200]), first = integer(random, 0, 1), [name, times] = first ? [one, a] : [other, b];
    if (way < 5) return amount(random, `${one} und ${other} ${a} : ${b}, zusammen ${of((a + b) * part, 'ml')}.  ${name} = ?`, 'ml', times * part, [(first ? b : a) * part, part, 2 * times * part, (a + b) * part], `Das sind ${a} + ${b} = ${a + b} Teile. Ein Teil: ${whole((a + b) * part)} : ${a + b} = ${part}. ${times === 1 ? '' : `${times} Teile: ${times} · ${part} = ${whole(times * part)}.`}`.trim());
    const [here, there] = first ? [b, a] : [a, b];
    return amount(random, `${one} und ${other} ${a} : ${b}, davon sind ${of(here * part, 'ml')} ${first ? other : one}.  ${name} = ?`, 'ml', there * part, [here * part, part, (a + b) * part, 2 * there * part], `${here === 1 ? 'Ein Teil sind' : `Ein Teil: ${whole(here * part)} : ${here} =`} ${part}. ${there === 1 ? '' : `${there} Teile: ${there} · ${part} = ${whole(there * part)}.`}`.trim());
}

export function packed(random) {
    const way = integer(random, 0, 5), tare = integer(random, 1, 12), net = integer(random, 3, 80), gross = net + tare, kg = (weight) => of(weight, 'kg'), names = 'Brutto ist mit Verpackung, netto ohne.';
    if (way === 0) return amount(random, `Brutto ${kg(gross)}, Tara ${kg(tare)}.  Netto = ?`, 'kg', net, [gross + tare, gross, net + 1], `${names} ${gross} ${MINUS} ${tare} = ${net}.`);
    if (way === 1) return amount(random, `Netto ${kg(net)}, Tara ${kg(tare)}.  Brutto = ?`, 'kg', gross, [net, net - tare, gross + 1], `${names} ${net} + ${tare} = ${gross}.`);
    if (way === 2) return amount(random, `Brutto ${kg(gross)}, Netto ${kg(net)}.  Tara = ?`, 'kg', tare, [gross + net, net, tare + 1], `Tara ist die Verpackung allein: ${gross} ${MINUS} ${net} = ${tare}.`);
    if (way === 3) { const many = integer(random, 2, 9), one = integer(random, 5, 20), box = integer(random, 1, 4); return amount(random, `${many} Kisten, jede mit brutto ${kg(one)} und Tara ${kg(box)}.  Netto zusammen = ?`, 'kg', many * (one - box), [many * one - box, many * one, many * box], `Eine Kiste netto: ${one} ${MINUS} ${box} = ${one - box}. ${many} · ${one - box} = ${many * (one - box)}.`); }
    const share = pick(random, [2, 4, 5, 10, 20]), all = (100 / share) * integer(random, 1, 8), box = (all * share) / 100;
    if (way === 4) return amount(random, `Brutto ${kg(all)}, Tara ${share}\u00a0%.  Netto = ?`, 'kg', all - box, [box, all - share, all + box], `${share}\u00a0% von ${all} kg sind ${box} kg. ${all} ${MINUS} ${box} = ${all - box}.`);
    return amount(random, `Brutto ${kg(all)}, Netto ${kg(all - box)}.  Tara in Prozent = ?`, '%', share, [box, 100 - share, share * 2], `Verpackung: ${all} ${MINUS} ${all - box} = ${box}. ${box} von ${all} sind ${share}\u00a0%.`);
}

const signed = (by, name) => `${by < 0 ? MINUS : '+'} ${Math.abs(by) > 1 || !name ? Math.abs(by) : ''}${name}`;
/** 2x² − 3x + 1 */
const inX = (a, b, c) => `${a > 1 ? a : ''}x² ${signed(b, 'x')} ${signed(c, '')}`;
const HOW_MANY = ['Kleiner als 0: keine Lösung', 'Genau 0: eine Lösung', 'Größer als 0: zwei Lösungen'];
export function discriminant(random) {
    const way = integer(random, 0, 6);
    if (way > 5) { const half = integer(random, 1, 12); return typed(`x² ${pick(random, ['+', MINUS])} ${2 * half}x + c = 0 hat genau eine Lösung.  c = ?`, half * half, `Dann ist b² = 4c. b² ist ${4 * half * half}, und ${4 * half * half} : 4 = ${half * half}.`); }
    if (way === 5) {
        const root = integer(random, 1, 9), off = pick(random, [-1, 1]) * integer(random, 1, 9), many = integer(random, 0, 2), end = [MINUS + root * root, '0', String(root * root)][many];
        return typed(`Wie viele Lösungen hat (x ${signed(off, '')})² = ${end}?`, many, ['Ein Quadrat ist nie kleiner als 0: keine Lösung.', 'Nur 0 hat das Quadrat 0: genau eine Lösung.', `In der Klammer kann ${root} oder ${MINUS}${root} stehen: zwei Lösungen.`][many]);
    }
    const even = way > 2 && integer(random, 0, 2) === 0, half = integer(random, 1, 6), a = even ? 1 : integer(random, 1, 3), b = pick(random, [-1, 1]) * (even ? 2 * half : integer(random, 1, 9)), c = even ? half * half : pick(random, [-1, 1, 1]) * integer(random, 1, 6), four = 4 * a * c, all = b * b - four, sum = `b² = ${b * b} und 4ac = ${whole(four)}. ${b * b} ${four < 0 ? `+ ${-four}` : `${MINUS} ${four}`} = ${whole(all)}.`;
    if (way < 3) return tapped(random, `${inX(a, b, c)} = 0.  b² ${MINUS} 4ac = ?`, whole(all), [whole(b * b + four), whole(-all || 1), whole(all + 2)], sum);
    return typed(`Wie viele Lösungen hat ${inX(a, b, c)} = 0?`, 1 + Math.sign(all), `${sum} ${HOW_MANY[1 + Math.sign(all)]}.`);
}

const TURNED = [[2, 0.5], [4, 0.25], [5, 0.2], [10, 0.1], [2.5, 0.4], [1.25, 0.8], [1, 1]], BROKEN = [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6], [3, 7], [5, 2], [7, 3], [4, 3], [5, 3], [3, 2], [7, 2], [5, 4]];
const AS_FRACTION = { 0.5: '1/2', 0.25: '1/4', 0.2: '1/5', 0.1: '1/10', 0.4: '2/5', 0.8: '4/5', 2.5: '5/2', 1.25: '5/4' }, broken = (value) => (value < 0 ? MINUS : '') + (AS_FRACTION[Math.abs(value)] ?? `${Math.abs(value)}/1`), upsideDown = (m, n) => `Als Bruch: ${broken(m)}. Umgedreht und mit dem anderen Vorzeichen: ${broken(n)}, also ${slope(n)}.`;
const slope = (value) => (value < 0 ? MINUS : '') + commas(Math.abs(value)), lineOf = (m, t) => `y = ${Math.abs(m) === 1 ? (m < 0 ? MINUS : '') : slope(m)}x ${signed(t, '')}`;
export function rightAngles(random) {
    const way = integer(random, 0, 5), [one, other] = pick(random, TURNED.flatMap(([m, n]) => (m === n ? [[m, n]] : [[m, n], [n, m]]))), side = pick(random, [-1, 1]), m = side * one, n = -side * other, [t, u, v, w] = Array.from({ length: 4 }, () => pick(random, [-1, 1]) * integer(random, 1, 9));
    if (way === 0) return tapped(random, `Senkrecht zu einer Geraden mit Steigung ${slope(m)}.  Steigung = ?`, slope(n), [slope(-n), slope(-m), slope(m * 2)].filter((each) => each !== slope(n)), upsideDown(m, n));
    if (way < 3) {
        const [top, bottom] = pick(random, BROKEN), sign = side < 0 ? MINUS : '', turned = side < 0 ? '' : MINUS;
        return tapped(random, `Senkrecht zu einer Geraden mit Steigung ${sign}${top}/${bottom}.  Steigung = ?`, `${turned}${bottom}/${top}`, [`${sign}${bottom}/${top}`, `${turned}${top}/${bottom}`], `Dreh den Bruch um und wechsle das Vorzeichen: Aus ${sign}${top}/${bottom} wird ${turned}${bottom}/${top}.`);
    }
    if (way === 3) return tapped(random, `Welche Gerade ist parallel zu ${lineOf(m, t)}?`, lineOf(m, t === u ? -u : u), [lineOf(-m, t), lineOf(one === 1 ? 2 * m : n, w)], `Parallel heißt: dieselbe Steigung. Hier ist sie ${slope(m)}.`);
    return tapped(random, `Welche Gerade steht senkrecht auf ${lineOf(m, t)}?`, lineOf(n, u), [lineOf(-n, v), lineOf(one === 1 ? 2 * n : -m, w)], `Steigung ${slope(m)}. ${upsideDown(m, n)}`);
}
