// More maths tasks about something that is drawn (maths-seen.js): tally lists and bar charts, patterns that go on, mirror images (LehrplanPLUS Grundschule Mathematik 1/2 and 3/4: 2.3, 2.4, 4.1).
//   { kind: 'tally', rows: [[name, many]] } | { kind: 'bars', rows: [[name, many]], step: from stroke to stroke, ten of them }
//   { kind: 'row', shapes: ['circle' | 'triangle' | 'square'], next } what comes next stands there as "?"
//   { kind: 'half', wide: [squares beside the mirror, row by row] } | { kind: 'fold', name, turns: the lines it can be folded at, degrees }
import { COUNTED, FOLDS, UNITS } from '../data/tasks/maths-seen.js';
import { tapped, typed } from './answers.js';
import { integer, pick, shuffled } from './chance.js';
import { MINUS } from './notation.js';

const showing = (task, seen) => ({ ...task, seen });
const TENTHS = 10;

const bundles = (many) => {
    const full = Math.floor(many / 5), rest = many % 5;
    if (!full) return `Zähl die Striche: Es sind ${many}.`;
    const fives = full === 1 ? 'Ein Bündel sind 5' : `${full} Bündel sind ${full * 5}`;
    return rest ? `${fives}, und ${rest} dazu: ${full * 5} + ${rest} = ${many}.` : `${fives}.`;
};
/** What the dragons like best: strokes in bundles of five, from class 2 on also as bars at a scale. */
export function tallies(random, { from, max }) {
    const bars = from > 2 || (from > 1 && integer(random, 0, 1) === 1), step = !bars ? 1 : from > 3 ? pick(random, [20, 50, 100]) : from > 2 ? pick(random, [5, 10]) : pick(random, [1, 2]);
    const most = bars ? TENTHS : from > 1 ? 18 : Math.min(12, max - 1), low = integer(random, 2, most - 4), others = shuffled(random, [low + integer(random, 1, 2), low + integer(random, 3, 4)]);
    const names = shuffled(random, COUNTED).slice(0, 3), numbers = shuffled(random, [low, ...others]).map((one) => one * step), rows = names.map((name, at) => [name, numbers[at]]), seen = bars ? { kind: 'bars', rows, step } : { kind: 'tally', rows };
    const how = from < 2 ? pick(random, ['one', 'one', 'most']) : pick(random, ['one', 'more', 'both']), [first, second] = shuffled(random, rows).slice(0, 2).sort((a, b) => b[1] - a[1]), told = `${first[0]} ${first[1]}, ${second[0]} ${second[1]}`;
    if (how === 'most') {
        const [top] = rows.toSorted((a, b) => b[1] - a[1]);
        return showing(tapped(random, 'Was mögen die meisten Drachen?', top[0], names, `${rows.map((row) => row.join(' ')).join(', ')}: Am meisten Striche sind bei ${top[0]}.`), seen);
    }
    if (how === 'more' || (how === 'both' && first[1] + second[1] > max)) return showing(typed(`Wie viele Drachen mehr mögen ${first[0]} als ${second[0]}?`, first[1] - second[1], `${told}: ${first[1]} ${MINUS} ${second[1]} = ${first[1] - second[1]}.`), seen);
    if (how === 'both') return showing(typed(`${first[0]} und ${second[0]}: Wie viele Drachen sind das zusammen?`, first[1] + second[1], `${told}: ${first[1]} + ${second[1]} = ${first[1] + second[1]}.`), seen);
    const [name, many] = pick(random, rows), strokes = many / step;
    return showing(typed(`Wie viele Drachen mögen ${name}?`, many, bars ? `Von Strich zu Strich sind es ${step}. Der Balken ist ${strokes} Striche lang${step > 1 ? `: ${strokes} · ${step} = ${many}` : ''}.` : bundles(many)), seen);
}

const SHAPE = { circle: ['Kreis', 'der'], triangle: ['Dreieck', 'das'], square: ['Quadrat', 'das'] };
export function patterns(random, { from }) {
    const unit = pick(random, UNITS.filter((one) => one.from <= from)).unit, names = shuffled(random, Object.keys(SHAPE)), kinds = [...unit].map((letter) => names['abc'.indexOf(letter)]);
    const shapes = Array.from({ length: 2 * kinds.length + integer(random, 0, Math.min(kinds.length - 1, 9 - 2 * kinds.length)) }, (_, n) => kinds[n % kinds.length]), [next, article] = SHAPE[kinds[shapes.length % kinds.length]];
    return showing(tapped(random, 'Wie geht das Muster weiter?', next, names.map((name) => SHAPE[name][0]), `Es wiederholt sich immer: ${kinds.map((name) => SHAPE[name][0]).join(', ')}. Jetzt kommt ${article} ${next}.`), { kind: 'row', shapes, next: kinds[shapes.length % kinds.length] });
}

export function mirrors(random, { from }) {
    if (from > 2 && integer(random, 0, 1)) {
        const { name, turns, why } = pick(random, FOLDS);
        return showing(typed('Wie viele Symmetrieachsen hat diese Form?', turns.length, why), { kind: 'fold', name, turns });
    }
    const wide = [integer(random, 1, 3), integer(random, 1, 3), integer(random, 1, 3), ...(from > 1 ? [integer(random, 0, 3)] : [])], half = wide.reduce((all, one) => all + one, 0);
    return showing(typed('Die Linie ist ein Spiegel.  Wie viele Kästchen hat das ganze Bild?', 2 * half, `Im Spiegel sind es noch einmal so viele: ${half} + ${half} = ${2 * half}.`), { kind: 'half', wide });
}
