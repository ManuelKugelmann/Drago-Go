// Maths tasks about something that is drawn beside the question: dots in their field, rods and cubes, the number line, a clock, money, shapes and bodies (LehrplanPLUS Grundschule
// Mathematik 1/2: 1.1, 2.2, 3.1). `seen` says what is drawn, as pure data; seen-drawing.js draws it, kit/seen.js hangs it up. Without it nobody can answer, so mathsTask only
// asks them where the caller says that it shows pictures.
//   { kind: 'dots', of: places in the field (10, 20, 100), there }
//   { kind: 'blocks', hundreds, tens, ones, turned: the small ones stand first }
//   { kind: 'scale', from, step: from stroke to stroke, strokes, named: [numbers that are written there], at }
//   { kind: 'dial', hour: 1..12, minute, fine: a stroke for every minute }
//   { kind: 'money', pieces: [cents] }
// More of them: maths-patterns.js, maths-plane.js (from class 5 on), maths-space.js, maths-curves.js (from class 7 on).
//   { kind: 'shape', name, turn: degrees } | { kind: 'corners', points: [[x, y] from -1 to 1] }
import { PURSES, SHAPES } from '../data/tasks/maths-seen.js';
import { tapped, typed } from './answers.js';
import { integer, pick, shuffled } from './chance.js';
import { MINUS } from './notation.js';

const showing = (task, seen) => ({ ...task, seen });
const levelIn = (rows, from) => rows.findLast((row) => row.from <= from);
const GAP = '\u00a0';

export function dots(random, { max }) {
    const of = max > 20 ? 100 : max, missing = integer(random, 0, 1), there = integer(random, of === 100 ? 11 : of === 20 ? 6 : missing ? 2 : 3, of - 1), tens = Math.floor(there / 10) * 10, ones = there % 10, gone = of - there;
    if (missing) {
        const next = there + 10 - ones;
        const why = of === 100 && ones ? `Erst bis zum Zehner: ${there} + ${next - there} = ${next}.${next < of ? ` Dann ${next} + ${of - next} = ${of}. Es fehlen ${gone}.` : ''}` : `${there} + ${gone} = ${of}, also fehlen ${gone}.`;
        return showing(typed(`Wie viele fehlen bis ${of}?`, gone, why), { kind: 'dots', of, there });
    }
    const why = tens && ones ? `${tens === 10 ? 'Eine volle Reihe sind 10' : `${tens / 10} volle Reihen sind ${tens}`}, und ${ones} dazu: ${tens} + ${ones} = ${there}.`
        : tens ? `${tens === 10 ? 'Eine volle Reihe sind 10' : `${tens / 10} volle Reihen sind ${tens}`}.` : ones > 5 ? `Bis zur Lücke sind es 5, und ${ones - 5} dazu: 5 + ${ones - 5} = ${there}.` : `Zähl nach: Es sind ${there}.`;
    return showing(typed('Wie viele Punkte sind das?', there, why), { kind: 'dots', of, there });
}

const RODS = [['Platte', 'Platten', 100], ['Stange', 'Stangen', 10], ['Würfel', 'Würfel', 1]];
export function tensAndOnes(random, { max, from }) {
    const hundreds = max > 100 ? integer(random, 1, 4) : 0, tens = max <= 20 ? 1 : integer(random, hundreds ? 0 : 1, 9), ones = integer(random, tens ? 0 : 1, 9), many = [hundreds, tens, ones], all = hundreds * 100 + tens * 10 + ones;
    const parts = RODS.map(([one, several, value], at) => ({ says: `${many[at]} ${many[at] === 1 ? one : several}`, worth: many[at] * value })).filter(({ worth }) => worth);
    const names = parts.map(({ says }) => says), why = parts.length > 1 ? `${names.slice(0, -1).join(', ')} und ${names.at(-1)}: ${parts.map(({ worth }) => worth).join(' + ')} = ${all}.` : `${names[0]} sind ${all}.`;
    return showing(typed('Welche Zahl ist das?', all, why),
        { kind: 'blocks', hundreds, tens, ones, turned: from > 1 && integer(random, 0, 3) === 0 });
}

const STROKES = 20, HALF = 10;
export function numberLine(random, { max }) {
    const whole = max <= 20 || integer(random, 0, 1) === 0, step = max <= 20 ? 1 : whole ? max / HALF : max / 100, strokes = whole ? max / step : STROKES;
    const from = whole ? 0 : integer(random, 1, HALF - 2) * HALF * step, named = strokes === STROKES ? [0, HALF, STROKES] : [0, HALF], free = Array.from({ length: strokes + 1 }, (_, n) => n).filter((n) => !named.includes(n)), n = pick(random, free);
    const near = named.reduce((best, one) => (Math.abs(one - n) < Math.abs(best - n) ? one : best)), off = Math.abs(n - near), value = (stroke) => from + stroke * step, at = value(n);
    return showing(typed('Auf welche Zahl zeigt der Pfeil?', at, `Von Strich zu Strich geht es um ${step} weiter. ${off} ${off === 1 ? 'Strich' : 'Striche'} ${n > near ? 'hinter' : 'vor'} ${value(near)}${value(near) ? `: ${value(near)} ${n > near ? '+' : MINUS} ${off * step} = ${at}` : ` ist die ${at}`}.`),
        { kind: 'scale', from, step, strokes, named: named.map(value), at });
}

/** As one says it: what the long hand says, the words before the hour, and whether that is the hour to come. */
const SAID = {
    0: ['Der große Zeiger steht auf der 12', '', 0], 15: ['Der große Zeiger steht auf der 3: Viertel nach', 'Viertel nach ', 0],
    30: ['Der große Zeiger steht auf der 6: halb', 'halb ', 1], 45: ['Der große Zeiger steht auf der 9: Viertel vor', 'Viertel vor ', 1],
};
export function clock(random, { from, max }) {
    if (from > 2) return clockInDigits(random);
    const minute = pick(random, from < 1 ? [0] : from < 2 ? [0, 0, 30] : [0, 15, 30, 30, 45]), hour = integer(random, 1, Math.min(12, max)), next = (hour % 12) + 1, [long, words, later] = SAID[minute], told = later ? next : hour;
    const short = minute ? `Der kleine ist zwischen ${hour} und ${next}` : `Der kleine steht auf der ${hour}`;
    return showing(typed(`Wie spät ist es?  Es ist ${words}?${words ? '' : ' Uhr'}`, told, `${long}. ${short}: Es ist ${words}${told}${words ? '' : ' Uhr'}.`), { kind: 'dial', hour, minute, fine: false });
}
/** From class 3 on as a station clock says it, after noon with 12 more. */
function clockInDigits(random) {
    const later = integer(random, 0, 1), hour = later ? integer(random, 1, 6) : integer(random, 6, 11), five = integer(random, 0, 11), minute = five * 5, digits = (h, m) => `${h}:${String(m).padStart(2, '0')}${GAP}Uhr`, told = hour + 12 * later;
    const hands = five ? `Der kleine Zeiger ist hinter der ${hour}, der große steht auf der ${five}: ${five} · 5 = ${minute} Minuten.` : `Der kleine Zeiger steht auf der ${hour}, der große auf der 12: volle Stunde.`;
    return showing(tapped(random, `Es ist ${later ? 'Nachmittag' : 'Vormittag'}. Wie spät ist es?`, digits(told, minute), [digits(told, five || 12), digits(told + 1, minute), digits(told + 1, five || 12)],
        `${hands}${later ? ` Nachmittags kommen 12 dazu: ${hour} + 12 = ${told}.` : ''}`), { kind: 'dial', hour, minute, fine: true });
}

/** So many pieces that come to no more than `most`; the largest first. */
function pile(random, { pieces, many, most }) {
    const count = integer(random, ...many), smallest = Math.min(...pieces), taken = [];
    let rest = most;
    for (let left = count - 1; left >= 0; left--) {
        const piece = pick(random, pieces.filter((one) => one <= rest - left * smallest));
        taken.push(piece);
        rest -= piece;
    }
    return taken.sort((a, b) => b - a);
}
export function coins(random, { from }) {
    const { piles, both } = levelIn(PURSES, from), taken = both ? piles.map((one) => pile(random, one)) : [pile(random, pick(random, piles))], unit = (cents) => (cents[0] >= 100 ? [100, '€'] : [1, 'ct']);
    const worth = taken.map((cents) => { const [value, name] = unit(cents), numbers = cents.map((one) => one / value); return { numbers, name, sum: numbers.reduce((all, one) => all + one, 0) }; });
    const says = (more = 0) => worth.map(({ sum, name }, at) => `${sum + (at ? 0 : more)}${GAP}${name}`).join(' '), added = ({ numbers, sum }) => `${numbers.join(' + ')} = ${sum}`;
    const why = both ? `Erst die Euro: ${added(worth[0])}. Dann die Cent: ${added(worth[1])}.` : `Fang mit dem Größten an: ${added(worth[0])}.`, pieces = taken.flat();
    return showing({ ...tapped(random, 'Wie viel Geld ist das?', says(), [says(1), says(2)], why), ...(both && { hint: 'Zähl erst alle Euro zusammen und dann alle Cent.' }) }, { kind: 'money', pieces: from > 1 ? shuffled(random, pieces) : pieces });
}

const TURNS = { square: [0, 0, 20, 45], rectangle: [0, 0, 90, 25], triangle: [0, 0, 180, 35] };
export function seenShapes(random, { from }) {
    if (integer(random, 0, 2) === 0) {
        const corners = integer(random, 3, from > 1 ? 8 : 6), wide = 360 / corners, start = integer(random, 0, 59);
        const points = Array.from({ length: corners }, (_, n) => { const turn = ((start + (n + integer(random, -20, 20) / 100) * wide) * Math.PI) / 180; return [Math.cos(turn), Math.sin(turn)]; });
        return showing(typed('Wie viele Ecken hat diese Form?', corners, `Geh mit dem Finger rundherum und zähl mit: Es sind ${corners} Ecken.`), { kind: 'corners', points });
    }
    const { name, body, forms: [right, ...wrong], why } = pick(random, SHAPES.filter((one) => one.from <= from));
    return showing(tapped(random, body ? 'Wie heißt dieser Körper?' : 'Wie heißt diese Form?', right, wrong, why), { kind: 'shape', name, turn: pick(random, TURNS[name] ?? [0]) });
}

/** The kinds that are nothing without their drawing. */
export const SEEN = new Set(['dots', 'tensAndOnes', 'numberLine', 'clock', 'coins', 'seenShapes', 'tallies', 'patterns', 'mirrors', 'minusLine', 'decimalLine', 'gridPoint', 'mirroredPoint', 'angleRead', 'shownFraction', 'matchTerm', 'unitSquares', 'cubes', 'cubeNet', 'enlarged', 'boxPlot', 'lineTerm', 'poleLine', 'parabolaTerm', 'waveTerm', 'tangentSlope']);
