// Draws fractions (shape-figures.js): strips cut into equal parts, one below the other, and a part of a part as a field that is shaded twice. Pure.
import { EDGE, at, path, step, svg, text } from './ink.js';

const BAR = 124, HIGH = 20, GAP = 10, LETTER = 7.4;
const box = (x, y, wide, high) => `M${at(x)} ${at(y)}h${at(wide)}v${at(high)}h${at(-wide)}Z`;

/** rows: [{ of, first, second, gone, says }]: of so many parts the first ones are there, the second ones come, of the first ones the last are gone again. */
export function drawParts({ rows }) {
    const drawn = rows.map(({ of, first, second = 0, gone = 0, says }, index) => {
        const y = EDGE + index * (HIGH + GAP), part = BAR / of, cell = (n, many, name) => (many ? path(box(EDGE + n * part, y, many * part, HIGH), name) : '');
        const cuts = Array.from({ length: of - 1 }, (_, n) => path(`M${at(EDGE + (n + 1) * part)} ${y}v${HIGH}`, 'mark')).join('');
        const strokes = Array.from({ length: gone }, (_, n) => path(`M${at(EDGE + (first - n - 1) * part + 1.5)} ${y + HIGH - 2}l${at(part - 3)} ${4 - HIGH}`)).join('');
        return step(path(box(EDGE, y, BAR, HIGH), 'pie') + cell(0, first - gone, 'wedge found') + cell(first, second, 'wedge') + cuts + strokes + path(box(EDGE, y, BAR, HIGH)) + text(EDGE + BAR + 10, y + HIGH / 2 + 5, says, 'side'), index);
    });
    return svg(EDGE + BAR + 10 + Math.max(...rows.map(({ says }) => says.length)) * LETTER, 2 * EDGE + rows.length * (HIGH + GAP) - GAP, drawn.join(''));
}

const FIELD = { wide: 120, high: 66 };
/** a of b columns and c of d rows: what is shaded twice is the product. says: [below the columns, beside the rows, of all] */
export function drawTwice({ across: [a, b], down: [c, d], says }) {
    const x = EDGE, y = EDGE, wide = (FIELD.wide / b) * a, high = (FIELD.high / d) * c, right = x + FIELD.wide + 10;
    const cuts = [...Array.from({ length: b - 1 }, (_, n) => `M${at(x + ((n + 1) * FIELD.wide) / b)} ${y}v${FIELD.high}`), ...Array.from({ length: d - 1 }, (_, n) => `M${x} ${at(y + ((n + 1) * FIELD.high) / d)}h${FIELD.wide}`)].map((one) => path(one, 'mark')).join('');
    const last = y + FIELD.high + 16, rows = Math.min(y + high / 2 + 5, last - 34);
    return svg(right + Math.max(says[1].length, says[2].length) * LETTER, last + 5, step(path(box(x, y, FIELD.wide, FIELD.high), 'pie') + path(box(x, y, wide, FIELD.high), 'shade') + text(x + Math.max(wide / 2, 14), last, says[0]), 0)
        + step(path(box(x, y, FIELD.wide, high), 'shade') + text(right, rows, says[1], 'side'), 1) + step(path(box(x, y, wide, high), 'wedge found') + cuts + text(right, y + FIELD.high, says[2], 'side found'), 2));
}
