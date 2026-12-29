// Draws graphs in the plane and box plots (maths-curves.js says what), as SVG text. Pure. Each returns [wide, high, inside] like the others in seen-drawing.js; `solved`: with the asymptote.
import { EDGE, at, path, text } from './ink.js';
import { CURVES } from './maths-curves.js';
import { ACROSS, UP, paper } from './plane-drawing.js';

const FINE = 16; // pieces of a line from one stroke of the grid to the next
/** A graph as far as the paper goes: pieces of line from point to point, cut off where they leave it. */
function graph(f, place, torn) {
    let d = '', before = null;
    for (let n = -ACROSS * FINE; n < ACROSS * FINE; n++) {
        const [x, u] = [n / FINE, (n + 1) / FINE], [y, v] = [f(x), f(u)];
        const within = Math.abs(y) <= UP || Math.abs(v) <= UP;
        if (!within || !Number.isFinite(y + v) || (torn !== undefined && x <= torn && torn <= u)) { before = null; continue; }
        const cut = (a, b, c, e) => { if (Math.abs(b) <= UP) return [a, b]; const edge = Math.sign(b) * UP; return [a + ((edge - b) / (e - b)) * (c - a), edge]; }; // of the piece from a, b to c, e: where it comes onto the paper
        const from = cut(x, y, u, v), to = cut(u, v, x, y);
        d += `${before === n ? '' : `M${place(...from).map(at).join(' ')}`}L${place(...to).map(at).join(' ')}`;
        before = Math.abs(v) <= UP ? n + 1 : null;
    }
    return d;
}

export function drawCurve({ form, numbers, ask, solved }) {
    const wave = form === 'wave', f = CURVES[form](numbers), { wide, high, place, inside, names } = paper(wave ? { units: [[2, 'π'], [4, '2π']] } : {}), curve = path(graph(wave ? (x) => f((x * Math.PI) / 2) : f, place, form === 'pole' ? numbers[0] : undefined), 'curve') + names;
    if (form === 'pole' && solved) return [wide, high, inside + curve + path(`M${place(...(ask === 'x' ? [numbers[0], UP] : [-ACROSS, numbers[1]])).join(' ')}L${place(...(ask === 'x' ? [numbers[0], -UP] : [ACROSS, numbers[1]])).join(' ')}`, 'fold')];
    if (form !== 'touched') return [wide, high, inside + curve];
    const [p, q, m] = numbers, [px, py] = place(p, q);
    return [wide, high, inside + path(graph((x) => q + m * (x - p), place), 'pointer') + curve + `<circle class="spot" cx="${px}" cy="${py}" r="4.5"/>${text(px + (m > 0 ? -11 : 11), py - 6, 'P')}`];
}

const SIDE = 18, STROKES = 20, PITCH = (240 - 2 * SIDE) / STROKES, TOP = 8, TALL = 30, LINE = 62;
export function drawBoxPlot({ values, step }) {
    const place = (value) => at(SIDE + (value / step) * PITCH), [low, first, middle, third, high] = values.map(place), centre = TOP + TALL / 2;
    const strokes = Array.from({ length: STROKES + 1 }, (_, n) => { const long = n % 10 ? 4 : 8; return `M${place(n * step)} ${LINE - long}v${2 * long}`; }).join('');
    return [240, LINE + 26, path([low, first, middle, third, high].map((x) => `M${x} ${centre}V${LINE}`).join(''), 'mark') + path(`M4 ${LINE}H236${strokes}`) + path(`M${low} ${centre}H${first}M${third} ${centre}H${high}M${low} ${centre - 8}v16M${high} ${centre - 8}v16`, 'reach')
        + path(`M${first} ${TOP}H${third}v${TALL}H${first}Z`, 'shape') + path(`M${middle} ${TOP}v${TALL}`, 'pointer') + [0, 10, 20].map((n) => text(place(n * step), LINE + 24, n * step)).join('')];
}
