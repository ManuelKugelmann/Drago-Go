// Maths tasks about space, area and size that are drawn (maths-seen.js), mostly for classes 2 to 4 (LehrplanPLUS Grundschule Mathematik 1/2: 2.1 views, 2.5 squares and matches laid;
// 3/4: 2.1 and 2.5 buildings of cubes, 2.2 nets of the cube, 2.3 larger and smaller on the grid).
//   { kind: 'squares', rows: [[from, wide]] from top to bottom, around: matches lie around it }
//   { kind: 'building', towers: [[heights from left to right], …] from front to back, ask: 'above' | 'front' | 'all' | 'block' }
//   { kind: 'net', cells: [[x, y, wide = 1, high = 1]], blue: null | which cell, right: null | the one opposite, twice: two that come to lie on the same side }
//   { kind: 'enlarged', wide, high, cut: [wide, high] off the upper right corner, side: 'wide' | 'high' }
import { NETS, NOT_NETS } from '../data/tasks/maths-seen.js';
import { tapped, typed } from './answers.js';
import { integer, pick, shuffled } from './chance.js';

const showing = (task, seen) => ({ ...task, seen });
const sum = (numbers) => numbers.reduce((all, one) => all + one, 0), added = (numbers) => (numbers.length > 1 ? `${numbers.join(' + ')} = ${sum(numbers)}` : String(numbers[0]));

export function unitSquares(random) {
    const wide = integer(random, 3, 6), middle = integer(random, 2, wide), top = integer(random, 1, Math.min(middle, wide - 1)), shift = integer(random, 0, wide - middle);
    const rows = [[shift + integer(random, 0, middle - top), top], [shift, middle], [0, wide]], around = integer(random, 0, 1) === 1;
    if (around) return showing(typed('Wie viele Hölzchen liegen außen herum?', 2 * (wide + rows.length), `Oben und unten sind es je ${wide}, links und rechts je ${rows.length}: ${added([wide, wide, rows.length, rows.length])}.`), { kind: 'squares', rows, around });
    return showing(typed('Wie viele Kästchen ist die Figur groß?', sum(rows.map(([, many]) => many)), `Zähl Reihe für Reihe: ${added(rows.map(([, many]) => many))}.`), { kind: 'squares', rows, around });
}

/** Towers behind are never lower than those before them, so every lid is in sight and nothing has to be guessed. */
export function cubes(random, { from }) {
    if (from > 3 && integer(random, 0, 1)) {
        const [wide, deep, high] = [integer(random, 2, 4), integer(random, 2, 3), integer(random, 2, 4)], layer = wide * deep;
        return showing(typed('Wie viele Würfel stecken in dem Block?', layer * high, `Eine Schicht hat ${wide} · ${deep} = ${layer} Würfel. Es sind ${high} Schichten: ${high} · ${layer} = ${layer * high}.`), { kind: 'building', towers: Array.from({ length: deep }, () => Array(wide).fill(high)), ask: 'block' });
    }
    const wide = integer(random, 2, 3), front = Array.from({ length: wide }, () => integer(random, 0, 2)); if (!sum(front)) front[0] = 1;
    const back = front.map((one, n) => Math.max(1, one, front[n + 1] ?? 0) + integer(random, 0, 1)), stand = front.filter(Boolean), ask = from < 3 ? pick(random, ['above', 'front']) : pick(random, ['front', 'all', 'all']), seen = { kind: 'building', towers: [front, back], ask };
    if (ask === 'above') return showing(typed('Du schaust genau von oben.  Wie viele Quadrate siehst du?', wide + stand.length, `Von oben siehst du von jedem Turm nur den Deckel, egal wie hoch er ist: Das sind ${wide + stand.length}.`), seen);
    if (ask === 'front') return showing(typed('Du schaust genau von vorne.  Wie viele Quadrate siehst du?', sum(back), `Stehen zwei Türme hintereinander, zählt von vorne nur der höhere: ${added(back)}.`), seen);
    return showing(typed('Wie viele Würfel sind das zusammen?', sum(back) + sum(front), `Hinten ${added(back)}, vorne ${added(stand)}: ${sum(back)} + ${sum(front)} = ${sum(back) + sum(front)}.`), seen);
}

const cellsOf = (form) => form.split('/').flatMap((row, y) => [...row].flatMap((sign, x) => (sign === '#' ? [[x, y]] : [])));
const back = (side) => side.map((one) => 0 - one);
/** Folds squares that hang together into a cube. -> for every one the side it comes to lie on, as "x,y,z"; the opposite side has the signs turned round */
export function folded(cells) {
    const key = ([x, y]) => `${x} ${y}`, sides = new Map(), all = new Set(cells.map(key));
    const roll = (cell, face, right, up) => {
        if (!all.has(key(cell)) || sides.has(key(cell))) return;
        sides.set(key(cell), face);
        const [x, y] = cell;
        roll([x + 1, y], right, back(face), up); roll([x - 1, y], back(right), face, up); roll([x, y - 1], up, right, back(face)); roll([x, y + 1], back(up), right, face);
    };
    roll(cells[0], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
    return cells.map((cell) => sides.get(key(cell)));
}
const same = (a, b) => a.every((one, n) => one === b[n]);

/** Every net may lie turned over: left and right, above and below changed. */
function laid(random, form) {
    const cells = cellsOf(form), [wide, high] = [0, 1].map((n) => Math.max(...cells.map((cell) => cell[n]))), [over, down] = [integer(random, 0, 1), integer(random, 0, 1)];
    return cells.map(([x, y]) => [over ? wide - x : x, down ? high - y : y]).sort(([x, y], [u, v]) => y - v || x - u);
}
/** The net of a body with right angles that is no cube: a band of four sides, and a lid above and below one of them. */
function boxNet(random) {
    const flat = integer(random, 0, 1) === 1, [wide, high] = flat ? [[2, 1, 2, 1], 1] : [[1, 1, 1, 1], 2], from = (n) => sum(wide.slice(0, n)), under = () => (flat ? pick(random, [0, 2]) : integer(random, 0, 3));
    return [[from(under()), 0, wide[0], 1], ...wide.map((one, n) => [from(n), 1, one, high]), [from(under()), 1 + high, wide[0], 1]];
}
const NONE = 'keiner davon';
export function cubeNet(random) {
    if (integer(random, 0, 1)) {
        const what = pick(random, ['Würfel', 'Quader', NONE]), cells = what === 'Quader' ? boxNet(random) : laid(random, pick(random, what === NONE ? NOT_NETS : NETS)), sides = what === NONE ? folded(cells) : [], second = sides.findIndex((side, n) => sides.slice(0, n).some((one) => same(one, side)));
        const others = { Würfel: ['Pyramide', NONE], Quader: [pick(random, ['Würfel', 'Pyramide']), NONE], [NONE]: ['Würfel', pick(random, ['Quader', 'Pyramide'])] }[what]; // a cube is a cuboid, too, so that is never offered beside it
        const why = { Würfel: 'Es sind sechs gleich große Quadrate, und jedes kommt auf eine andere Seite: Das wird ein Würfel.', Quader: 'Es sind auch Rechtecke dabei, und gegenüber liegen immer zwei gleiche: Das wird ein Quader.', [NONE]: 'Zwei Quadrate kommen beim Falten auf dieselbe Seite, und eine Seite bleibt offen: keiner davon.' }[what];
        return showing(tapped(random, 'Welcher Körper wird daraus gefaltet?', what, others, why), { kind: 'net', cells, blue: null, right: null, twice: what === NONE ? [sides.findIndex((one) => same(one, sides[second])), second] : null });
    }
    const cells = laid(random, pick(random, NETS.filter((form) => form.includes('###')))), at = ([x, y]) => cells.findIndex(([u, v]) => u === x && v === y);
    const pairs = cells.flatMap(([x, y], n) => (at([x + 1, y]) >= 0 && at([x + 2, y]) >= 0 ? [[n, at([x + 2, y])], [at([x + 2, y]), n]] : [])), [blue, right] = pick(random, pairs), name = (n) => 'ABCDE'[n > blue ? n - 1 : n];
    return showing(tapped(random, 'Daraus wird ein Würfel.  Welches Feld liegt dem blauen dann gegenüber?', name(right), shuffled(random, cells.map((_, n) => n).filter((n) => n !== blue && n !== right)).slice(0, 2).map(name), `In einer Reihe liegt immer das übernächste Feld gegenüber: Das ist ${name(right)}.`), { kind: 'net', cells, blue, right, twice: null });
}

const SCALES = [{ from: 3, says: '2:1', by: 2 }, { from: 4, says: '3:1', by: 3 }, { from: 4, says: '1:2', by: 1 / 2 }];
export function enlarged(random, { from }) {
    const { says, by } = pick(random, SCALES.filter((one) => one.from <= from)), wide = integer(random, 2, 3) * 2, high = integer(random, 1, 2) * 2, side = pick(random, ['wide', 'high']), long = side === 'wide' ? wide : high, to = long * by;
    return showing(typed(`Wie viele Kästchen lang ist die rote Seite im Maßstab ${says}?`, to, by < 1 ? `${says} heißt: Alles wird halb so lang. ${long} : 2 = ${to}.` : `${says} heißt: Alles wird ${by}-mal so lang. ${by} · ${long} = ${to}.`), { kind: 'enlarged', wide, high, cut: [integer(random, 1, wide - 1), integer(random, 1, high - 1)], side });
}
