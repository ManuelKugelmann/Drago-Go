// Draws what a maths task asks about (maths-seen.js says what), in the ink and colours of the figures (figure-drawing.js), as SVG text. Pure. Money is not drawn here: that are the coins of the market (kit/seen.js).
import { EDGE, at, path, text } from './ink.js';
import { drawBars, drawFold, drawHalf, drawRow, drawTally } from './pattern-drawing.js';
import { drawBoxPlot, drawCurve } from './curve-drawing.js';
import { drawAngle, drawPlane, drawShare, drawSticks } from './plane-drawing.js';
import { drawBuilding, drawEnlarged, drawNet, drawSquares } from './space-drawing.js';
import { MINUS, decimal } from './notation.js';
import { bodyAlone } from './solid-drawing.js';
import { drawSheet } from './sheet-drawing.js';

const FIVE = 5; // the gap after five dots, so they are seen without counting
const dot = (x, y, r, kind) => `<circle class="${kind}" cx="${at(x)}" cy="${at(y)}" r="${r}"/>`;
const outline = (points) => `M${points.map((point) => point.map(at).join(' ')).join('L')}Z`;

function drawDots({ of, there }) {
    const [pitch, r, empty] = of === 100 ? [11, 4, 2.2] : [22, 8, 3], gap = of === 100 ? FIVE : 8, place = (n) => EDGE + r + n * pitch + (n > 4 ? gap : 0), rows = of / 10;
    return [place(9) + r + EDGE, place(rows - 1) + r + EDGE, Array.from({ length: of }, (_, n) => dot(place(n % 10), place(Math.floor(n / 10)), n < there ? r : empty, n < there ? 'first' : 'none')).join('')];
}

const CELL = 8, TEN = 10 * CELL, BEHIND = 8; // px; a plate that lies behind another looks out so far, above it and beside it
function drawBlocks({ hundreds, tens, ones, turned }) {
    const box = (x, y, wide, high, name) => path(`M${at(x)} ${at(y)}h${wide}v${high}h${-wide}Z`, name), top = EDGE + Math.max(0, hundreds - 1) * BEHIND, ground = top + TEN, parts = [];
    let x = EDGE;
    const plates = () => {
        for (let behind = hundreds - 1; behind >= 0; behind--) {
            const left = x + behind * BEHIND, high = top - behind * BEHIND, lines = Array.from({ length: 9 }, (_, i) => `M${left} ${high + (i + 1) * CELL}h${TEN}M${left + (i + 1) * CELL} ${high}v${TEN}`).join('');
            parts.push(box(left, high, TEN, TEN, 'shape plate') + path(lines, 'mark'));
        }
        if (hundreds) x += (hundreds - 1) * BEHIND + TEN + 14;
    };
    const rods = () => {
        for (let n = 0; n < tens; n++) {
            parts.push(box(x, top, CELL, TEN, 'rod') + path(Array.from({ length: 9 }, (_, i) => `M${x} ${top + (i + 1) * CELL}h${CELL}`).join(''), 'mark'));
            x += CELL + (n === 4 ? 9 : 4);
        }
        if (tens) x += 10;
    };
    const small = () => {
        for (let n = 0; n < ones; n++) parts.push(box(x + (n > 4 ? CELL + 6 : 0), ground - CELL - (n % 5) * (CELL + 4), CELL, CELL, 'cube'));
        if (ones) x += (ones > 5 ? 2 * CELL + 6 : CELL) + 14;
    };
    for (const some of turned ? [small, rods, plates] : [plates, rods, small]) some();
    return [Math.max(x - 10, 60), ground + EDGE, parts.join('')];
}

const LONG = 240, SIDE = 18, LINE = 40;
function drawScale({ from, step, strokes, named, at: value, hundredths }) {
    const place = (one) => SIDE + ((one - from) / step / strokes) * (LONG - 2 * SIDE), x = at(place(value)), marks = Array.from({ length: strokes + 1 }, (_, n) => from + n * step);
    const ticks = marks.map((one) => { const high = named.includes(one) ? 8 : 5; return `M${at(place(one))} ${LINE - high}v${2 * high}`; }).join('');
    return [LONG, LINE + 24, path(`M4 ${LINE}H${LONG - 4}${ticks}`) + named.map((one) => text(place(one), LINE + 22, (one < 0 ? MINUS : '') + (hundredths ? decimal(Math.abs(one)) : Math.abs(one)))).join('') + path(`M${x} 4V${LINE - 9}m-6 -7l6 7l6 -7`, 'pointer')];
}

const DIAL = 60, RIM = 56; // px: the middle of the clock, and how far its rim is from there
function drawDial({ hour, minute, fine }) {
    const spot = (turn, far) => { const angle = (turn * Math.PI) / 180; return [at(DIAL + far * Math.sin(angle)), at(DIAL - far * Math.cos(angle))]; };
    const strokes = (many, long, name) => path(Array.from({ length: many }, (_, n) => `M${spot((n * 360) / many, RIM - 2).join(' ')}L${spot((n * 360) / many, RIM - 2 - long).join(' ')}`).join(''), name);
    const hand = (turn, far, name) => path(`M${spot(turn + 180, 8).join(' ')}L${spot(turn, far).join(' ')}`, name);
    const numbers = Array.from({ length: 12 }, (_, n) => { const [x, y] = spot((n + 1) * 30, RIM - 12); return text(x, y + 5, n + 1); }).join('');
    return [2 * DIAL, 2 * DIAL, `<circle class="shape" cx="${DIAL}" cy="${DIAL}" r="${RIM}"/>${fine ? strokes(60, 2, 'mark') : ''}${strokes(12, 3, '')}${numbers}${hand(hour * 30 + minute / 2, 24, 'hour')}${hand(minute * 6, 36, 'minute')}<circle class="point" cx="${DIAL}" cy="${DIAL}" r="3.5"/>`];
}

const WIDE = 140, HIGH = 96;
const FLAT = { square: [[-31, -31], [31, -31], [31, 31], [-31, 31]], rectangle: [[-50, -23], [50, -23], [50, 23], [-50, 23]], triangle: [[-42, 32], [44, 32], [-10, -36]] };
const turned = (points, degrees) => { const angle = (degrees * Math.PI) / 180; return points.map(([x, y]) => [x * Math.cos(angle) - y * Math.sin(angle), x * Math.sin(angle) + y * Math.cos(angle)]); };
const middled = (points) => { const [xs, ys] = [0, 1].map((n) => points.map((point) => point[n])), off = [xs, ys].map((all) => (Math.min(...all) + Math.max(...all)) / 2); return points.map(([x, y]) => [WIDE / 2 + x - off[0], HIGH / 2 + y - off[1]]); };
/** A cuboid seen from in front and a little from the right and above. */
function drawBox(wide, high, deep) {
    const [x, y] = [(WIDE - wide - deep) / 2, (HIGH - high + deep) / 2], front = [[x, y], [x + wide, y], [x + wide, y + high], [x, y + high]];
    return path(outline(front), 'shape') + path(outline([front[0], [x + deep, y - deep], [x + wide + deep, y - deep], front[1]]), 'shape') + path(outline([front[1], [x + wide + deep, y - deep], [x + wide + deep, y + high - deep], front[2]]), 'shape');
}
const BODIES = { cube: () => drawBox(54, 54, 22), box: () => drawBox(88, 38, 22) };
function drawShape({ name, turn }) {
    if (name === 'circle') return [WIDE, HIGH, `<circle class="shape" cx="${WIDE / 2}" cy="${HIGH / 2}" r="38"/>`];
    if (FLAT[name]) return [WIDE, HIGH, path(outline(middled(turned(FLAT[name], turn))), 'shape')];
    return BODIES[name] ? [WIDE, HIGH, BODIES[name]()] : [148, HIGH, bodyAlone(name)];
}
const drawCorners = ({ points }) => [WIDE, HIGH, path(outline(middled(points.map(([x, y]) => [x * 52, y * 42]))), 'shape')];

const LARGER = { written: 1.4 }; // than it is drawn
const DRAW = { written: ({ solved, done, ...sheet }) => drawSheet(solved ? done ?? sheet : sheet), dots: drawDots, blocks: drawBlocks, scale: drawScale, dial: drawDial, shape: drawShape, corners: drawCorners, tally: drawTally, bars: drawBars, row: drawRow, half: drawHalf, fold: drawFold, plane: drawPlane, angle: drawAngle, share: drawShare, sticks: drawSticks, squares: drawSquares, building: drawBuilding, net: drawNet, enlarged: drawEnlarged, curve: drawCurve, boxplot: drawBoxPlot };
/** solved: as it is seen with the answer (pattern-drawing.js). -> it as SVG text; its height on the page comes from `--high`, what it would take in its own size */
export function drawnSeen(seen, solved = false) {
    const [wide, high, inside] = DRAW[seen.kind]({ ...seen, solved }), larger = LARGER[seen.kind] ?? (wide > 200 ? 1.15 : 1);
    return `<svg class="figure seen" style="--high:${Math.round(high * larger)}px" viewBox="0 0 ${at(wide)} ${at(high)}" aria-hidden="true">${inside}</svg>`;
}
