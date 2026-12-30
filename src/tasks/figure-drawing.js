// Draws the figure of a sum (figures.js) as lines of ink and berries on the paper it stands on, as SVG text. Pure.
import { whole } from './notation.js';
import { jumpName, stopsOf } from './figures.js';
import { EDGE, WIDE, at, step, svg, text } from './ink.js';
import { drawParts, drawTwice } from './fraction-drawing.js';
import { drawGraph, drawSquare, drawTurn } from './graph-drawing.js';
import { SHAPES } from './shape-drawing.js';
import { CORNERED } from './corner-drawing.js';
import { drawSheet } from './sheet-drawing.js';
import { drawColumn, drawSteps } from './written-drawing.js';
import { drawGrow, drawSolid, drawTree } from './solid-drawing.js';

const FIVE = 7, FIVES = 3; // the gap after five dots, so they are seen without counting: in the field, in rows

/** A berry; 'gone': its ring, crossed out; 'none': a place that is empty; 'half': the half that is not asked for. */
const dot = (x, y, r, kind) => `<circle class="${kind}" cx="${at(x)}" cy="${at(y)}" r="${at(r)}"/>${kind === 'gone' ? `<path d="M${at(x - r)} ${at(y + r)}L${at(x + r)} ${at(y - r)}"/>` : ''}`;

function drawField({ of, there, more = 0, off = 0 }) {
    const pitch = 22, left = 10 + EDGE, kindOf = (n) => (n >= there + more ? 'none' : n >= there ? 'second' : n >= there - off ? 'gone' : 'first');
    const spots = Array.from({ length: of }, (_, n) => { const place = n % 10; return { kind: kindOf(n), x: left + place * pitch + (place > 4 ? FIVE : 0), y: EDGE + 10 + Math.floor(n / 10) * pitch }; });
    const drawn = (late) => spots.filter(({ kind }) => (kind === 'second' || kind === 'gone') === late).map(({ x, y, kind }) => dot(x, y, kind === 'none' ? 3 : 8, kind)).join('');
    return svg(9 * pitch + FIVE + 2 * left, 2 * EDGE + 20 + (of / 10 - 1) * pitch, step(drawn(false), 0) + step(drawn(true), 1));
}

const ROWS_HIGH = 92, LARGEST = 16, WORDS = 90, LETTERS = 13;
function drawRows({ of, groups, says, rest = 0, off = false, half = false }) {
    const all = groups.reduce((sum, rows) => sum + rows, 0) + (rest ? 1 : 0), parts = groups.length + (rest ? 1 : 0), pitch = Math.min(LARGEST, (ROWS_HIGH - 5 * parts) / all, (WIDE - 13 - WORDS) / of), r = pitch * 0.38;
    const after = (n) => (n > 4 ? FIVES : 0), wide = of * pitch + after(of - 1);
    let y = EDGE;
    const drawn = [...groups.map((rows) => ({ rows, many: of })), ...(rest ? [{ rows: 1, many: rest }] : [])].map(({ rows, many }, index) => {
        const kind = !index ? 'first' : off ? 'gone' : half ? 'half' : 'second', top = y, high = rows * pitch + after(rows - 1);
        const dots = Array.from({ length: rows * many }, (_, n) => dot((n % many + 0.5) * pitch + after(n % many), top + (Math.floor(n / many) + 0.5) * pitch + after(Math.floor(n / many)), r, kind)).join('');
        y += high + 5;
        return step(dots + text(wide + 10, top + high / 2 + LETTERS * 0.35, says[index], 'side'), index);
    });
    return svg(wide + 10 + WORDS, y - 5 + EDGE, drawn.join(''));
}

const SHORTEST = 48, SIDE = 20, GROUND = 42;
/** Where the stops stand: longer jumps are longer, but every number has room under its stroke. */
function placesOf(stops, jumps) {
    const room = WIDE - 2 * SIDE, spare = room - SHORTEST * jumps.length, all = jumps.reduce((sum, jump) => sum + Math.sqrt(Math.abs(jump)), 0), back = jumps[0] < 0;
    let x = 0;
    const wides = [0, ...jumps.map((jump) => (x += SHORTEST + (spare * Math.sqrt(Math.abs(jump))) / all))];
    return stops.map((_, index) => (back ? WIDE - SIDE - wides[index] : SIDE + wides[index]));
}
const onClock = (minutes) => `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;
function drawLine({ from, jumps, zero, asked, clock }) {
    const stops = stopsOf({ from, jumps }), xs = placesOf(stops, jumps), stroke = (x) => `<path d="M${at(x)} ${GROUND - 5}v10"/>`, number = (x, value) => stroke(x) + text(x, GROUND + 19, value === '?' ? value : clock ? onClock(value) : whole(value));
    const nought = zero ? Math.min(0.75, Math.max(0.25, -from / jumps[0])) : null;
    const base = `<path d="M4 ${GROUND}H${WIDE - 4}"/>${number(xs[0], from)}${zero ? number(xs[0] + (xs[1] - xs[0]) * nought, 0) : ''}`;
    const hops = jumps.map((jump, index) => {
        const [a, b] = [xs[index], xs[index + 1]], tip = b - Math.sign(b - a) * 1.5, turn = Math.sign(b - a) * 5;
        return step(`<path class="jump" d="M${at(a)} ${GROUND - 6}Q${at((a + b) / 2)} ${GROUND - 36} ${at(tip)} ${GROUND - 7}m${-turn} -7l${turn} 7l${-turn * 1.7} 0"/>${text((a + b) / 2, 13, asked === index || (asked === 'way' && jumps.length === 1) ? '?' : jumpName(jump), 'jump-name')}${number(b, asked === 'end' && index === jumps.length - 1 ? '?' : stops[index + 1])}`, index + 1);
    });
    return svg(WIDE, GROUND + 24, base + hops.join(''));
}

const DRAW = { written: (sheet) => svg(...drawSheet(sheet), 1.2), field: drawField, rows: drawRows, line: drawLine, parts: drawParts, twice: drawTwice, graph: drawGraph, square: drawSquare, turn: drawTurn, steps: drawSteps, column: drawColumn, solid: drawSolid, tree: drawTree, grow: drawGrow, ...CORNERED, ...SHAPES };
/** -> the figure as SVG text */
export const drawnFigure = (figure) => DRAW[figure.kind](figure);
