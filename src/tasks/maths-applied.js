// Maths tasks that put to use what a class has learned: three equations with three unknowns (class 9), numbers in a term found from what is known about its graph, and derivative and integral
// at work: the largest box, the cheapest number, what has flowed in, how far something rolls (class 13). Placed after LehrplanPLUS Gymnasium Mathematik: 9, 2.2; 13, 4.
import { typed } from './answers.js';
import { integer, pick } from './chance.js';
import { MINUS, whole } from './notation.js';

const GAP = '\u00a0', HIGH = '⁰¹²³⁴⁵⁶⁷⁸⁹', many = (number) => (number > 1 ? number : '');
const at = (x, y) => `(${whole(x)}${GAP}|${GAP}${whole(y)})`;

const UNKNOWN = [
    (random) => { // every two of them together
        const [x, y, z] = [0, 1, 2].map(() => integer(random, 1, 15)), all = x + y + z, [name, right, others] = pick(random, [['x', x, y + z], ['y', y, x + z], ['z', z, x + y]]);
        return [`x + y = ${x + y}, y + z = ${y + z}, x + z = ${x + z}.  ${name}`, right, `Alle drei zusammen: 2 · (x + y + z) = ${2 * all}, also x + y + z = ${all}. Und ${all} ${MINUS} ${others} = ${right}.`];
    },
    (random) => {
        const y = integer(random, 1, 9), more = integer(random, 1, 9), x = y + more, z = integer(random, 1, 15), [name, right] = pick(random, [['x', x], ['y', y]]);
        return [`x + y + z = ${x + y + z}, z = ${z}, x ${MINUS} y = ${more}.  ${name}`, right, `Setz z ein: x + y = ${x + y}. Dazu x ${MINUS} y = ${more}, das macht 2x = ${2 * x}. Also x = ${x} und y = ${y}.`];
    },
    (random) => { // a parabola through three points
        const a = integer(random, 1, 6), b = integer(random, 1, 9), c = integer(random, 1, 9), [right, left] = [a + b + c, a - b + c], first = integer(random, 0, 1);
        const why = first ? `Zusammen: 2a + ${2 * c} = ${whole(right + left)}, also a = ${a}.` : `Abgezogen: 2b = ${right - left}, also b = ${b}.`;
        return [`y = ax² + bx + ${c} durch P${at(1, right)} und Q${at(-1, left)}.  ${first ? 'a' : 'b'}`, first ? a : b, `P: a + b + ${c} = ${right}. Q: a ${MINUS} b + ${c} = ${whole(left)}. ${why}`];
    },
];
export function threeEquations(random) {
    return typed(...pick(random, UNKNOWN)(random));
}

const FOUND = [
    (random) => { const m = integer(random, 1, 12), c = integer(random, 1, 9); return [`f(x) = x² ${MINUS} ax + ${c} hat bei x = ${m} den Tiefpunkt.  a`, 2 * m, `f′(x) = 2x ${MINUS} a. Bei x = ${m} ist das 0: ${2 * m} ${MINUS} a = 0, also a = ${2 * m}.`]; },
    (random) => { const x = integer(random, 1, 3), a = integer(random, 2, 9), n = 3 * x * x; return [`f(x) = ax³ hat bei x = ${x} die Steigung ${n * a}.  a`, a, `f′(x) = 3ax². Bei x = ${x} sind das ${n}a. Aus ${n}a = ${n * a} wird a = ${a}.`]; },
    (random) => { const x = integer(random, 1, 9), c = integer(random, 1, 9); return [`f(x) = x³ ${MINUS} ax² + ${c}x hat bei x = ${x} den Wendepunkt.  a`, 3 * x, `f″(x) = 6x ${MINUS} 2a. Bei x = ${x} ist das 0: 2a = ${6 * x}, also a = ${3 * x}.`]; },
    (random) => { const x = integer(random, 1, 5), c = integer(random, 1, 9); return [`f(x) = x³ ${MINUS} ax + ${c} hat bei x = ${x} einen Tiefpunkt.  a`, 3 * x * x, `f′(x) = 3x² ${MINUS} a. Bei x = ${x} ist das 0: 3 · ${x * x} = a, also a = ${3 * x * x}.`]; },
    (random) => {
        const [power, to] = pick(random, [[1, 2], [1, 4], [1, 6], [2, 3], [2, 6]]), a = integer(random, 2, 9), n = to ** (power + 1) / (power + 1), up = power + 1;
        return [`∫₀${HIGH[to]} ax${power > 1 ? HIGH[power] : ''} dx = ${n * a}.  a`, a, `Stammfunktion: a · x${HIGH[up]} : ${up}. Bei x = ${to} sind das ${n}a. Aus ${n}a = ${n * a} wird a = ${a}.`];
    },
    (random) => { const x = integer(random, 1, 12); return [`f(x) = (x ${MINUS} a) · eˣ hat bei x = ${x} den Tiefpunkt.  a`, x + 1, `f′(x) = (x ${MINUS} a + 1) · eˣ. Das ist 0, wenn a um 1 größer ist als x: a = ${x + 1}.`]; },
    (random) => {
        const a = integer(random, 1, 9), b = integer(random, 1, 9), first = integer(random, 0, 1);
        return [`f(x) = ax² + bx mit f(1) = ${a + b} und f′(1) = ${2 * a + b}.  ${first ? 'a' : 'b'}`, first ? a : b, `a + b = ${a + b} und 2a + b = ${2 * a + b}. Der Unterschied ist a = ${a}${first ? '.' : `, also b = ${b}.`}`];
    },
];
export function foundParameter(random) {
    return typed(...pick(random, FOUND)(random));
}

const USED = [
    (random) => {
        const x = integer(random, 1, 12), side = 6 * x;
        return [`Pappe ${side} · ${side} cm, an jeder Ecke x · x weg.  Größte Schachtel bei x`, x, `Inhalt: x · (${side} ${MINUS} 2x)². Ableitung: (${side} ${MINUS} 2x) · (${side} ${MINUS} 6x). Sie ist 0 bei x = ${x}. Bei x = ${side / 2} bleibt nichts übrig.`];
    },
    (random) => { const x = integer(random, 1, 9), high = 3 * x * x; return [`Rechteck zwischen den Achsen und y = ${high} ${MINUS} x².  Größte Fläche bei x`, x, `Fläche: x · (${high} ${MINUS} x²). Ableitung: ${high} ${MINUS} 3x². Sie ist 0 bei x² = ${x * x}, also x = ${x}.`]; },
    (random) => { const x = integer(random, 2, 12), a = integer(random, 1, 5); return [`Kosten je Stück: ${many(a)}x + ${a * x * x} : x.  Am kleinsten bei x`, x, `Ableitung: ${a} ${MINUS} ${a * x * x} : x². Sie ist 0 bei x² = ${x * x}, also x = ${x}.`]; },
    (random) => {
        const x = integer(random, 5, 30), off = integer(random, 1, Math.min(20, Math.floor((x * x) / 10) - 1)) * 10, most = integer(random, 0, 1), term = `${2 * x}x ${MINUS} x² ${MINUS} ${off}`, why = `Ableitung: ${2 * x} ${MINUS} 2x. Sie ist 0 bei x = ${x}.`;
        return most ? [`Gewinn in €: ${term}.  Größter Gewinn`, x * x - off, `${why} Dort sind es ${2 * x * x} ${MINUS} ${x * x} ${MINUS} ${off} = ${x * x - off}.`] : [`Gewinn in €: ${term}.  Am größten bei x`, x, why];
    },
    (random) => {
        const half = integer(random, 1, 6), to = integer(random, 2, 6), s = integer(random, 1, 9) * 10, more = half * to * to;
        return [`Im Fass sind ${s} Liter. Zufluss: ${2 * half}t Liter je min.  Liter nach ${to} min`, s + more, `Das Integral von ${2 * half}t ist ${many(half)}t². Bei t = ${to} sind das ${more} Liter. Und ${s} + ${more} = ${s + more}.`];
    },
    (random) => {
        const [slower, to] = pick(random, [[1, 10], [1, 12], [1, 16], [1, 20], [2, 5], [2, 7], [2, 8], [2, 10], [3, 4], [3, 6], [3, 10], [4, 3], [4, 5], [4, 7]]), v = slower * to;
        return [`Ein Wagen bremst: v(t) = ${v} ${MINUS} ${many(slower)}t (in m/s).  Weg bis zum Halt in m`, (v * to) / 2, `Er hält bei t = ${to}. Das Integral von 0 bis ${to} ist ein Dreieck: ${to} · ${v} : 2 = ${(v * to) / 2}.`];
    },
    (random) => {
        const [third, to] = pick(random, [[1, 2], [1, 3], [1, 4], [2, 2], [2, 3], [3, 2], [4, 2]]), b = integer(random, 1, 9), way = third * to ** 3 + b * to;
        return [`Ein Drache fliegt: v(t) = ${3 * third}t² + ${b} (in m/s).  Weg in ${to} s in m`, way, `Stammfunktion: ${many(third)}t³ + ${many(b)}t. Bei t = ${to} sind das ${third * to ** 3} + ${b * to} = ${way}, bei 0 ist sie 0.`];
    },
];
export function calculusUsed(random) {
    return typed(...pick(random, USED)(random));
}
