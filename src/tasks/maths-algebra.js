// Powers of fractions and with a minus above (class 6), terms put together (7), lines that cross and inequalities (8), figures made larger and the vertex of a parabola (9).
// Placed after LehrplanPLUS Gymnasium Mathematik: 6, 1.4; 7, 1; 8, 2; 9, 2 and 4.
import { tapped, typed } from './answers.js';
import { integer, pick, shuffled } from './chance.js';
import { meetingFigure, vertexFigure } from './graph-figures.js';
import { MINUS } from './notation.js';
import { linesFigure, stepsFigure } from './written-figures.js';

const GAP = '\u00a0', RAISED = '⁰¹²³⁴';
export function powerBelow(random) {
    const way = integer(random, 0, 4), high = integer(random, 2, 3);
    if (way < 2) { // (2/3)²
        const bottom = integer(random, 3, high === 2 ? 9 : 5), top = integer(random, 1, bottom - 1), right = [top ** high, bottom ** high];
        const above = Array(high).fill(top).join(' · '), below = Array(high).fill(bottom).join(' · ');
        return tapped(random, `(${top}/${bottom})${RAISED[high]} = ?`, right.join('/'), [`${top * high}/${bottom * high}`, `${right[0]}/${bottom}`, `${top}/${right[1]}`, `${right[0] + 1}/${right[1]}`], `Oben und unten: ${above} = ${right[0]} und ${below} = ${right[1]}.`);
    }
    if (way < 4) { // 2⁻³
        const base = integer(random, 2, high === 2 ? 9 : 5), right = base ** high;
        return tapped(random, `${base}⁻${RAISED[high]} = ?`, `1/${right}`, [`1/${base * high}`, `1/${base + high}`, `1/${right * base}`, `1/${right + 1}`], `Das Minus oben macht einen Bruch daraus: 1/${base}${RAISED[high]}. ${Array(high).fill(base).join(' · ')} = ${right}.`);
    }
    const places = integer(random, 1, 4), tenth = (count) => `0,${'0'.repeat(count - 1)}1`;
    return tapped(random, `10⁻${RAISED[places]} = ?`, tenth(places), [tenth(places + 1), places > 1 ? tenth(places - 1) : '0,2'], `Das Minus oben macht einen Bruch daraus: 1/${10 ** places}. Die 1 steht an der ${places}. Stelle hinter dem Komma.`);
}

/** 3x − 4 as it is written. x: how many of them, never 0. */
function term(x, alone) {
    const first = `${x < 0 ? MINUS : ''}${Math.abs(x) === 1 ? '' : Math.abs(x)}x`;
    return alone ? `${first} ${alone < 0 ? MINUS : '+'} ${Math.abs(alone)}` : first;
}
export function expand(random) {
    const way = integer(random, 0, 2), a = integer(random, 2, 9), b = integer(random, 2, 9), sign = pick(random, [1, -1]);
    if (way === 0) { // 4x + 3 + 2x
        const more = sign < 0 ? integer(random, 1, a - 1) : integer(random, 2, 9), x = a + sign * more;
        return tapped(random, `${term(a, b)} ${sign < 0 ? MINUS : '+'} ${term(more)} = ?`, term(x, b), [term(x + b), sign < 0 ? term(a + more, b) : term(a, b + more), term(x, b + 1)], `Nur was ein x hat, gehört zusammen: ${term(a)} ${sign < 0 ? MINUS : '+'} ${term(more)} = ${term(x)}. Die ${b} bleibt.`,
            linesFigure([`${term(a, b)} ${sign < 0 ? MINUS : '+'} ${term(more)}`, `${term(a)} ${sign < 0 ? MINUS : '+'} ${term(more)} + ${b}`, term(x, b)]));
    }
    if (way === 1) { // −3 · (x + 4)
        const before = pick(random, [1, 1, -1]) * a, whole = before * sign * b;
        return tapped(random, `${before < 0 ? MINUS : ''}${a} · (${term(1, sign * b)}) = ?`, term(before, whole), [term(before, sign * b), term(before, -whole), term(1, whole)], `Mal beides in der Klammer: ${term(before)} und ${a} · ${b} = ${a * b}.${before * sign < 0 ? ' Verschiedene Vorzeichen: minus.' : before < 0 ? ' Gleiche Vorzeichen: plus.' : ''}`,
            linesFigure([`${before < 0 ? MINUS : ''}${a} · (${term(1, sign * b)})`, `${term(before)} ${whole < 0 ? MINUS : '+'} ${a} · ${b}`, term(before, whole)], [`${before < 0 ? MINUS : ''}${a} · (${term(1, sign * b)})`, `${term(before)} ? ${a} · ${b}`]));
    }
    const taken = integer(random, 1, a - 1); // 5x − (2x + 3)
    return tapped(random, `${term(a)} ${MINUS} (${term(taken, sign * b)}) = ?`, term(a - taken, -sign * b), [term(a - taken, sign * b), term(a + taken, sign * b)], `Das Minus davor dreht beide Vorzeichen um: ${term(a)} ${MINUS} ${term(taken)} ${sign < 0 ? '+' : MINUS} ${b}.`,
        linesFigure([`${term(a)} ${MINUS} (${term(taken, sign * b)})`, `${term(a)} ${MINUS} ${term(taken)} ${sign < 0 ? '+' : MINUS} ${b}`, term(a - taken, -sign * b)], [`${term(a)} ${MINUS} (${term(taken, sign * b)})`, `${term(a)} ? ${term(taken)} ? ${b}`]));
}

export function lineCross(random) {
    const steep = integer(random, 2, 7), x = integer(random, 1, 9);
    if (integer(random, 0, 1)) return typed(`f(x) = ${term(steep, -steep * x)};  Nullstelle x`, x, `0 = ${term(steep, -steep * x)}, also ${term(steep)} = ${steep * x}. ${steep * x} : ${steep} = ${x}.`, meetingFigure([[-steep * x, steep]], x));
    const flat = integer(random, 1, steep - 1), low = integer(random, 1, 9), high = low + (steep - flat) * x;
    return typed(`y = ${term(steep, low)} und y = ${term(flat, high)};  Schnittpunkt bei x`, x, `${term(steep, low)} = ${term(flat, high)}. ${steep - flat > 1 ? `Das ist ${term(steep - flat)} = ${high - low}, also` : 'Also'} x = ${x}.`, meetingFigure([[low, steep], [high, flat]], x));
}

export function similar(random) {
    const way = integer(random, 0, 3), times = integer(random, 2, 9), of = (one) => `${one}${GAP}${way === 1 ? 'm' : 'cm'}`;
    if (way < 2) {
        const one = integer(random, 2, 6), next = way ? integer(random, 1, 3) : integer(random, 3, 12), other = next === one ? next + 1 : next, right = other * times, wrong = [other + one * times - one, right + other, right + 1, right + 2].filter((each) => each !== right);
        if (way) return tapped(random, `Ein Stab von ${of(other)} wirft ${of(one)} Schatten, ein Turm ${of(one * times)}.  Höhe = ?`, of(right), wrong.map(of), `${one * times} : ${one} = ${times}. Alles ist ${times}-mal so lang: ${times} · ${other} = ${right}.`);
        return tapped(random, `Vergrößert: ${of(one)} werden ${of(one * times)}. Wie lang werden ${of(other)}?`, of(right), wrong.map(of), `${one * times} : ${one} = ${times}. Alles wird ${times}-mal so lang: ${times} · ${other} = ${right}.`);
    }
    const flat = way === 2, many = flat ? times : integer(random, 2, 5), right = many ** (flat ? 2 : 3), says = (one) => `${one}-mal so groß`;
    return tapped(random, `Alle ${flat ? 'Seiten' : 'Kanten'} werden ${many}-mal so lang. Wie groß wird ${flat ? 'die Fläche' : 'das Volumen'}?`, says(right), [many, many * (flat ? 2 : 3), many ** (flat ? 3 : 2), right + 1].map(says), flat ? `Länge und Breite wachsen beide: ${many} · ${many} = ${right}.` : `Länge, Breite und Höhe wachsen: ${many} · ${many} · ${many} = ${right}.`);
}

/** As a help neither the number nor the sign stands there. */
const turnedFigure = (first, x, sign, between = []) => stepsFigure([first, ...between, ['x', x, '', sign]], [first, ...between, ['x', '', '', '?']]);
export function inequality(random) {
    const steep = integer(random, 2, 9), x = integer(random, 2, 9), below = integer(random, 0, 1), turned = integer(random, 0, 2) === 0, add = integer(random, 1, 9), [sign, other] = below ? ['<', '>'] : ['>', '<'];
    if (turned) { // −3x < 12: the sign turns round
        const right = -steep * x;
        return tapped(random, `Was gilt für x?  ${term(-steep)} ${sign} ${MINUS}${steep * x}`, `x ${other} ${x}`, shuffled(random, [`x ${sign} ${x}`, `x ${other} ${MINUS}${x}`, `x ${sign} ${MINUS}${x}`]), `Geteilt durch ${MINUS}${steep}: ${MINUS}${-right} : (${MINUS}${steep}) = ${x}. Beim Teilen durch eine negative Zahl dreht sich das Zeichen um.`, turnedFigure([term(-steep), `${MINUS}${steep * x}`, `: (${MINUS}${steep})`, sign], x, other));
    }
    const all = steep * x + add;
    return tapped(random, `Was gilt für x?  ${term(steep, add)} ${sign} ${all}`, `x ${sign} ${x}`, shuffled(random, [`x ${other} ${x}`, `x ${sign} ${x + add}`, `x ${other} ${x + add}`]), `Zuerst ${MINUS} ${add}: ${term(steep)} ${sign} ${steep * x}. Dann durch ${steep}: x ${sign} ${x}.`, turnedFigure([term(steep, add), all, `${MINUS} ${add}`, sign], x, sign, [[term(steep), steep * x, `: ${steep}`, sign]]));
}

export function vertex(random) {
    const x = integer(random, 1, 9), side = pick(random, [1, -1]), y = integer(random, 1, 9) * pick(random, [1, -1]), signed = (one) => (one < 0 ? `${MINUS}${-one}` : `${one}`), at = (a, b) => `(${signed(a)}${GAP}|${GAP}${signed(b)})`;
    if (integer(random, 0, 2) === 0) return typed(`y = x² ${MINUS} ${2 * x}x ${y < 0 ? MINUS : '+'} ${Math.abs(y)};  x-Wert des Scheitels`, x, `Die Hälfte von ${2 * x}, denn (x ${MINUS} ${x})² = x² ${MINUS} ${2 * x}x + ${x * x}.`);
    return tapped(random, `Wo liegt der Scheitel?  y = (x ${side < 0 ? '+' : MINUS} ${x})² ${y < 0 ? MINUS : '+'} ${Math.abs(y)}`, at(side * x, y), shuffled(random, [at(-side * x, y), at(side * x, -y), at(-side * x, -y)]), `Die Klammer wird 0 bei x = ${signed(side * x)}. Dann ist y = ${signed(y)}.`, vertexFigure(side * x, y, at(side * x, y)));
}
