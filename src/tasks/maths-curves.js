// Maths tasks of classes 7 to 12 about a graph that is drawn (maths-seen.js): which term belongs to it, where its asymptotes lie, how steep its tangent is, what a box plot says
// (LehrplanPLUS Gymnasium Mathematik 7: 4; 8: 2, 3; 9: 2; 10: 3; 11: 4.1).
//   { kind: 'curve', form: 'line' | 'parabola' | 'pole' | 'wave' | 'touched', numbers: what CURVES makes the graph of, ask: 'x' | 'y': the asymptote asked for }
//   { kind: 'boxplot', values: [smallest, quartile, median, quartile, largest], step: from stroke to stroke, twenty of them }
import { WAVES } from '../data/tasks/maths-seen.js';
import { tapped, typed } from './answers.js';
import { integer, pick, shuffled } from './chance.js';
import { MINUS, decimal, whole } from './notation.js';

const showing = (task, seen) => ({ ...task, seen });
export const said = (number) => (number < 0 ? MINUS : '') + decimal(Math.abs(number) * 100), added = (number) => (number ? ` ${number < 0 ? MINUS : '+'} ${said(Math.abs(number))}` : '');
const signed = (random, most) => integer(random, 1, most) * (integer(random, 0, 1) ? 1 : -1);

/** The graphs as functions of x. */
export const CURVES = {
    line: ([m, t]) => (x) => m * x + t,
    parabola: ([side, a, b]) => (x) => side * (x - a) ** 2 + b,
    pole: ([a, b]) => (x) => 1 / (x - a) + b,
    wave: ([high, fast, up, ahead]) => (x) => high * Math.sin(fast * x + (ahead * Math.PI) / 2) + up,
    touched: ([p, q, m, bend]) => (x) => q + m * (x - p) + bend * (x - p) ** 2,
};

export const line = (m, t) => `${m === 1 ? '' : m === -1 ? MINUS : said(m)}x${added(t)}`;
const steps = (m) => `${said(Math.abs(m))} nach ${m > 0 ? 'oben' : 'unten'}`;
const climb = (m) => (Number.isInteger(m) ? `Ein Schritt nach rechts, ${steps(m)}` : `Zwei Schritte nach rechts, ${steps(2 * m)}`);
export function lineTerm(random) {
    const m = pick(random, [-3, -2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2, 3]), t = integer(random, -2, 2), term = line(m, t), seen = { kind: 'curve', form: 'line', numbers: [m, t] }, ask = integer(random, 0, 3);
    if (ask === 0) return showing(tapped(random, 'Wie groß ist die Steigung der Geraden?', said(m), [said(-m), said(m + (m > 0 ? 1 : -1))], `${climb(m)}: Die Steigung ist ${said(m)}.`), seen);
    if (ask === 1) return showing(tapped(random, 'Bei welchem y schneidet die Gerade die y‑Achse?', whole(t), [whole(-t), whole(t + 1), whole(t - 1)], `Auf der y-Achse ist x = 0. Dort geht die Gerade durch y = ${whole(t)}.`), seen);
    return showing(tapped(random, 'Welcher Term gehört zur Geraden?', term, shuffled(random, [line(-m, t), line(m, -t || 1), line(-m, -t || 1)]), `Bei x = 0 ist y = ${whole(t)}. Mit jedem Schritt nach rechts geht es um ${steps(m)}: ${term}.`), seen);
}

export const parabola = (side, a, b) => `${side < 0 ? MINUS : ''}(x${added(-a)})²${added(b)}`;
export function parabolaTerm(random) {
    const side = integer(random, 0, 1) ? 1 : -1, a = signed(random, 4), b = pick(random, [-2, -1, 1]) * side, term = parabola(side, a, b), seen = { kind: 'curve', form: 'parabola', numbers: [side, a, b] }, ask = pick(random, ['x', 'y', null, null]);
    if (ask) {
        const [right, other] = ask === 'x' ? [a, b] : [b, a];
        return showing(tapped(random, `Der Scheitel der Parabel: Wie groß ist ${ask}?`, whole(right), [whole(-right), whole(other), whole(right + 1)], `Der Scheitel ist der ${side > 0 ? 'tiefste' : 'höchste'} Punkt. Er liegt bei (${whole(a)}\u00a0|\u00a0${whole(b)}): ${ask} = ${whole(right)}.`), seen);
    }
    return showing(tapped(random, 'Welcher Term gehört zur Parabel?', term, shuffled(random, [parabola(side, -a, b), ...(integer(random, 0, 1) ? [parabola(side, a, -b), parabola(side, -a, -b)] : [parabola(-side, a, b), parabola(-side, -a, b)])]), `Der Scheitel liegt bei (${whole(a)}\u00a0|\u00a0${whole(b)}), und die Parabel ist nach ${side > 0 ? 'oben' : 'unten'} offen: ${term}.`), seen);
}

export function poleLine(random) {
    const a = signed(random, 3), b = signed(random, 2), ask = pick(random, ['x', 'y']), [x, y] = [`x = ${whole(a)}`, `y = ${whole(b)}`], seen = { kind: 'curve', form: 'pole', numbers: [a, b], ask };
    if (ask === 'x') return showing(tapped(random, 'Welche senkrechte Asymptote hat der Graph?', x, [`x = ${whole(-a)}`, y], `Dort reißt der Graph ab und geht steil nach oben und nach unten: ${x}.`), seen);
    return showing(tapped(random, 'Welche waagrechte Asymptote hat der Graph?', y, [`y = ${whole(-b)}`, x], `Weit links und weit rechts kommt der Graph dieser Geraden immer näher: ${y}.`), seen);
}

export function waveTerm(random) {
    const { term, numbers, why } = pick(random, WAVES), apart = (one) => one.numbers.filter((number, i) => number !== numbers[i]).length;
    const near = shuffled(random, WAVES.filter((one) => one.term !== term)).sort((a, b) => apart(a) - apart(b)); // one that differs in a single thing
    return showing(tapped(random, 'Welcher Term gehört zum Graphen?', term, near.slice(0, 2).map((one) => one.term), `${why}: ${term}.`), { kind: 'curve', form: 'wave', numbers });
}

export function tangentSlope(random) {
    const p = integer(random, -3, 3), q = integer(random, -1, 1), m = pick(random, [-2, -1, -0.5, 0.5, 1, 2]), f = `f′(${whole(p)})`;
    return showing(tapped(random, `Die rote Gerade ist Tangente bei P.  Wie groß ist ${f}?`, said(m), [said(-m), said(m + (m > 0 ? 1 : -1))], `${f} ist die Steigung der Tangente. Ein Schritt nach rechts, ${steps(m)}: ${f} = ${said(m)}.`), { kind: 'curve', form: 'touched', numbers: [p, q, m, pick(random, [-1, 1]) * (Math.abs(m) > 1 ? 1 : 0.5)] });
}

const ASKED = [
    ['der Median', ([, , middle]) => middle, (v) => `Der Strich in der Box steht beim Median: ${v[2]}.`],
    ['das untere Quartil', ([, low]) => low, (v) => `Die Box beginnt beim unteren Quartil: ${v[1]}.`],
    ['das obere Quartil', ([, , , high]) => high, (v) => `Die Box endet beim oberen Quartil: ${v[3]}.`],
    ['die Spannweite', (v) => v[4] - v[0], (v) => `Vom kleinsten bis zum größten Wert: ${v[4]} ${MINUS} ${v[0]} = ${v[4] - v[0]}.`],
    ['der Quartilsabstand', (v) => v[3] - v[1], (v) => `Er ist so groß, wie die Box lang ist: ${v[3]} ${MINUS} ${v[1]} = ${v[3] - v[1]}.`],
];
export function boxPlot(random) {
    const step = pick(random, [1, 1, 2, 5]), from = integer(random, 0, 4), gaps = [0, 0, 0, 0].map(() => integer(random, 2, 4)); // 20 strokes at most, as many as there are on the paper
    const v = gaps.reduce((all, gap) => [...all, all.at(-1) + gap], [from]).map((one) => one * step), [what, value, why] = pick(random, ASKED);
    return showing(typed(`Wie groß ist ${what}?`, value(v), why(v)), { kind: 'boxplot', values: v, step });
}
