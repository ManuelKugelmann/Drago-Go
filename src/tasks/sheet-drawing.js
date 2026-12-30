// Draws a sum written down place under place (written-sheets.js) as SVG text: printed what the task says, in ink what the child writes. Pure.
import { EDGE, at, path, text } from './ink.js';

const WIDE = 13, HIGH = 18, UP = 14, SMALL = 9, FOOT = 5; // px: a place, a row, how high a digit stands, a carried one; below the last row

/** -> [width, height, what stands on it] */
export function drawSheet({ columns, rows, cells, small, strokes, lines, here }) {
    const x = (column) => EDGE + (column + 0.5) * WIDE, y = (row) => EDGE + UP + row * HIGH;
    const box = here && path(`M${at(x(here[0]) - 5.5)} ${at(y(here[1]) - UP + 1)}h11v${UP + 1}h-11Z`, 'here');
    return [2 * EDGE + columns * WIDE, y(rows) + FOOT + EDGE, (box ?? '')
        + cells.map(([column, row, sign, name]) => text(x(column), y(row), sign, `digit ${name}`.trim())).join('')
        + small.map(([column, row, digit]) => text(x(column), y(row) - (UP - SMALL) / 2, digit, 'carried mine')).join('')
        + strokes.map(([edge, row]) => path(`M${at(EDGE + edge * WIDE)} ${at(y(row) - 5)}v7`, 'given')).join('')
        + lines.map(([from, to, row]) => path(`M${at(EDGE + from * WIDE)} ${at(y(row))}H${at(EDGE + (to + 1) * WIDE)}`, 'ruled')).join('')];
}
