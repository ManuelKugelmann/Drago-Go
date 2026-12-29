// Counting without counting (class 5), names of quadrilaterals (5), points of a percentage (6), quartiles (7), triangles that match (7), two traits at once (9).
// Placed after LehrplanPLUS Gymnasium Mathematik: 5, 2 and 5; 6, 3; 7, 2 and 4; 9, 3.
import { CONGRUENT, QUADRILATERALS } from '../data/tasks/maths-forms.js';
import { tapped, typed } from './answers.js';
import { integer, pick, shuffled } from './chance.js';
import { MINUS } from './notation.js';

const known = (random, rows) => { const { text, forms: [right, ...wrong], why } = pick(random, rows); return tapped(random, text, right, wrong, why); };
const times = (numbers) => numbers.reduce((all, one) => all * one, 1);

export function counting(random) {
    const way = integer(random, 0, 3), many = integer(random, 2, 3);
    if (way === 0) {
        const signs = integer(random, 3, many === 2 ? 10 : 9), each = Array(many).fill(signs);
        return typed(`Ein Schloss hat ${many} Räder mit je ${signs} Zeichen.  Einstellungen`, times(each), `Für jedes Rad ${signs} Möglichkeiten: ${each.join(' · ')} = ${times(each)}.`);
    }
    if (way === 3) {
        const all = integer(random, 4, 12);
        return typed(`${all} Drachen, jeder spielt einmal gegen jeden.  Spiele`, (all * (all - 1)) / 2, `Jeder hat ${all - 1} Gegner: ${all} · ${all - 1} = ${all * (all - 1)}. So zählt jedes Spiel doppelt, also die Hälfte.`);
    }
    const all = integer(random, many + 1, way === 1 ? 6 : 10), left = Array.from({ length: many }, (_, i) => all - i), right = times(left);
    const what = way === 1 ? `${many === 2 ? 'Zweistellige' : 'Dreistellige'} Zahlen aus den Ziffern 1 bis ${all}, keine doppelt.  Anzahl` : `${all} Drachen fliegen ein Rennen. Platz 1 bis ${many}:  Möglichkeiten`;
    return typed(what, right, `Zuerst ${all} Möglichkeiten, dann immer eine weniger: ${left.join(' · ')} = ${right}.`);
}

export const quadrilaterals = (random) => known(random, QUADRILATERALS);

const STEPS = [[10, 10], [10, 20], [10, 30], [20, 25], [20, 30], [20, 40], [20, 50], [25, 50], [30, 60], [40, 50], [40, 60], [40, 80], [50, 60], [50, 75], [50, 80], [60, 75], [60, 90], [80, 100]].filter(([low, high]) => high > low);
const rise = ([low, high]) => ((high - low) * 100) / low, fall = ([low, high]) => ((high - low) * 100) / high;
export function percentPoints(random) {
    const down = integer(random, 0, 2) === 0, points = integer(random, 0, 1) === 1;
    if (points) {
        const low = integer(random, 5, 60), more = integer(random, 2, 35), [from, to] = down ? [low + more, low] : [low, low + more];
        return typed(`Ein Anteil ${down ? 'fällt' : 'steigt'} von ${from}\u00a0% auf ${to}\u00a0%. Um wie viele Prozentpunkte?`, more, `Prozentpunkte sind einfach der Unterschied: ${low + more} ${MINUS} ${low} = ${more}.`);
    }
    const step = pick(random, STEPS.filter((one) => Number.isInteger((down ? fall : rise)(one)))), [low, high] = step, from = down ? high : low;
    return typed(`Ein Anteil ${down ? 'fällt' : 'steigt'} von ${from}\u00a0% auf ${down ? low : high}\u00a0%. Um wie viel Prozent?`, (down ? fall : rise)(step), `Der Unterschied ist ${high - low}. Vergleiche ihn mit dem Anfang: ${high - low} von ${from} sind ${(down ? fall : rise)(step)}\u00a0%.`);
}

export function quartiles(random) {
    const way = integer(random, 0, 3), start = integer(random, 1, 12), many = way === 3 ? 5 : 7;
    const row = Array.from({ length: many }).reduce((all) => [...all, all.length ? all.at(-1) + integer(random, 1, 6) : start], []);
    if (way === 3) return typed(`Boxplot mit ${row.join(', ')}. Wie lang ist die Box?`, row[3] - row[1], `Die Box reicht vom unteren zum oberen Quartil: ${row[3]} ${MINUS} ${row[1]} = ${row[3] - row[1]}.`);
    const said = `Geordnet: ${row.join(', ')}. `;
    if (way === 2) return typed(`${said} Quartilsabstand`, row[5] - row[1], `Unteres Quartil ${row[1]}, oberes ${row[5]}: ${row[5]} ${MINUS} ${row[1]} = ${row[5] - row[1]}.`);
    return typed(`${said} ${way ? 'Oberes' : 'Unteres'} Quartil`, row[way ? 5 : 1], `Der Median ist ${row[3]}. Das Quartil ist die Mitte ${way ? 'darüber' : 'darunter'}: ${row.slice(way ? 4 : 0, way ? 7 : 3).join(', ')}.`);
}

export function congruent(random) {
    if (integer(random, 0, 1)) return known(random, CONGRUENT);
    const a = integer(random, 2, 9), b = integer(random, 2, 9), fits = integer(random, 0, 1), longest = Math.max(a, b), c = fits ? integer(random, longest, a + b - 1) : a + b + integer(random, 0, 4), [x, y, z] = shuffled(random, [a, b, c]);
    return tapped(random, `Seiten ${x}\u00a0cm, ${y}\u00a0cm und ${z}\u00a0cm: Gibt es so ein Dreieck?`, fits ? 'ja' : 'nein', ['ja', 'nein', 'nur mit 90°'], `Die zwei kürzeren müssen zusammen länger sein: ${a} + ${b} = ${a + b}. ${fits ? `Das ist mehr als ${c}.` : c === a + b ? `Das ist nur gleich ${c}.` : `Das ist weniger als ${c}.`}`);
}

const TRAITS = [['singen', 'tanzen'], ['malen', 'lesen'], ['fliegen', 'schwimmen'], ['backen', 'kochen']];
export function fourField(random) {
    const [one, other] = pick(random, TRAITS), both = integer(random, 2, 20), first = both + integer(random, 3, 25), second = both + integer(random, 3, 25), some = first + second - both, all = Math.ceil((some + integer(random, 3, 20)) / 10) * 10;
    const said = `Von ${all} Drachen ${one} ${first}, ${other} ${second}, ${both} beides. `, way = integer(random, 0, 2);
    if (way === 0) return typed(`${said} Nur ${one}`, first - both, `Wer beides kann, zählt nicht dazu: ${first} ${MINUS} ${both} = ${first - both}.`);
    const why = `Mindestens eines: ${first} + ${second} ${MINUS} ${both} = ${some}.`;
    return way === 1 ? typed(`${said} Mindestens eines`, some, `Sonst zählt „beides“ doppelt: ${first} + ${second} ${MINUS} ${both} = ${some}.`) : typed(`${said} Keines`, all - some, `${why} Der Rest: ${all} ${MINUS} ${some} = ${all - some}.`);
}
