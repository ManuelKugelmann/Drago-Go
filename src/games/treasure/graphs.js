// "Schatzkarte" from class 7 on: a point that has to be worked out first, out of a mirror, two lines, a graph or vectors. Pure; chance is handed in.
// Each maker draws one clue (clues.js) or gives null, if what it drew does not fit: then it is asked again. The point always lies on the map, its numbers are whole.
import { integer, pick } from '../../tasks/chance.js';
import { TREASURE_TEXT as TEXT } from '../../data/treasure.js';
import { cornered, onMap, SLOPES, MOST_T } from './clues.js';

const TRIES = 200;
const MOST_C = 6; // a parabola crosses the y-axis no farther out than this
const PEAKS = [-2, -1, 1, 1, 2], SIDES = [1, -1];

const clue = (kind, at, title, lines, why) => ({ kind, start: null, mark: null, legs: null, at, way: cornered(at), note: { title, lines }, why });
const somewhere = (random, grid) => ({ x: integer(random, grid.fromX, grid.toX), y: integer(random, grid.fromY, grid.toY) });
const at = ({ x, y }) => TEXT.point(x, y);
const zero = (n) => n + 0; // no −0

/** Curves of the third degree whose special points have whole numbers: side · (x³ + b · x² + c · x) + t. turns: the x of the highest and the lowest point for side 1, bend: of the point of inflection */
const CUBICS = [{ b: 0, c: -3, turns: [-1, 1], bend: 0 }, { b: 3, c: 0, turns: [-2, 0], bend: -1 }, { b: -3, c: 0, turns: [0, 2], bend: 1 }];
const cubicAt = ({ b, c }, side, x) => side * (x ** 3 + b * x ** 2 + c * x);
const cubicText = ({ b, c }, side, t) => TEXT.graph([[side, 'x³'], [side * b, 'x²'], [side * c, 'x'], [t, '']]);

const MAKERS = {
    mirror(random, grid) {
        const from = somewhere(random, grid), by = pick(random, ['x', 'y', 'both']);
        if (!from.x || !from.y) return null;
        const to = { x: by === 'x' ? from.x : -from.x, y: by === 'y' ? from.y : -from.y };
        return clue('mirror', to, TEXT.mirrorAsk, [at(from), TEXT.mirrorAt[by]], TEXT.mirrorWhy[by](at(to)));
    },
    cross(random, grid) {
        const to = somewhere(random, grid), [one, two] = [0, 1].map(() => { const m = pick(random, SLOPES); return [[m, 'x'], [to.y - m * to.x, '']]; });
        if (!to.x || one[0][0] === two[0][0] || Math.abs(one[1][0]) > MOST_T || Math.abs(two[1][0]) > MOST_T) return null;
        return clue('cross', to, TEXT.crossAsk, [TEXT.graph(one), TEXT.graph(two)], TEXT.crossWhy(one, two, to.x, to.y));
    },
    curve(random, grid) {
        const to = somewhere(random, grid), a = pick(random, SIDES), b = integer(random, -3, 3), c = to.y - a * to.x ** 2 - b * to.x;
        if (!to.x || Math.abs(c) > MOST_C) return null;
        return clue('curve', to, TEXT.lineAsk, [TEXT.graph([[a, 'x²'], [b, 'x'], [c, '']]), TEXT.lineAt(to.x)], TEXT.curveWhy([a, b, c], to.x, to.y));
    },
    peak(random, grid) {
        const to = somewhere(random, grid);
        return to.x ? clue('peak', to, TEXT.peakAsk, [TEXT.peak(pick(random, PEAKS), to.x, to.y)], TEXT.peakWhy(to.x, to.y)) : null;
    },
    even(random, grid) {
        const to = somewhere(random, grid), by = pick(random, ['y', 'both']);
        if (!to.x || !to.y) return null;
        return clue('even', to, TEXT.evenAsk[by], [TEXT.even(-to.x, by === 'y' ? to.y : -to.y), TEXT.evenAt(to.x)], TEXT.evenWhy[by](to.x, to.y));
    },
    turn(random, grid) {
        const side = pick(random, SIDES), to = somewhere(random, grid);
        if (random() < 0.4) { // a parabola, not written by its vertex
            const b = -2 * side * to.x, c = to.y - side * to.x ** 2 - b * to.x, name = side > 0 ? 'low' : 'high';
            return b && Math.abs(c) <= MOST_C ? clue('turn', to, TEXT.turnAsk[name], [TEXT.graph([[side, 'x²'], [b, 'x'], [c, '']])], TEXT.turnWhy([[2 * side, 'x'], [b, '']], [to.x], name, to.x, to.y)) : null;
        }
        const curve = pick(random, CUBICS), which = integer(random, 0, 1), x = curve.turns[which], t = to.y - cubicAt(curve, side, x), name = (which === 0) === (side > 0) ? 'high' : 'low', spot = { x, y: to.y };
        if (Math.abs(t) > MOST_C || !onMap(grid, spot)) return null;
        return clue('turn', spot, TEXT.turnAsk[name], [cubicText(curve, side, zero(t))], TEXT.turnWhy([[3 * side, 'x²'], [2 * side * curve.b, 'x'], [side * curve.c, '']], curve.turns, name, x, to.y));
    },
    bend(random, grid) {
        const side = pick(random, SIDES), curve = pick(random, CUBICS), spot = { x: curve.bend, y: integer(random, grid.fromY, grid.toY) }, t = spot.y - cubicAt(curve, side, curve.bend);
        if (Math.abs(t) > MOST_C) return null;
        return clue('bend', spot, TEXT.turnAsk.bend, [cubicText(curve, side, zero(t))], TEXT.bendWhy([[6 * side, 'x'], [2 * side * curve.b, '']], spot.x, spot.y));
    },
    corner(random, grid) {
        const [one, b, two] = [0, 1, 2].map(() => somewhere(random, grid)), d = { x: one.x + two.x - b.x, y: one.y + two.y - b.y }, wide = (b.x - one.x) * (two.y - one.y) - (b.y - one.y) * (two.x - one.x);
        if (!onMap(grid, d) || Math.abs(wide) < 2) return null;
        const [a, c] = wide > 0 ? [one, two] : [two, one]; // A, B, C, D go round against the clock, as at school
        return clue('corner', d, TEXT.cornerAsk, [`${TEXT.named('A', a)}, ${TEXT.named('B', b)}`, TEXT.named('C', c)], TEXT.cornerWhy(a, b, c, d));
    },
    halfway(random, grid) {
        const [a, b] = [0, 1].map(() => somewhere(random, grid)), m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        if (!Number.isInteger(m.x) || !Number.isInteger(m.y) || a.x === b.x || a.y === b.y) return null;
        return clue('halfway', m, TEXT.halfwayAsk, [`${TEXT.named('A', a)} und ${TEXT.named('B', b)}`], TEXT.halfwayWhy(a, b, m));
    },
};
export const GRAPH_KINDS = Object.keys(MAKERS);

/** A clue of one of these kinds for which `fits` holds, or null where the map has none left. */
export function graphClue(random, kind, { grid, fits }) {
    for (let tries = 0; tries < TRIES; tries++) { const made = MAKERS[kind](random, grid); if (made && fits(made.at)) return made; }
    return null;
}
