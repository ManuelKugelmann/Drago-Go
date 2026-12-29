// Maths tasks that link what came before: all four operations with fractions and decimals (class 6), parabolas in use (9), graphs moved and stretched, limits (11), sine, root and logarithm
// derived (12). Placed after LehrplanPLUS Gymnasium Mathematik: 6, 1.5; 9, 2.2; 11, 1; 12, 1.3, 4.2 and 4.3.
import { tapped, typed } from './answers.js';
import { integer, pick, shuffled } from './chance.js';
import { MINUS, decimal, whole } from './notation.js';

const GAP = '\u00a0', HIGH = '⁰¹²³⁴⁵⁶⁷⁸⁹', many = (number) => (number > 1 ? number : ''), tenths = (number) => decimal(number * 10);
const at = (x, y) => `(${whole(x)}${GAP}|${GAP}${whole(y)})`;

const TO_WHOLE = [[0.25, 4], [0.5, 2], [0.2, 5], [2.5, 4], [1.25, 8], [1.5, 2], [0.75, 4]], PARTS = [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6], [3, 8]];
const LINKED = [
    (random) => { // the same factor twice: together it is taken ten times
        const some = integer(random, 1, 9) * 10 + integer(random, 1, 9), x = tenths(some), n = integer(random, 2, 8), plus = integer(random, 0, 1), first = plus ? 10 - n : 10 + n;
        return [`${x} · ${first} ${plus ? '+' : MINUS} ${x} · ${n}`, some, `${x} steht in beiden: ${first} ${plus ? '+' : MINUS} ${n} = 10. Und ${x} · 10 = ${some}.`];
    },
    (random) => { // changing places
        const [a, b] = pick(random, TO_WHOLE), n = integer(random, 3, 19), x = decimal(a * 100);
        return [`${x} · ${n} · ${b}`, a * b * n, `Tausche: ${x} · ${b} = ${a * b}. Und ${a * b} · ${n} = ${a * b * n}.`];
    },
    (random) => {
        const [p, q] = pick(random, [...PARTS, [1, 2], [1, 3], [1, 4]]), k = q * integer(random, 2, 9), part = (k / q) * p, plus = integer(random, 0, 1), s = plus ? integer(random, 2, 30) : part + integer(random, 2, 30), all = plus ? s + part : s - part;
        return [`${s} ${plus ? '+' : MINUS} ${p}/${q} · ${k}`, all, `Punkt vor Strich: ${p}/${q} · ${k} = ${part}. Dann ${s} ${plus ? '+' : MINUS} ${part} = ${all}.`];
    },
    (random) => {
        const w = integer(random, 2, 9), a = integer(random, 0, w - 1) * 10 + integer(random, 1, 9), b = w * 10 - a, n = integer(random, 3, 12), [x, y] = [a, b].map(tenths);
        return [`(${x} + ${y}) · ${n}`, w * n, `Erst die Klammer: ${x} + ${y} = ${w}. Dann ${w} · ${n} = ${w * n}.`];
    },
    (random) => {
        const x = integer(random, 0, 4) * 10 + 5, n = 2 * integer(random, 1, 6), taken = (x * n) / 10, s = taken + integer(random, 1, 20);
        return [`${MINUS}${tenths(x)} · ${n} + ${s}`, s - taken, `Punkt vor Strich: ${MINUS}${tenths(x)} · ${n} = ${MINUS}${taken}. Dann ${MINUS}${taken} + ${s} = ${s - taken}.`];
    },
    (random) => { // a share of a share
        const [p, q] = pick(random, PARTS), [r, s] = pick(random, PARTS), least = q * s, all = least * integer(random, 1, Math.max(1, Math.floor(120 / least))), first = (all / q) * p;
        if (first % s) return [`${p}/${q} von ${all}`, first, `${all} : ${q} = ${all / q}. Und ${all / q} · ${p} = ${first}.`];
        return [`Von ${all} Drachen fliegen ${p}/${q}, und davon singen ${r}/${s}. Wie viele singen?`, (first / s) * r, `${p}/${q} von ${all} sind ${first}. Und ${r}/${s} von ${first} sind ${(first / s) * r}.`];
    },
];
export function linkedTerms(random) {
    return typed(...pick(random, LINKED)(random));
}

const USES = [
    (random) => { const a = integer(random, 2, 20); return [`Rechteck mit ${4 * a}${GAP}m Zaun ringsum.  Größte Fläche in m²`, a * a, `Fläche = x · (${2 * a} ${MINUS} x). Der Scheitel liegt in der Mitte bei x = ${a}: ${a} · ${a} = ${a * a}.`]; },
    (random) => { const a = integer(random, 2, 15); return [`Rechteck an einer Mauer, ${4 * a}${GAP}m Zaun für 3 Seiten.  Größte Fläche in m²`, 2 * a * a, `Fläche = x · (${4 * a} ${MINUS} 2x). Der Scheitel liegt bei x = ${a}: ${a} · ${2 * a} = ${2 * a * a}.`]; },
    (random) => { const a = integer(random, 3, 20); return [`Zwei Zahlen sind zusammen ${2 * a}.  Ihr größtes Produkt`, a * a, `x · (${2 * a} ${MINUS} x) ist am größten in der Mitte bei x = ${a}: ${a} · ${a} = ${a * a}.`]; },
    (random) => {
        const up = integer(random, 1, 6), text = `Ball: Höhe = ${10 * up}t ${MINUS} 5t² (in m und s).  `;
        if (integer(random, 0, 1)) return [`${text}Er landet nach wie vielen s?`, 2 * up, `Am Boden ist die Höhe 0: 5t · (${2 * up} ${MINUS} t) = 0. Das passt bei t = ${2 * up}.`];
        return [`${text}Größte Höhe`, 5 * up * up, `Er fliegt ${2 * up} Sekunden, ganz oben ist er in der Mitte bei t = ${up}: ${10 * up * up} ${MINUS} ${5 * up * up} = ${5 * up * up}.`];
    },
    (random) => {
        const x = integer(random, 2, 12), d = integer(random, 1, 9) * (integer(random, 0, 1) && x > 2 ? -1 : 1), more = d < 0 ? Math.max(d, 1 - x) : d, y = x + more, sign = more < 0 ? MINUS : '+', far = Math.abs(more);
        return [`${x * y} : x = x ${sign} ${far};  positive Lösung`, x, `Mal x: ${x * y} = x² ${sign} ${many(far)}x. Das passt bei x = ${x}, denn ${x} · ${y} = ${x * y}.`];
    },
    (random) => {
        const x = integer(random, 3, 12), other = integer(random, 1, x - 1), m = x - other, t = x * other;
        return [`y = x² und y = ${many(m)}x + ${t} schneiden sich.  x > 0`, x, `Beide gleich: x² = ${many(m)}x + ${t}. Das passt bei x = ${x}: ${x * x} = ${m * x} + ${t}.`];
    },
];
export function parabolaUses(random) {
    return typed(...pick(random, USES)(random));
}

const MOVED = [
    ['liegt um {n} weiter rechts als', (n) => [`f(x ${MINUS} ${n})`, `f(x + ${n})`, `f(x) + ${n}`], 'In der Klammer geht es andersherum: Bei x = {n} steht nun, was vorher bei x = 0 stand.'],
    ['liegt um {n} weiter links als', (n) => [`f(x + ${n})`, `f(x ${MINUS} ${n})`, `f(x) ${MINUS} ${n}`], 'In der Klammer geht es andersherum: Bei x = −{n} steht nun, was vorher bei x = 0 stand.'],
    ['liegt um {n} höher als', (n) => [`f(x) + ${n}`, `f(x + ${n})`, `${n} · f(x)`], 'Jeder y-Wert wird um {n} größer. Das steht hinter f(x).'],
    ['liegt um {n} tiefer als', (n) => [`f(x) ${MINUS} ${n}`, `f(x ${MINUS} ${n})`, `f(x) : ${n}`], 'Jeder y-Wert wird um {n} kleiner. Das steht hinter f(x).'],
    ['ist {n}-mal so hoch wie', (n) => [`${n} · f(x)`, `f(${n}x)`, `f(x) + ${n}`], 'Jeder y-Wert wird mit {n} malgenommen. Das steht vor f(x).'],
    ['ist {n}-mal so breit wie', (n) => [`f(x : ${n})`, `f(${n}x)`, `${n} · f(x)`], 'In der Klammer geht es andersherum: Was bei x stand, steht nun bei {n} · x.'],
    ['ist {n}-mal so schmal wie', (n) => [`f(${n}x)`, `f(x : ${n})`, `f(x) : ${n}`], 'In der Klammer geht es andersherum: Was bei {n} · x stand, steht nun schon bei x.'],
];
const MIRRORED = [
    ['an der x-Achse', `${MINUS}f(x)`, 'Aus jedem y-Wert wird sein Gegenteil. Das Minus steht vor f(x).'], ['an der y-Achse', `f(${MINUS}x)`, 'Links und rechts tauschen: Aus x wird −x. Das Minus steht in der Klammer.'],
    ['am Ursprung', `${MINUS}f(${MINUS}x)`, 'Beides dreht sich um, x und y: ein Minus in der Klammer und eins davor.'],
];
export function movedGraph(random) {
    const way = integer(random, 0, 4), n = integer(random, 2, 9);
    if (!way) { const [where, right, why] = pick(random, MIRRORED); return tapped(random, `Welcher Graph ist f(x), ${where} gespiegelt?`, right, MIRRORED.map(([, one]) => one), why); }
    if (way < 3) { const [text, forms, why] = pick(random, MOVED), [right, ...wrong] = forms(n), said = (line) => line.replaceAll('{n}', n); return tapped(random, `Welcher Graph ${said(text)} f(x)?`, right, wrong, said(why)); }
    const x = integer(random, -5, 5), y = integer(random, 1, 9), inside = integer(random, 0, 1), up = integer(random, 0, 1) ? 1 : -1, sign = up > 0 ? '+' : MINUS;
    const [term, right, wrong, why] = inside
        ? [`f(x ${sign} ${n})`, at(x - up * n, y), [at(x + up * n, y), at(x, y + up * n)], `In der Klammer geht es andersherum: ${n} nach ${up > 0 ? 'links' : 'rechts'}. ${whole(x)} ${up > 0 ? MINUS : '+'} ${n} = ${whole(x - up * n)}.`]
        : [`f(x) ${sign} ${n}`, at(x, y + up * n), [at(x + up * n, y), at(x, y - up * n)], `Hinter f(x) heißt: ${n} nach ${up > 0 ? 'oben' : 'unten'}. ${y} ${sign} ${n} = ${whole(y + up * n)}.`];
    return tapped(random, `Wo landet P${at(x, y)}, wenn aus f(x) der Graph ${term} wird?`, right, wrong, why);
}

const FAR = ['+∞', `${MINUS}∞`, '0'];
export function limits(random) {
    const way = integer(random, 0, 3), a = integer(random, 1, 20), b = integer(random, 2, 9);
    if (way === 0) return typed(`f(x) = ${a} ${integer(random, 0, 1) ? '+' : MINUS} ${b} : x;  Grenzwert für x → +∞`, a, `${b} : x wird fast 0, wenn x riesig ist. Übrig bleibt ${a}.`);
    if (way === 1) { const part = `${b} · 0,${integer(random, 1, 9)}ˣ`; return typed(`f(x) = ${part} + ${a};  Grenzwert für x → +∞`, a, `${part} wird immer kleiner und fast 0. Übrig bleibt ${a}.`); }
    if (way === 2) {
        const s = integer(random, 1, 6), m = integer(random, 2, 5), t = integer(random, 1, 9), both = m * s + t;
        return typed(`f(x) = ${m}x + ${t} bis x = ${s}, danach x + c.  Stetig für c`, both - s, `Bei x = ${s} müssen beide gleich sein: ${m} · ${s} + ${t} = ${both}. Also ${s} + c = ${both}, und c = ${both - s}.`);
    }
    const high = integer(random, 2, 5), k = integer(random, 2, 6), down = integer(random, 0, 1), left = integer(random, 0, 1), power = `x${HIGH[high]}`, grows = !(left && high % 2), up = grows !== Boolean(down), lead = `${down ? MINUS : ''}${k}${power}`, right = FAR[up ? 0 : 1];
    return tapped(random, `Wo geht f(x) = ${lead} + ${b}x hin für x → ${left ? MINUS : '+'}∞?`, right, FAR, `Die größte Hochzahl entscheidet: ${lead}. Dort ${grows ? `wird ${power} riesig` : `geht ${power} weit unter 0`}, also ${right}.`);
}

export function waveSlope(random) {
    const way = integer(random, 0, 2), a = integer(random, 2, 9), b = integer(random, 2, 5), c = integer(random, 2, 12);
    if (way === 0) return typed(`f(x) = ${a} · sin(${b}x);  f′(0)`, a * b, `Aus sin(${b}x) wird ${b} · cos(${b}x), und cos(0) = 1: ${a} · ${b} = ${a * b}.`);
    if (way === 1) return typed(`f(x) = ${c}x + ${a} · sin(x);  f′(0)`, c + a, `f′(x) = ${c} + ${a} · cos(x), und cos(0) = 1: ${c} + ${a} = ${c + a}.`);
    const sine = integer(random, 0, 1), inside = integer(random, 0, 1), n = inside ? b : a, arg = inside ? `${b}x` : 'x', term = (sign, name) => `${sign}${n} · ${name}(${arg})`, right = sine ? term('', 'cos') : term(MINUS, 'sin');
    const rule = sine ? 'Aus sin wird cos' : 'Aus cos wird −sin', more = inside ? `Die ${b} vor dem x kommt als Faktor davor.` : `Der Faktor ${a} bleibt stehen.`;
    return tapped(random, `Welche Ableitung hat f(x) = ${inside ? '' : `${a} · `}${sine ? 'sin' : 'cos'}(${arg})?`, right, sine ? [term(MINUS, 'cos'), term(MINUS, 'sin')] : [term('', 'sin'), term(MINUS, 'cos')], `${rule}. ${more}`);
}

const TURNED_BACK = [['eˣ', 'ln(x)', ['1 : eˣ', '−eˣ'], 'ln fragt genau danach: e hoch wie viel? So kommst du von eˣ zurück zu x.'], ['ln(x)', 'eˣ', ['1 : x', '−ln(x)'], 'e hoch ln(x) ist wieder x. So macht eˣ den ln rückgängig.'],
    ['x² für x ≥ 0', '√x', ['1 : x²', '−x²'], 'Die Wurzel macht das Quadrat rückgängig: √(x²) = x für x ≥ 0.'], ['√x', 'x²', ['1 : √x', '−√x'], 'Das Quadrat macht die Wurzel rückgängig: (√x)² = x. Sie gilt für x ≥ 0.']];
export function rootsAndLogs(random) {
    const way = integer(random, 0, 5), k = integer(random, 1, 9);
    if (way === 0) { const r = integer(random, 1, 6), a = 2 * r * k; return typed(`f(x) = ${a} · √x;  f′(${r * r})`, k, `Aus √x wird 1 : (2 · √x), und √${r * r} = ${r}: ${a} : (2 · ${r}) = ${k}.`); }
    if (way === 1) { const x = integer(random, 2, 9); return typed(`f(x) = ${x * k} · ln(x);  f′(${x})`, k, `Aus ln(x) wird 1 : x. Also ${x * k} : ${x} = ${k}.`); }
    if (way === 2) { const x = integer(random, 2, 9), c = integer(random, 1, 9); return typed(`f(x) = ${many(c)}x + ${x * k} · ln(x);  f′(${x})`, c + k, `f′(x) = ${c} + ${x * k} : x. Und ${x * k} : ${x} = ${k}, zusammen ${c + k}.`); }
    if (way === 3) { const n = integer(random, 2, 12); return tapped(random, `Welche Ableitung hat f(x) = ln(${n}x)?`, '1 : x', [`${n} : x`, `1 : (${n}x)`], `Innen kommt ${n} heraus: ${n} : (${n}x). Gekürzt bleibt 1 : x.`); }
    if (way === 4) { const [f, right, wrong, why] = pick(random, TURNED_BACK); return tapped(random, `Welche Umkehrfunktion hat f(x) = ${f}?`, right, wrong, why); }
    const a = integer(random, 2, 9), b = integer(random, 1, 9), plus = integer(random, 0, 1), [sign, back] = plus ? ['+', MINUS] : [MINUS, '+'];
    return tapped(random, `Welche Umkehrfunktion hat f(x) = ${a}x ${sign} ${b}?`, `(x ${back} ${b}) : ${a}`, shuffled(random, [`(x ${sign} ${b}) : ${a}`, `x : ${a} ${back} ${b}`, `${a}x ${back} ${b}`]), `Geh rückwärts: erst ${back === MINUS ? 'minus' : 'plus'} ${b}, dann geteilt durch ${a}.`);
}
