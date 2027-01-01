// Draws points in the plane, an angle at the protractor, shares and rows of matches (maths-plane.js says what), as SVG text. Pure. Each returns [wide, high, inside] like the others in seen-drawing.js;
// `solved`: how it is seen with the answer.
import { EDGE, at, path, text } from './ink.js';
import { halfOf, namer } from './name-places.js';
import { MINUS } from './notation.js';

const UNIT = 16, SPOT = 4.5; // px
export const ACROSS = 6, UP = 3; // so far the axes go to every side
const NUMBERS = [[1, '1'], [-1, `${MINUS}1`], [2, '2'], [-2, `${MINUS}2`]]; // one of them is written at each axis: the first that has room
/**
 * Paper with a grid and two axes. mirror: the axis that is one; units: strokes of the x axis that have a name, instead of one of NUMBERS; they are marked, as the name may stand beside its stroke; drawn: points [x, y] the names keep off;
 * spots: points with a name beside them, [x, y, name, class].
 * -> how large it is, place(x, y): where a point lies on it, inside: its lines, names: what is written at them, to be laid over a graph, spots: each of them drawn
 */
export function paper({ mirror = null, units = null, drawn = [], spots = [] } = {}) {
    const [mx, my] = [EDGE + 8 + ACROSS * UNIT, EDGE + 8 + UP * UNIT], place = (u, v) => [mx + u * UNIT, my - v * UNIT], [wide, high] = [2 * mx, 2 * my], many = (most) => Array.from({ length: 2 * most + 1 }, (_, n) => n - most).filter(Boolean);
    const grid = many(ACROSS).map((n) => `M${place(n, UP).join(' ')}V${place(n, -UP)[1]}`).join('') + many(UP).map((n) => `M${place(-ACROSS, n).join(' ')}H${place(ACROSS, n)[0]}`).join('');
    const axes = path(`M${EDGE} ${my}H${wide - EDGE}m-6 -4l6 4l-6 4`, mirror === 'x' ? 'mirror' : '') + path(`M${mx} ${high - EDGE}V${EDGE}m-4 6l4 -6l4 6`, mirror === 'y' ? 'mirror' : '');
    const rim = ([u, v]) => { const [px, py] = place(u, v); return [[px - SPOT, py], [px + SPOT, py], [px, py - SPOT], [px, py + SPOT]]; }, lines = [...Array.from({ length: wide / 4 }, (_, n) => [n * 4, my]), ...Array.from({ length: high / 4 }, (_, n) => [mx, n * 4])];
    const name = namer([...lines, ...drawn.map((one) => place(...one)), ...spots.flatMap(rim)]), over = (places) => name(places, 'over');
    const marked = spots.map(([u, v, words, kind]) => { // before the numbers, which have more places to choose from
        const [px, py] = place(u, v), side = u < 0 ? -11 : 11, around = [side, -side].flatMap((x) => [[px + x, py - 5, words], [px + x, py + 15, words]]);
        return `<circle class="${kind}" cx="${px}" cy="${py}" r="${SPOT}"/>${name(v >= UP ? around.filter(([, y]) => y > py) : around)}`;
    });
    const under = ([n, words], aside = 0) => [mx + n * UNIT + aside * (halfOf(words) + 3), my + 14, words], above = ([n, words]) => [mx + n * UNIT, my - 5, words], beside = (side) => ([n, words]) => [mx + side * (4 + halfOf(words)), my - n * UNIT + 5, words];
    const names = (units ? units.map((one) => over([under(one), under(one, -1), under(one, 1), above(one)])).join('') : over([...NUMBERS.map((one) => under(one)), ...NUMBERS.map(above)]))
        + over([...NUMBERS.map(beside(-1)), ...NUMBERS.map(beside(1))]) + over([[wide - 6, my + 15, 'x'], [wide - 6, my - 7, 'x']]) + over([[mx + 11, 13, 'y'], [mx - 11, 13, 'y'], [mx + 9, 28, 'y'], [mx - 9, 28, 'y']]);
    return { wide, high, place, inside: path(grid, 'mark') + axes + (units ? path(units.map(([n]) => `M${mx + n * UNIT} ${my - 4}v8`).join('')) : ''), names, spots: marked };
}
export function drawPlane({ x, y, mirror, to, solved }) {
    const { wide, high, place, inside, names, spots: [asked, answer = ''] } = paper({ mirror, spots: [[x, y, 'P', 'spot'], ...(to ? [[...to, 'P′', 'spot solved']] : [])] }), [mx, my] = place(0, 0);
    return [wide, high, inside + names + (mirror === 'o' ? `<circle class="origin" cx="${mx}" cy="${my}" r="${SPOT}"/>` : '') + (solved ? answer : '') + asked];
}

const R = 64; // px; the numbers stand outside, so the red line never lies over one
export function drawAngle({ degrees, left }) {
    const [mx, my] = [EDGE + R + 28, EDGE + R + 18], place = (turn, r) => { const angle = ((left ? 180 - turn : turn) * Math.PI) / 180; return [at(mx + r * Math.cos(angle)), at(my - r * Math.sin(angle))]; };
    const strokes = Array.from({ length: 37 }, (_, n) => `M${place(n * 5, R).join(' ')}L${place(n * 5, R - (n % 2 ? 3 : n % 6 ? 6 : 10)).join(' ')}`).join(''), numbers = [0, 30, 60, 90, 120, 150, 180].map((turn) => { const [x, y] = place(turn, R + (turn % 180 ? 13 : 15)); return text(x, turn % 180 ? y + 5 : y - 1, turn); }).join('');
    return [2 * mx, my + EDGE + 2, path(`M${mx - R} ${my}A${R} ${R} 0 0 1 ${mx + R} ${my}Z`, 'shape') + path(strokes) + numbers + path(`M${mx} ${my}L${place(0, R).join(' ')}`, 'leg') + path(`M${mx} ${my}L${place(degrees, R).join(' ')}`, 'pointer')];
}

const ROUND = 46, CELL = 26;
export function drawShare({ of, there, across }) {
    const blue = (n) => (n < there ? 'four' : 'shape');
    if (across) return [across * CELL + 2 * EDGE, (of / across) * CELL + 2 * EDGE, Array.from({ length: of }, (_, n) => path(`M${EDGE + (n % across) * CELL} ${EDGE + Math.floor(n / across) * CELL}h${CELL}v${CELL}h${-CELL}Z`, blue(n))).join('')];
    const middle = EDGE + ROUND, rim = (n) => { const turn = (n / of) * 2 * Math.PI; return [at(middle + ROUND * Math.sin(turn)), at(middle - ROUND * Math.cos(turn))].join(' '); };
    return [2 * middle, 2 * middle, Array.from({ length: of }, (_, n) => path(`M${middle} ${middle}L${rim(n)}A${ROUND} ${ROUND} 0 0 1 ${rim(n + 1)}Z`, blue(n))).join('')];
}

const LONG = 22, TIP = 2.5, HEIGHT = LONG * Math.sqrt(3) / 2; // px; a match keeps so far from the corner
/** The matches of the nth picture, from its lower left corner: [x, y, x, y], up is minus. */
const ROWS = {
    squares: (n) => Array.from({ length: n }, (_, i) => [[i, 0, i + 1, 0], [i, 1, i + 1, 1], [i + 1, 0, i + 1, 1], ...(i ? [] : [[0, 0, 0, 1]])]).flat().map((one) => one.map((value) => value * LONG)),
    triangles: (n) => { const top = (i) => [(i * LONG) / 2, i % 2 ? HEIGHT : 0]; return Array.from({ length: n }, (_, i) => [[...top(i + 1), ...top(i + 2)], [...top(i), ...top(i + 2)], ...(i ? [] : [[...top(0), ...top(1)]])]).flat(); },
    houses: (n) => Array.from({ length: n }, (_, i) => [[i, 0, i + 1, 0], [i, 1, i + 1, 1], [i + 1, 0, i + 1, 1], [i, 1, i + 0.5, 1.75], [i + 0.5, 1.75, i + 1, 1], ...(i ? [] : [[0, 0, 0, 1]])]).flat().map((one) => one.map((value) => value * LONG)),
    double: (n) => Array.from({ length: n }, (_, i) => [[i, 0, i + 1, 0], [i, 1, i + 1, 1], [i, 2, i + 1, 2], [i + 1, 0, i + 1, 1], [i + 1, 1, i + 1, 2], ...(i ? [] : [[0, 0, 0, 1], [0, 1, 0, 2]])]).flat().map((one) => one.map((value) => value * LONG)),
};
export function drawSticks({ form }) {
    const pictures = [1, 2, 3].map(ROWS[form]), top = Math.max(...pictures.flat().flatMap(([, a, , b]) => [a, b])), ground = EDGE + 3 + top;
    let left = EDGE + 3;
    const drawn = pictures.map((matches, n) => {
        const wide = Math.max(...matches.flatMap(([a, , b]) => [a, b])), d = matches.map(([a, b, c, e]) => { const long = Math.hypot(c - a, e - b), [u, v] = [((c - a) / long) * TIP, ((e - b) / long) * TIP]; return `M${at(left + a + u)} ${at(ground - b - v)}L${at(left + c - u)} ${at(ground - e + v)}`; }).join('');
        const one = path(d, 'match') + text(left + wide / 2, ground + 18, `${n + 1}.`);
        left += wide + 20;
        return one;
    });
    return [left - 20 + EDGE + 3, ground + 22, drawn.join('')];
}
