// Diagrams with their numbers (class 6), terms and equations with x below the line (8), sine and cosine rule (9).
// Placed after LehrplanPLUS Gymnasium Mathematik 6 (3), 8 and 9.
import { CHARTS, TRIANGLE_RULES } from '../data/tasks/maths-forms.js';
import { known, tapped, typed } from './answers.js';
import { integer, pick } from './chance.js';
import { decimal, MINUS } from './notation.js';
import { stepsFigure } from './written-figures.js';

const WHO = ['Kinder', 'Drachen', 'Bücher', 'Bäume', 'Räder', 'Äpfel'];
export function charts(random) {
    const way = integer(random, 0, 4), share = integer(random, 1, 18) * 5, part = decimal(share * 360);
    if (way === 4) return known(random, CHARTS);
    if (way === 0) return typed(`Kreisdiagramm: Ein Teil ist ${share}\u00a0% groß. Wie viel Grad hat er?`, part, `Der ganze Kreis hat 360°, 1 % davon sind 3,6°. ${share} · 3,6 = ${part}.`);
    if (way === 1) return typed(`Kreisdiagramm: Ein Teil hat ${part}°. Wie viel Prozent sind das?`, share, `1 % vom Kreis sind 3,6°. ${part} : 3,6 = ${share}.`);
    const one = pick(random, [10, 20, 50, 100, 200, 500]), who = pick(random, WHO), high = integer(random, 3, 19); // in half centimetres
    if (way === 2) return typed(`Säulendiagramm: 1\u00a0cm steht für ${one} ${who}. Wie viele sind ${decimal(high * 50)}\u00a0cm?`, (high * one) / 2, `Für jeden Zentimeter ${one}: ${decimal(high * 50)} · ${one} = ${(high * one) / 2}.`);
    return typed(`Säulendiagramm: 1\u00a0cm steht für ${one} ${who}. Wie viele cm für ${high * one}?`, high, `Wie oft passt ${one} hinein? ${high * one} : ${one} = ${high}.`);
}

/** Terms with x below the line: cut down, widened, added, divided. Asked for the one number that is missing, so it is typed. */
export function fractionTerms(random) {
    const way = integer(random, 0, 6), k = integer(random, 2, 9), a = integer(random, 2, 7), m = integer(random, 2, 6), c = integer(random, 2, 9);
    if (way === 0) return typed(`${a * k}x²/(${a}x) = ? · x`, k, `Oben und unten durch ${a}x teilen: ${a * k} : ${a} = ${k}, und aus x² wird x.`);
    if (way === 1) return typed(`${a * k}x/(${a}x²) = ?/x`, k, `Oben und unten durch ${a}x teilen: ${a * k} : ${a} = ${k}, und unten bleibt x.`);
    if (way === 2) return typed(`${k}/(x + ${c}) = ?/(${m}x + ${m * c})`, k * m, `Der neue Nenner ist ${m} · (x + ${c}). Nimm auch den Zähler mal ${m}: ${k} · ${m} = ${k * m}.`);
    if (way === 3) return typed(`(${m}x + ${m * c})/(x + ${c}) = ?`, m, `Oben ${m} ausklammern: ${m} · (x + ${c}). Die Klammer kürzt sich weg, es bleibt ${m}.`);
    if (way === 4) return typed(`(${a * k}/x) : (${a}/x) = ?`, k, `Geteilt heißt mal den Kehrbruch: ${a * k}/x · x/${a}. Das x kürzt sich weg: ${a * k} : ${a} = ${k}.`);
    const less = way === 6 && k * m > c, all = less ? k * m - c : k * m + c, sign = less ? MINUS : '+'; // on the larger of the two bottoms
    return typed(`${k}/x ${sign} ${c}/(${m}x) = ?/(${m}x)`, all, `${k}/x ist ${k * m}/(${m}x). Dann ${k * m} ${sign} ${c} = ${all}.`);
}

export function fractionEquation(random) {
    const way = integer(random, 0, 4), x = integer(random, 2, 12), by = integer(random, 2, 9), add = integer(random, 1, 9), top = x * by, first = [`${top}/x + ${add}`, by + add, `${MINUS} ${add}`];
    if (way === 0) return typed(`${top}/x = ${by};  x`, x, `Mal x: ${top} = ${by}x. Dann durch ${by}: x = ${x}.`, stepsFigure([[`${top}/x`, by, '· x'], [top, `${by}x`, `: ${by}`], ['x', x]]));
    if (way === 1) { const below = by * (x + add); return typed(`${below}/(x + ${add}) = ${by};  x`, x, `${below} : ${by} = ${x + add}, so viel ist die Klammer. x = ${x + add} ${MINUS} ${add} = ${x}.`, stepsFigure([[`${below}/(x + ${add})`, by], [`x + ${add}`, x + add, `${MINUS} ${add}`], ['x', x]])); }
    if (way === 2) { const over = by * x; return typed(`(x + ${over})/x = ${by + 1};  x`, x, `Mal x: x + ${over} = ${by + 1}x. Minus x: ${over} = ${by}x. Dann durch ${by}: x = ${x}.`, stepsFigure([[`(x + ${over})/x`, by + 1, '· x'], [`x + ${over}`, `${by + 1}x`, `${MINUS} x`], [over, `${by}x`, `: ${by}`], ['x', x]])); }
    if (way === 3) return typed(`${top}/x + ${add} = ${by + add};  x`, x, `Zuerst minus ${add}: ${top}/x = ${by}. Mal x und durch ${by}: x = ${x}.`, stepsFigure([first, [`${top}/x`, by, '· x'], [top, `${by}x`, `: ${by}`], ['x', x]], [first, [`${top}/x`, '?']]));
    return typed(`${top}/(x ${MINUS} ${x}): Welche Zahl darf man für x nicht einsetzen?`, x, `Durch 0 kann man nicht teilen. x ${MINUS} ${x} ist genau dann 0, wenn x = ${x} ist.`);
}

// Two sides, the third where they meet at 60 or 120 degrees: all whole.
const MEET = [[60, 3, 8, 7], [60, 5, 8, 7], [60, 7, 15, 13], [60, 8, 15, 13], [60, 5, 21, 19], [60, 16, 21, 19], [120, 3, 5, 7], [120, 7, 8, 13], [120, 5, 16, 19]];
const HALF = { 60: '0,5', 120: `${MINUS}0,5` };
export function triangleRules(random) {
    const way = integer(random, 0, 4);
    if (way === 4) return known(random, TRIANGLE_RULES);
    if (way < 2) { // a : sin α = b : sin β
        const wide = integer(random, 1, 4) * 10, low = integer(random, 2, 9), other = low === 9 ? 6 : integer(random, low + 1, 9), [a, b] = [low, other].map((tenths) => (wide * tenths) / 10);
        return typed(`Dreieck: a = ${a}\u00a0cm, sin\u00a0α = 0,${low}, sin\u00a0β = 0,${other}.  b in cm`, b, `Sinussatz: a : sin α = b : sin β. ${a} : 0,${low} = ${wide}, und ${wide} · 0,${other} = ${b}.`);
    }
    const [angle, one, two, three] = pick(random, MEET), times = integer(random, 1, 4), [a, b, c] = [one, two, three].map((side) => side * times), turned = integer(random, 0, 1), [first, second] = turned ? [b, a] : [a, b];
    if (way === 2) return typed(`Dreieck: a = ${first}\u00a0cm, b = ${second}\u00a0cm, γ = ${angle}°.  c in cm`, c, `Kosinussatz: c² = ${first * first} + ${second * second} ${angle === 60 ? MINUS : '+'} ${a * b} = ${c * c}, denn cos ${angle}° = ${HALF[angle]}. Die Wurzel ist ${c}.`);
    return tapped(random, `Dreieck: a = ${first}\u00a0cm, b = ${second}\u00a0cm, c = ${c}\u00a0cm.  γ = ?`, `${angle}°`, ['60°', '90°', '120°'], `Bei 90° wäre c² = a² + b² = ${a * a + b * b}. Hier ist c² = ${c * c}, also ist γ ${angle === 60 ? 'kleiner' : 'größer'}.`);
}
