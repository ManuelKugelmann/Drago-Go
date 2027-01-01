// Classes 10 and 11: solids with a tip and the sphere, chance in several stages, radians, zeros of products (10); asymptotes, chance under a condition, average rate of change, highest and lowest points (11).
// Placed after LehrplanPLUS Gymnasium Mathematik: 10, 2 to 5; 11, 2, 3 and 4.2. What holds π is asked as "how many times π", so nobody multiplies by 3,14 in the head.
import { tapped, typed } from './answers.js';
import { integer, pick, shuffled } from './chance.js';
import { turningFigure, zerosFigure } from './graph-figures.js';
import { MINUS, whole } from './notation.js';
import { sharePartFigure, solidFigure, treeFigure } from './shape-figures.js';

const GAP = '\u00a0', gcd = (a, b) => (b ? gcd(b, a % b) : a);
const fraction = (top, bottom) => { const by = gcd(top, bottom); return `${top / by}/${bottom / by}`; };
/** The fraction as it came, and shortened where it can be: "6/20 = 3/10". */
const shortened = (top, bottom) => (gcd(top, bottom) > 1 ? `${top}/${bottom} = ${fraction(top, bottom)}` : `${top}/${bottom}`);
const fractions = (random, question, [top, bottom], wrong, why, figure = null) => tapped(random, question, fraction(top, bottom), wrong.filter(([a, b]) => a > 0 && a < b && a * bottom !== b * top).map(([a, b]) => fraction(a, b)), why, figure);

export function solids(random) {
    const way = integer(random, 0, 4), high = integer(random, 2, 12), r = integer(random, 2, 9);
    if (way < 2) {
        const base = integer(random, 2, 12) * 3, all = base * high, right = all / 3;
        return tapped(random, `Pyramide: Grundfläche ${base}${GAP}cm², Höhe ${high}${GAP}cm.  Volumen = ?`, `${right}${GAP}cm³`, [all, all / 2, right + base, right + high].filter(Number.isInteger).map((one) => `${one}${GAP}cm³`), `Ein Drittel von Grundfläche mal Höhe: ${base} · ${high} = ${all}. ${all} : 3 = ${right}.`, solidFigure('pyramid', { g: `Grundfläche ${base}${GAP}cm²`, h: `h = ${high}${GAP}cm` }));
    }
    if (way === 2) {
        const h = r % 3 ? 3 * integer(random, 1, 4) : high, all = r * r * h;
        return typed(`Kegel: Radius ${r}${GAP}cm, Höhe ${h}${GAP}cm.  Volumen = ? · π${GAP}cm³`, all / 3, `Ein Drittel vom Zylinder: ${r} · ${r} · ${h} = ${all}. ${all} : 3 = ${all / 3}.`, solidFigure('cone', { r: `r = ${r}${GAP}cm`, h: `h = ${h}${GAP}cm` }));
    }
    if (way === 3) return typed(`Kugel: Radius ${r}${GAP}cm.  Oberfläche = ? · π${GAP}cm²`, 4 * r * r, `Oberfläche = 4 · r² · π. ${r} · ${r} = ${r * r}, und 4 · ${r * r} = ${4 * r * r}.`, solidFigure('ball', { r: `r = ${r}${GAP}cm` }));
    const third = integer(random, 1, 3), radius = 3 * third, cube = radius ** 3;
    return typed(`Kugel: Radius ${radius}${GAP}cm.  Volumen = ? · π${GAP}cm³`, (4 * cube) / 3, `Volumen = 4/3 · r³ · π. ${radius} · ${radius} · ${radius} = ${cube}. ${cube} : 3 = ${cube / 3}, mal 4 = ${(4 * cube) / 3}.`, solidFigure('ball', { r: `r = ${radius}${GAP}cm` }));
}

const COLOURS = ['rot', 'blau', 'grün', 'gelb'];
export function stages(random) {
    const some = integer(random, 2, 6), rest = integer(random, 2, 6), all = some + rest, back = integer(random, 0, 1), one = pick(random, COLOURS), other = pick(random, COLOURS.filter((each) => each !== one));
    const next = back ? [some, all] : [some - 1, all - 1], right = [some * next[0], all * next[1]], known = [[some * (back ? some - 1 : some), all * (back ? all - 1 : all)], [some, all], [right[0] + 1, right[1]], [2 * some - 1, 2 * all - 1]];
    return fractions(random, `Beutel: ${some} ${one}e, ${rest} ${other}e. Zwei ${back ? 'mit' : 'ohne'} Zurücklegen.  P(beide ${one}) = ?`, right, known, `Erst ${some}/${all}, dann ${next[0]}/${next[1]}. Beides mal: ${shortened(...right)}.`, treeFigure([one, other], [`${some}/${all}`, `${next[0]}/${next[1]}`]));
}

const ARCS = [[30, 1, 6], [45, 1, 4], [60, 1, 3], [90, 1, 2], [120, 2, 3], [135, 3, 4], [150, 5, 6], [180, 1, 1], [210, 7, 6], [225, 5, 4], [240, 4, 3], [270, 3, 2], [300, 5, 3], [315, 7, 4], [330, 11, 6], [360, 2, 1]];
const arc = ([, top, bottom]) => `${top > 1 ? top : ''}π${bottom > 1 ? `/${bottom}` : ''}`;
export function radians(random) {
    const at = integer(random, 0, ARCS.length - 1), right = ARCS[at], near = [at - 1, at + 1, at + 2, at - 2].filter((one) => ARCS[one]).map((one) => ARCS[one]);
    const why = right[0] % 180 ? `180° sind π. Und ${right[0]}/180 = ${right[1]}/${right[2]}.` : `180° sind π, 360° sind 2π.`;
    if (!integer(random, 0, 2)) { // how long the arc over that angle is
        const [degrees, top, bottom] = right, times = integer(random, 1, Math.floor(24 / bottom)), radius = bottom * times;
        return typed(`Radius ${radius}${GAP}cm, Winkel ${degrees}°.  Bogen = ? · π cm`, top * times, `${degrees}° sind im Bogenmaß ${arc(right)}. Der Bogen ist Winkel mal Radius: ${arc(right)} · ${radius} = ${top * times === 1 ? '' : top * times}π.`);
    }
    if (integer(random, 0, 1)) return tapped(random, `${right[0]}° im Bogenmaß = ?`, arc(right), near.map(arc), why);
    return tapped(random, `${arc(right)} in Grad = ?`, `${right[0]}°`, near.map(([degrees]) => `${degrees}°`), why);
}

const bracket = (zero) => `(x ${zero < 0 ? '+' : MINUS} ${Math.abs(zero)})`;
export function manyZeros(random) {
    const way = integer(random, 0, 2), a = integer(random, 1, 9), b = integer(random, 1, 9);
    if (way === 0) {
        const near = integer(random, 1, 6), far = integer(random, near + 3, 9), [low, right] = pick(random, [[-b, a], [-b, a], [near, far], [-far, -near]]); // on both sides of 0, or both on one: then the largest is not the one with the minus
        return tapped(random, `f(x) = ${shuffled(random, [low, right]).map(bracket).join(' · ')};  größte Nullstelle = ?`, whole(right), [whole(low), whole(-low === right ? right + 1 : -low), whole(-right)], `Ein Faktor muss 0 sein: x = ${whole(low)} oder x = ${whole(right)}.`, zerosFigure(low, right));
    }
    if (way === 1) { // with a plus the other zero lies below 0, so 0 is the largest
        const n = a + 1, plus = integer(random, 0, 2) === 0, term = plus ? pick(random, [`x² + ${n}x`, `${n}x + x²`]) : pick(random, [`x² ${MINUS} ${n}x`, `${MINUS}${n}x + x²`]);
        return typed(`f(x) = ${term};  größte Nullstelle`, plus ? 0 : n, `x ausklammern: x · (x ${plus ? '+' : MINUS} ${n}). Also x = 0 oder x = ${plus ? MINUS : ''}${n}.`, plus ? zerosFigure(-n, 0) : zerosFigure(0, n));
    }
    const [first, second] = [integer(random, 2, 4), integer(random, 2, 4)];
    return typed(`f(x) = x${'⁰¹²³⁴'[first]} · ${bracket(a)}${'⁰¹²³⁴'[second]};  Grad`, first + second, `Beim Malnehmen zählst du die Hochzahlen zusammen: ${first} + ${second} = ${first + second}.`);
}

export function asymptotes(random) {
    const below = integer(random, 1, 5), level = integer(random, 2, 6), at = integer(random, 1, 9), plus = integer(random, 1, 9), top = level * below, x = (many) => `${many > 1 ? many : ''}x`;
    const f = `f(x) = (${x(top)} + ${plus}) : (${x(below)} ${MINUS} ${below * at})`;
    if (integer(random, 0, 1)) return typed(`${f};  senkrechte Asymptote bei x`, at, `Durch 0 geht es nicht: ${x(below)} ${MINUS} ${below * at} = 0, also x = ${at}.`);
    return typed(`${f};  waagrechte Asymptote bei y`, level, `Für große x zählt nur, was vor dem x steht: ${top} : ${below} = ${level}.`);
}

const TRAITS = [['fliegen', 'Flieger', 'blau'], ['schwimmen', 'Schwimmer', 'grün'], ['singen', 'Sänger', 'klein'], ['schlafen', 'Schläfer', 'alt'], ['lesen', 'Leser', 'jung']];
export function given(random) {
    const [does, who, trait] = pick(random, TRAITS), all = integer(random, 4, 12) * 5, some = integer(random, 2, all / 5 - 1) * 5, both = integer(random, 1, some - 1);
    return fractions(random, `${some} von ${all} Drachen ${does}, ${both} davon ${trait}.  P(${who} ist ${trait}) = ?`, [both, some], [[both, all], [some, all], [some - both, some], [both + 1, some]], `Es zählen nur die ${some}, die ${does}: ${shortened(both, some)}.`, some > 20 ? null : sharePartFigure(both, some, shortened(both, some)));
}

export function turning(random) {
    const at = integer(random, 1, 9), up = integer(random, 0, 1), a = integer(random, 1, 4), plus = integer(random, 1, 9), x = (many) => `${many > 1 ? many : ''}x`;
    const f = up ? `${x(a)}² ${MINUS} ${2 * a * at}x + ${plus}` : `${MINUS}${x(a)}² + ${2 * a * at}x + ${plus}`, slope = up ? `${2 * a}x ${MINUS} ${2 * a * at}` : `${MINUS}${2 * a}x + ${2 * a * at}`;
    return typed(`f(x) = ${f};  ${up ? 'Tiefpunkt' : 'Hochpunkt'} bei x`, at, `f′(x) = ${slope}. Das ist 0 bei x = ${2 * a * at} : ${2 * a} = ${at}.`, turningFigure(plus, up ? a : -a, at));
}

const COURSES = [ // so much after one time, so much after another; the unit of the time, of the value, of both together
    { at: (time, value) => `nach ${time}\u00a0h ${value}\u00a0km`, asks: 'Im Mittel je Stunde?' },
    { at: (time, value) => `nach ${time}\u00a0min ${value}\u00a0Liter`, asks: 'Im Mittel je Minute?' },
    { at: (time, value) => `nach ${time}\u00a0s ${value}\u00a0m`, asks: 'Im Mittel je Sekunde?' },
];
/** How much it grows at every step between two places, and what becomes of that when they move together. */
export function averageRate(random) {
    const way = integer(random, 0, 3), k = integer(random, 1, 3), from = integer(random, 0, 4), far = integer(random, 2, 5), to = from + far;
    if (way === 0) {
        const { at, asks } = pick(random, COURSES), rate = integer(random, 3, 30), start = integer(random, 1, 9) * 5, early = from + 1, late = early + far, end = start + rate * far, says = `${at(early, start)}, ${at(late, end)}`;
        return typed(`${says[0].toUpperCase()}${says.slice(1)}.  ${asks}`, rate, `${end} ${MINUS} ${start} = ${end - start} sind dazugekommen, in ${late} ${MINUS} ${early} = ${far}. ${end - start} : ${far} = ${rate}.`);
    }
    if (way === 1) {
        const x = from + 1, slope = 2 * k * x, many = k > 1 ? k : '';
        return typed(`f(x) = ${many}x². Von ${x} bis ${x} + h im Mittel: ${slope} + ${many}h.  f′(${x})`, slope, `Rücken die Punkte zusammen, geht h gegen 0. Dann bleibt von ${slope} + ${many}h nur ${slope}.`);
    }
    const c = integer(random, 0, 9), f = (x) => k * x * x + c, grown = f(to) - f(from);
    return typed(`f(x) = ${k > 1 ? k : ''}x²${c ? ` + ${c}` : ''};  mittlere Änderungsrate von x = ${from} bis x = ${to}`, grown / far, `f(${to}) ${MINUS} f(${from}) = ${f(to)} ${MINUS} ${f(from)} = ${grown}. Geteilt durch ${to} ${MINUS} ${from} = ${far}: ${grown} : ${far} = ${grown / far}.`);
}
