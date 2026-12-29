// Maths of the Gymnasium from grade 7 up, as far as it fits a quick answer. Each generator takes (random)
// and returns a task. Where a topic sits in the LehrplanPLUS is noted in src/data/curriculum.js.
import { integer, pick } from './chance.js';
import { typed, tapped } from './answers.js';
import { whole, decimal } from './notation.js';
import { areaFigure, slopeFigure, squareFigure, turnFigure, valueFigure } from './graph-figures.js';
import { rootFigure, sharePartFigure, sidesFigure } from './shape-figures.js';
import { derivedFigure, growFigure, stepsFigure } from './written-figures.js';
import { DIE_EVENTS, URN_COLOURS, ANGLE_VALUES, ROOT_POWERS, TRIPLES } from '../data/maths-upper.js';

const SUPERSCRIPT = ['⁰', '¹', '²', '³', '⁴'];
const LOG_BASES = [['₂', 2, 8], ['₃', 3, 4], ['₄', 4, 4], ['₅', 5, 3], ['₁₀', 10, 4]]; // sign, base, highest exponent
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const fraction = (top, bottom) => `${top / gcd(top, bottom)}/${bottom / gcd(top, bottom)}`;
const share = (top, bottom) => (gcd(top, bottom) > 1 ? `${top}/${bottom} = ${fraction(top, bottom)}` : `${top}/${bottom}`);

// (x + 3)², (x − 3)², (x + 3) · (x − 3)
export function binomial(random) {
    const a = integer(random, 2, 9);
    const [double, square] = [2 * a, a * a];
    return [
        () => tapped(random, `(x + ${a})² = ?`, `x² + ${double}x + ${square}`, [`x² + ${square}`, `x² + ${a}x + ${square}`, `x² + ${double}x + ${double}`], `(a + b)² = a² + 2ab + b². Hier: 2 · ${a} = ${double} und ${a} · ${a} = ${square}.`, squareFigure(a)),
        () => tapped(random, `(x − ${a})² = ?`, `x² − ${double}x + ${square}`, [`x² − ${square}`, `x² + ${double}x + ${square}`, `x² − ${double}x − ${square}`], `(a − b)² = a² − 2ab + b². Hier: 2 · ${a} = ${double} und ${a} · ${a} = ${square}.`),
        () => tapped(random, `(x + ${a}) · (x − ${a}) = ?`, `x² − ${square}`, [`x² + ${square}`, `x² − ${double}x + ${square}`, `x² − ${double}`], `(a + b) · (a − b) = a² − b². Hier: ${a} · ${a} = ${square}.`),
    ][integer(random, 0, 2)]();
}

// One throw of a die, or one ball out of a bag: favourable by possible.
export function laplace(random) {
    if (integer(random, 0, 1)) {
        const { text, faces } = pick(random, DIE_EVENTS);
        const hits = faces.length;
        return tapped(random, `Du würfelst einmal.  P(${text}) = ?`, fraction(hits, 6), [fraction(6 - hits, 6), fraction(hits, 12), fraction(hits + 1, 6)],
            `Es ${hits === 1 ? 'passt' : 'passen'} ${hits} von 6 Seiten (${faces.join(', ')}): ${share(hits, 6)}.`, sharePartFigure(hits, 6, share(hits, 6)));
    }
    const first = integer(random, 0, URN_COLOURS.length - 1);
    const [wanted, other] = [URN_COLOURS[first], URN_COLOURS[(first + integer(random, 1, URN_COLOURS.length - 1)) % URN_COLOURS.length]];
    const hits = integer(random, 2, 7);
    const rest = hits + integer(random, 1, 5);
    const all = hits + rest;
    return tapped(random, `Beutel: ${hits} ${wanted.many}, ${rest} ${other.many} Kugeln. Du ziehst eine.  P(${wanted.one}) = ?`, fraction(hits, all), [fraction(rest, all), fraction(hits, rest)],
        `Es sind ${hits} von ${hits} + ${rest} = ${all} Kugeln: ${share(hits, all)}.`, sharePartFigure(hits, all, share(hits, all)));
}

export function squareRoot(random) {
    const root = integer(random, 2, 20);
    return typed(`√${root * root}`, root, `Welche Zahl mal sich selbst ist ${root * root}? ${root} · ${root} = ${root * root}.`, rootFigure(root, String(root * root)));
}

export function squareEquation(random) {
    const x = integer(random, 2, 15);
    return typed(`x² = ${x * x};  x > 0;  x`, x, `Zieh die Wurzel: ${x} · ${x} = ${x * x}, also x = ${x}.`, stepsFigure([['x²', x * x, '√'], ['x', x]]));
}

// A right triangle with whole sides: the hypotenuse or one of the legs is asked.
export function pythagoras(random) {
    const [a, b, c] = pick(random, TRIPLES);
    return integer(random, 0, 1)
        ? typed(`Rechtwinkliges Dreieck: a = ${a}, b = ${b};  c`, c, `c² = a² + b² = ${a * a} + ${b * b} = ${c * c}. Die Wurzel davon ist ${c}.`, sidesFigure([b, a], [`b = ${b}`, `a = ${a}`, `c = ${c}`], 2))
        : typed(`Rechtwinkliges Dreieck: c = ${c}, a = ${a};  b`, b, `b² = c² − a² = ${c * c} − ${a * a} = ${b * b}. Die Wurzel davon ist ${b}.`, sidesFigure([b, a], [`b = ${b}`, `a = ${a}`, `c = ${c}`], 0));
}

/** So many x, as one writes it: x, 2x, 3x. */
const ofX = (many) => (many === 1 ? 'x' : `${many}x`);

// f(x) = x² + 3 or f(x) = x² + 3x at a whole place.
export function quadraticValue(random) {
    const b = integer(random, 1, 9);
    const x = integer(random, 2, 9);
    return integer(random, 0, 1)
        ? typed(`f(x) = x² + ${b};  f(${x})`, x * x + b, `Setz ${x} für x ein: ${x} · ${x} = ${x * x}. ${x * x} + ${b} = ${x * x + b}.`, valueFigure([b, 0, 1], x))
        : typed(`f(x) = x² + ${ofX(b)};  f(${x})`, x * x + b * x, `Setz ${x} für x ein: ${x} · ${x} = ${x * x} und ${b} · ${x} = ${b * x}. Zusammen ${x * x + b * x}.`, valueFigure([0, b, 1], x));
}

// sin, cos, tan as ratios of the sides.
export function rightTriangleRatio(random) {
    const [a, b, hypotenuse] = pick(random, TRIPLES.filter(([p, q, r]) => gcd(gcd(p, q), r) === 1));
    const [opposite, adjacent] = integer(random, 0, 1) ? [a, b] : [b, a];
    const ratios = { sin: `${opposite}/${hypotenuse}`, cos: `${adjacent}/${hypotenuse}`, tan: `${opposite}/${adjacent}` };
    const name = pick(random, Object.keys(ratios));
    return tapped(random, `Gegenkathete ${opposite}, Ankathete ${adjacent}, Hypotenuse ${hypotenuse}.  ${name} α = ?`, ratios[name], Object.values(ratios), `${{ sin: 'sin = Gegenkathete : Hypotenuse', cos: 'cos = Ankathete : Hypotenuse', tan: 'tan = Gegenkathete : Ankathete' }[name]}, also ${ratios[name]}.`, sidesFigure([adjacent, opposite], [`${adjacent}`, `${opposite}`, `${hypotenuse}`, 'α']));
}

// 16 hoch ½, 27 hoch ⅓: a root written as a power.
export function rootPower(random) {
    const [base, sign, parts, root] = pick(random, ROOT_POWERS);
    const wrong = [base / parts, root + 1, root * 2, root - 1].filter((each) => Number.isInteger(each) && each > 0);
    return tapped(random, `${whole(base)} hoch ${sign} = ?`, String(root), wrong.map(String), `Hoch ${sign} heißt: die ${parts}. Wurzel. ${Array(parts).fill(root).join(' · ')} = ${whole(base)}, also ${root}.`, parts === 2 ? rootFigure(root, whole(base)) : null);
}

export function logValue(random) {
    const [sign, base, highest] = pick(random, LOG_BASES);
    const exponent = integer(random, 0, highest);
    return typed(`log${sign} ${whole(base ** exponent)}`, exponent, `Frag: ${base} hoch wie viel ist ${whole(base ** exponent)}? Hoch ${exponent}.`, growFigure(1, base, exponent, { counted: true }));
}

export function growth(random) {
    const [word, factor, longest] = pick(random, [['verdoppelt', 2, 6], ['verdreifacht', 3, 4], ['halbiert', 2, 5]]);
    const start = integer(random, 1, 9);
    const hours = integer(random, 2, longest);
    if (word === 'halbiert') return typed(`Start ${start * factor ** hours}, ${word} sich jede Stunde.  Wert nach ${hours} Stunden`, start, `In ${hours} Stunden wird durch ${factor ** hours} geteilt: ${start * factor ** hours} : ${factor ** hours} = ${start}.`, growFigure(start * factor ** hours, factor, hours, { down: true }));
    return typed(`Start ${start}, ${word} sich jede Stunde.  Wert nach ${hours} Stunden`, start * factor ** hours, `In ${hours} Stunden wird es ${factor ** hours}\u2011mal so viel: ${start} · ${factor ** hours} = ${start * factor ** hours}.`, growFigure(start, factor, hours));
}

// sin and cos at the angles with the values 0, ±0,5 and ±1.
export function angleValue(random) {
    const show = (halves) => (halves < 0 ? '−' : '') + decimal(Math.abs(halves) * 50);
    const [name, degrees, halves] = pick(random, ANGLE_VALUES);
    return tapped(random, `${name} ${degrees}° = ?`, show(halves), [-halves, 0, 1, 2, -1, -2].map(show),
        `Denk an den Einheitskreis: Bei ${degrees}° ist der ${name === 'sin' ? 'y' : 'x'}-Wert ${show(halves)}.`, turnFigure(degrees, name, show(halves)));
}

export function slope(random) {
    const [x, y] = [integer(random, 0, 4), integer(random, 0, 9)];
    const [step, rise] = [integer(random, 1, 4), integer(random, 1, 5)];
    return typed(`Steigung der Geraden durch (${x}|${y}) und (${x + step}|${y + rise * step})`, rise, `Hoch durch rechts: ${y + rise * step} − ${y} = ${rise * step} und ${x + step} − ${x} = ${step}. ${rise * step} : ${step} = ${rise}.`, slopeFigure([x, y], step, rise * step));
}

// f(x) = 3x² or f(x) = 2x³ + 4x, derived at a whole place.
export function derivative(random) {
    const a = integer(random, 2, 5);
    const power = integer(random, 2, 3);
    const b = integer(random, 0, 9);
    const x = integer(random, 1, 3);
    return typed(`f(x) = ${a}x${SUPERSCRIPT[power]}${b ? ` + ${ofX(b)}` : ''};  f′(${x})`, a * power * x ** (power - 1) + b,
        `f′(x) = ${a * power}x${power === 3 ? '²' : ''}${b ? ` + ${b}` : ''}. Mit x = ${x}: ${a * power * x ** (power - 1) + b}.`,
        derivedFigure(`${a}x${SUPERSCRIPT[power]}${b ? ` + ${ofX(b)}` : ''}`, `${a * power}x${power === 3 ? '²' : ''}${b ? ` + ${b}` : ''}`, x, a * power * x ** (power - 1) + b));
}

export function dotProduct(random) {
    const vector = () => {
        const numbers = [0, 1, 2].map(() => integer(random, 0, 5));
        if (!numbers.some(Boolean)) numbers[integer(random, 0, 2)] = 1; // with nothing but zeros there is nothing to reckon
        return numbers;
    };
    const [a, b] = [vector(), vector()];
    return typed(`(${a.join('|')}) ∘ (${b.join('|')})`, a.reduce((sum, each, index) => sum + each * b[index], 0),
        `Stelle mal Stelle, dann zusammen: ${a.map((each, index) => `${each} · ${b[index]}`).join(' + ')} = ${a.reduce((sum, each, index) => sum + each * b[index], 0)}.`,
        stepsFigure([...a.map((each, index) => [`${each} · ${b[index]}`, each * b[index]]), ['zusammen', a.reduce((sum, each, index) => sum + each * b[index], 0)]], [...a.map((each, index) => [`${each} · ${b[index]}`, '?']), ['zusammen', '?']]));
}

export function expectedValue(random) {
    const n = pick(random, [10, 20, 50, 100]);
    const tenths = integer(random, 1, 9);
    return typed(`Binomialverteilt mit n = ${n}, p = ${decimal(tenths * 10)};  Erwartungswert`, (n * tenths) / 10, `Erwartungswert = n · p = ${n} · ${decimal(tenths * 10)} = ${(n * tenths) / 10}.`);
}

// The area under a·xⁿ from 0 to a whole number; a is chosen so that the result is whole.
export function integral(random) {
    const power = integer(random, 1, 3);
    const a = (power + 1) * integer(random, 1, 3);
    const to = integer(random, 1, 3);
    return typed(`∫₀${SUPERSCRIPT[to]} ${a}x${power > 1 ? SUPERSCRIPT[power] : ''} dx`, (a / (power + 1)) * to ** (power + 1),
        `Stammfunktion: ${ofX(a / (power + 1))}${SUPERSCRIPT[power + 1]}. Bei ${to} ist sie ${(a / (power + 1)) * to ** (power + 1)}, bei 0 ist sie 0.`, areaFigure(power, a, to, (a / (power + 1)) * to ** (power + 1)));
}
