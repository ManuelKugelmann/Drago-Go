// Draws what is written line by line (written-figures.js): equal signs below each other, and what is done next behind a stroke; two numbers one below the other. Pure.
import { EDGE, path, step, svg, text } from './ink.js';

const LINE = 21, FIRST = 16, LETTER = 7.4, SIGN = 20, BEHIND = 24, LARGER = 1.2; // as large as the words above it
const NAMES = { '<': '&lt;', '>': '&gt;' };
const plain = (words) => String(words).replace(/[{}]/g, ''), long = (words) => plain(words).length * LETTER;
/** What stands in { } is reckoned first. */
const inked = (words) => String(words).replace(/[<>]/g, (sign) => NAMES[sign]).replace(/\{([^}]*)\}/g, '<tspan class="found">$1</tspan>');

/** rows: [left, right, what is done next, sign] */
export function drawSteps({ rows }) {
    const widest = (column) => Math.max(...rows.map((row) => long(row[column] ?? ''))), middle = EDGE + widest(0) + SIGN / 2, right = middle + SIGN / 2, then = right + widest(1) + BEHIND, behind = widest(2);
    const drawn = rows.map(([left, is, next = '', sign = '='], index) => {
        const y = EDGE + FIRST + index * LINE - 3, last = index === rows.length - 1;
        return step((left === '' ? '' : text(middle - SIGN / 2, y, inked(left), 'end')) + (sign && text(middle, y, inked(sign), 'sign')) + text(right, y, inked(is), last ? 'side found' : 'side')
            + (next && path(`M${then - 9} ${y - 12}v15`, 'mark') + text(then, y, inked(next), 'side next')), index);
    });
    return svg(behind ? then + behind : right + widest(1), 2 * EDGE + rows.length * LINE, drawn.join(''), LARGER);
}

/** numbers: the upper and the lower one */
export function drawColumn({ numbers, sign, result }) {
    const wide = Math.max(...[...numbers, result].map((one) => one.length)) * (LETTER + 2.5) + 22, line = (n) => EDGE + FIRST + n * LINE - 2;
    return svg(wide + EDGE, line(2) + 11, step(text(wide, line(0), numbers[0], 'end wide'), 0) + step(text(EDGE + 6, line(1), sign, 'sign') + text(wide, line(1), numbers[1], 'end wide'), 1)
        + step(path(`M${EDGE} ${line(1) + 6}H${wide}`) + text(wide, line(2) + 4, result, 'end wide found'), 2), LARGER);
}
