// How a sum is worked out, in one or two short sentences: what the child reads after it has missed a task. Pure.
// Every one is built from the numbers of the task, step by step, the way it is taught in the Grundschule: over the ten, the places one after the other, the easy rows first.
import { bracketed, MINUS, whole } from './notation.js';

const sum = (a, b) => `${whole(a)} + ${whole(b)} = ${whole(a + b)}`;
const difference = (a, b) => `${whole(a)} ${MINUS} ${whole(b)} = ${whole(a - b)}`;
const product = (a, b) => `${whole(a)} · ${whole(b)} = ${whole(a * b)}`;
export const FEW = 4; // steps one counts
const PLACE = { 1: 'Einer', 10: 'Zehner', 100: 'Hunderter', 1000: 'Tausender' };
const placeOf = (part) => 10 ** (String(part).length - 1), many = (part) => `${part / placeOf(part)} ${PLACE[placeOf(part)] ?? ''}`.trim();

/** The places of a number that are not nothing, the largest first: 345 -> [300, 40, 5]. */
export const places = (number) => [...String(number)].map((digit, index, all) => Number(digit) * 10 ** (all.length - 1 - index)).filter(Boolean);
const counted = (from, to) => Array.from({ length: Math.abs(to - from) }, (_, step) => from + Math.sign(to - from) * (step + 1)).join(', ');
export const toTen = (number) => (10 - (number % 10)) % 10;

export function plusWhy(a, b) {
    const [most, few] = a >= b ? [a, b] : [b, a], gap = toTen(most);
    if (few <= FEW) return `Zähle von ${whole(most)} weiter: ${counted(most, most + few)}.`;
    if (few < 10 && gap && gap < few) return `Erst zum nächsten Zehner: ${sum(most, gap)}. Dann der Rest: ${sum(most + gap, few - gap)}.`;
    if (few < 10 && !gap) return `Die ${few} kommt einfach auf den Platz der Null: ${sum(most, few)}.`;
    if (few < 10) return most < 10 ? `${most} und ${few} sind verliebt: ${sum(most, few)}.` : `Rechne erst die Einer: ${sum(most % 10, few)}. Also ist ${sum(most, few)}.`;
    const parts = places(few);
    if (parts.length === 1) return `Es ${String(few)[0] === '1' ? 'kommt' : 'kommen'} ${many(few)} dazu: ${sum(most, few)}.`;
    let at = most;
    return `${parts.map((part) => PLACE[placeOf(part)]).join(', ')}: ${parts.map((part) => { const step = sum(at, part); at += part; return step; }).join('. ')}.`;
}

export function minusWhy(a, b) {
    const left = a - b, over = a % 10;
    if (b <= FEW) return `Zähle von ${whole(a)} zurück: ${counted(a, left)}.`;
    if (left <= FEW) return `Zähle von ${whole(b)} bis ${whole(a)}: ${counted(b, a)}. ${left === 1 ? 'Das ist 1 Schritt' : `Das sind ${left} Schritte`}.`;
    if (b < 10 && over && over < b) return `Erst zum Zehner zurück: ${difference(a, over)}. Dann der Rest: ${difference(a - over, b - over)}.`;
    if (b < 10 && a === 10) return `${left} und ${b} sind verliebt: ${sum(left, b)}. Also ist ${difference(a, b)}.`;
    if (b < 10) return over ? `Rechne erst die Einer: ${difference(over, b)}. Also ist ${difference(a, b)}.` : `Nimm es von einem Zehner weg: ${difference(10, b)}. Also ist ${difference(a, b)}.`;
    const parts = places(b);
    let at = a;
    return `${parts.length > 1 ? 'Nimm Stelle für Stelle weg' : `Nimm ${many(b)} weg`}: ${parts.map((part) => { const step = difference(at, part); at -= part; return step; }).join('. ')}.`;
}

/** there + ? = to: over the next round number. */
export function pairWhy(there, to) {
    const missing = to - there, round = to > 100 ? 100 : 10, gap = (round - (there % round)) % round;
    if (to === 10) return `${there} und ${missing} sind verliebt: ${sum(there, missing)}.`;
    if (!gap || gap === missing) return `Von ${whole(there)} bis ${whole(to)} ${missing === 1 ? 'fehlt' : 'fehlen'} ${whole(missing)}: ${sum(there, missing)}.`;
    return `Von ${whole(there)} bis ${whole(there + gap)} ${gap === 1 ? 'ist es' : 'sind es'} ${whole(gap)}, dann bis ${whole(to)} noch ${whole(missing - gap)}. ${sum(gap, missing - gap)}.`;
}

/** Which of two factors has the easier row: that one says how it is reckoned. */
export const EASY = [1, 10, 2, 5, 9, 4, 3, 6, 7, 8];
export function timesWhy(a, b) {
    const [by, of] = EASY.indexOf(a) <= EASY.indexOf(b) ? [a, b] : [b, a], five = product(5, of);
    if (by === 1) return `Einmal ${of} bleibt ${of}: ${product(a, b)}.`;
    if (by === 10) return `Mal 10: Häng an die ${of} eine Null an. ${product(a, b)}.`;
    if (by === 2) return `Mal 2 heißt verdoppeln: ${sum(of, of)}.`;
    if (by === 5) return `Mal 5 ist die Hälfte von mal 10: ${product(10, of)}, die Hälfte davon ist ${5 * of}.`;
    if (by === 9) return `Nimm mal 10 und zieh einmal ${of} ab: ${product(10, of)}. ${difference(10 * of, of)}.`;
    if (by === 4) return `Verdopple zweimal: ${product(2, of)} und ${product(2, 2 * of)}.`;
    if (by === 3) return `Nimm das Doppelte und noch einmal ${of}: ${product(2, of)}. ${sum(2 * of, of)}.`;
    if (by === 6) return `Nimm mal 5 und noch einmal ${of}: ${five}. ${sum(5 * of, of)}.`;
    return `Zerlege: ${five} und ${product(by - 5, of)}. Zusammen ${sum(5 * of, (by - 5) * of)}.`;
}

/** all : by, or by · ? = all. */
export const divideWhy = (all, by) => `Frag andersherum: Wie oft passt die ${by} in ${all}? ${all / by}\u2011mal, denn ${product(all / by, by)}.`;
export const restWhy = (all, by) => { const full = Math.floor(all / by); return `${product(full, by)}, das passt noch in ${all}. Übrig bleibt der Rest: ${difference(all, full * by)}.`; };

/** Round tens: the small table first. */
export function tensWhy(a, b) {
    const nulls = (b % 10 ? 1 : 2), [small, other] = [a / 10, nulls === 2 ? b / 10 : b];
    return `Rechne erst ohne ${nulls === 1 ? 'die Null' : 'die beiden Nullen'}: ${product(small, other)}. Dann ${nulls === 1 ? 'kommt sie' : 'kommen sie'} wieder dran: ${product(a, b)}.`;
}
/** Large round numbers, counted in thousands. */
export const thousandsWhy = (a, b, adding) => `Rechne mit Tausendern: ${adding ? sum(a / 1000, b / 1000) : difference(a / 1000, b / 1000)}. Dann die drei Nullen wieder dran.`;

/** 4 m 5 cm = 405 cm. */
export const togetherWhy = (bigs, big, part, small, factor) => `1 ${big} = ${whole(factor)} ${small}. ${bigs > 1 ? `Also ${product(bigs, factor)}, und ` : 'Dann '}${sum(bigs * factor, part)}.`;
/** 1 kg − 400 g. */
export const missingWhy = (big, small, factor, part) => `1 ${big} = ${whole(factor)} ${small}. ${difference(factor, part)}.`;

/** Across zero: signs that meet become one. */
export function signsWhy(a, b, adding) {
    const answer = adding ? a + b : a - b, plain = b < 0 ? `${whole(a)} ${adding ? MINUS : '+'} ${whole(-b)}` : null;
    if (plain) return `${adding ? 'Plus und minus' : 'Minus und minus'} nebeneinander wird ${adding ? 'minus' : 'plus'}: ${plain} = ${whole(answer)}.`;
    return `Starte am Zahlenstrahl bei ${whole(a)} und geh ${whole(b)} nach ${adding ? 'rechts' : 'links'}: ${whole(answer)}.`;
}
export const signedTimesWhy = (a, b) => `${product(Math.abs(a), Math.abs(b))}. ${(a < 0) === (b < 0) ? 'Gleiche Vorzeichen: plus' : 'Verschiedene Vorzeichen: minus'}. ${bracketed(a)} · ${bracketed(b)} = ${whole(a * b)}.`;

const bare = (line) => line.replace(/[.\s]+$/, '');
/** What stands there after the last miss: the whole sum, then how it is worked out. Steps get a line each, and where the way ends with the whole sum, that is not said twice. of: { shown, how, steps } */
export function workedOut({ shown, how, steps = null }) {
    if (steps) return steps.join('\n');
    return [!shown || bare(how).endsWith(bare(shown)) ? null : shown, how].filter(Boolean).join('\n');
}
