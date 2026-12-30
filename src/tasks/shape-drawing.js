// Draws shapes, angles and per cent (shape-figures.js) with ink on paper, true to scale. Pure.
import { EDGE, at, path, step, svg, text } from './ink.js';
import { cornersOf } from './shape-figures.js';

const ROOM = { wide: 150, high: 70 }, LETTER = 7.4; // the largest a shape gets; about the width of a letter
const RAD = Math.PI / 180;
export const outline = (points) => `M${points.map(([x, y]) => `${at(x)} ${at(y)}`).join('L')}Z`;
export const line = ([x, y], [u, v]) => `M${at(x)} ${at(y)}L${at(u)} ${at(v)}`;
const between = (a, b, part = 0.5) => a.map((one, n) => one + (b[n] - one) * part);

/** Points in the measures of the task, y upwards -> a function that puts them on the paper, as large as the room allows. */
function fitted(points, left, top, room = ROOM) {
    const xs = points.map(([x]) => x), ys = points.map(([, y]) => y), [x0, x1, y1] = [Math.min(...xs), Math.max(...xs), Math.max(...ys)], y0 = Math.min(...ys);
    const scale = Math.min(room.wide / (x1 - x0), room.high / (y1 - y0));
    const place = ([x, y]) => [left + (x - x0) * scale, top + (y1 - y) * scale];
    return { place, scale, wide: (x1 - x0) * scale, high: (y1 - y0) * scale };
}

const FORMS = {
    rectangle: ({ a, h }) => ({ shape: [[0, 0], [a, 0], [a, h], [0, h]] }),
    triangle: ({ a, h }) => ({ shape: [[0, 0], [a, 0], [a * 0.35, h]], ghost: [[0, 0], [a, 0], [a, h], [0, h]], height: [[a * 0.35, 0], [a * 0.35, h]] }), // the rectangle round it is twice as large
    parallelogram: ({ a, h }) => { const s = a * 0.3; return { shape: [[0, 0], [a, 0], [a + s, h], [s, h]], ghost: [[s, 0], [a + s, 0], [a + s, h], [s, h]], height: [[s, 0], [s, h]], free: a - s / 2 }; },
    trapezoid: ({ a, h, c }) => { const s = (a - c) * 0.35; return { shape: [[0, 0], [a, 0], [s + c, h], [s, h]], ghost: [[a, 0], [a + c, 0], [a + s + c, h], [s + c, h]], height: [[s, 0], [s, h]], above: [s, s + c], free: (a + c - s) / 2 }; }, // a second one beside it, upside down
};
function drawFlat({ form, says, round, ...sizes }) {
    const { shape, ghost, height, above, free = 0 } = FORMS[form](sizes), left = 24, top = above ? 20 : EDGE + 2, { place, wide, high, scale } = fitted([...shape, ...(ghost ?? [])], left, top), put = (points) => points.map(place);
    const [a, b] = put([[0, 0], [sizes.a, 0]]), long = says.h.length * LETTER, side = free * scale > long + 10 ? put(height)[0][0] + 5 : left + wide + 7; // the height beside its line where there is room, else beside it all
    const words = [text((a[0] + b[0]) / 2, top + high + 16, says.a), text(side, top + high / 2 + 5, says.h, 'side'), ...(says.inside ? [text(left + wide / 2, top + high / 2 + 5, says.inside)] : []), ...(above ? [text(between(...put([[above[0], 0], [above[1], 0]]))[0], top - 6, says.c)] : [])];
    return svg(Math.max(left + wide + 8, side + long), top + high + 21, step(path(outline(put(shape)), round ? 'shape round' : 'shape') + words.join('') + (height ? path(line(...put(height)), 'height') : ''), 0) + (ghost ? step(path(outline(put(ghost)), 'ghost'), 1) : ''));
}

/** The rectangle round it is twice as large. */
function drawKite({ e, f, at: share, says }) {
    const cross = e * (1 - share), corners = [[f / 2, 0], [f, cross], [f / 2, e], [0, cross]], left = 14, top = EDGE + 2, { place, wide, high } = fitted([[0, 0], [f, e]], left, top, { wide: 130, high: 74 }), [low, right, up, back] = corners.map(place);
    return svg(left + wide + 12 + says[0].length * LETTER, top + high + 21, step(path(outline([low, right, up, back]), 'shape') + path(line(low, up), 'height') + path(line(back, right), 'height') + text(left + wide / 2, top + high + 16, says[1]) + text(left + wide + 7, top + high / 2 + 5, says[0], 'side'), 0)
        + step(path(outline([[0, 0], [f, 0], [f, e], [0, e]].map(place)), 'ghost'), 1));
}

export const wedge = ([x, y], from, to, r) => `M${at(x)} ${at(y)}L${at(x + r * Math.cos(from * RAD))} ${at(y - r * Math.sin(from * RAD))}A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 0 ${at(x + r * Math.cos(to * RAD))} ${at(y - r * Math.sin(to * RAD))}Z`;

function drawCorners({ angles, found, open }) {
    const points = cornersOf(angles);
    const left = 34, top = 18, { place, wide, high } = fitted(points, left, top, { wide: 150, high: 62 }), on = points.map(place), many = on.length, middle = [0, 1].map((n) => on.reduce((sum, one) => sum + one[n], 0) / many);
    const beside = on.map((corner, index) => { // where the words stand: away from the middle
        const off = [corner[0] - middle[0], corner[1] - middle[1]], long = Math.hypot(...off), says = open && found.includes(index) ? '?' : `${angles[index]}°`;
        return { says, x: corner[0] + (off[0] / long) * (says.length > 3 ? 21 : 17), y: corner[1] + (off[1] / long) * 12 + 5 };
    });
    for (const [n, one] of beside.entries()) for (const other of beside.slice(n + 1)) { // two corners close together: their words make room for each other
        const need = ((one.says.length + other.says.length) / 2) * LETTER + 3, [left, right] = one.x < other.x ? [one, other] : [other, one], short = need - (right.x - left.x);
        if (short > 0 && Math.abs(one.y - other.y) < 13) { left.x -= short / 2; right.x += short / 2; }
    }
    const drawn = on.map((corner, index) => {
        const headings = [on[(index + 1) % many], on[(index + many - 1) % many]].map(([x, y]) => (Math.atan2(corner[1] - y, x - corner[0]) / RAD + 360) % 360), from = headings[0], to = headings[1] < from ? headings[1] + 360 : headings[1];
        const { says, x, y } = beside[index], name = found.includes(index) ? 'found' : '';
        return step(path(wedge(corner, from, to, 13), `wedge ${name}`.trim()) + text(x, y, says, name), found.includes(index) ? 1 : 0);
    });
    return svg(2 * left + wide, top + high + 18, step(path(outline(on), 'shape'), 0) + drawn.join(''));
}

const CROSSINGS = { neighbour: [[0, 0, 0]], Stufenwinkel: [[0, 0, 0], [1, 0, 0]], Wechselwinkel: [[0, 0, 0], [1, 180, 0]], Scheitelwinkel: [[0, 0, 0], [0, 180, 0]] };
function drawCross({ one, way, open }) {
    const alone = way === 'neighbour' || way === 'Scheitelwinkel', below = way !== 'neighbour', first = 38, gap = alone ? 0 : 34, wide = 210, slope = 1 / Math.tan(one * RAD), high = first + gap + (below ? 38 : 14), xAt = (y) => wide / 2 + (first + gap / 2 - y) * slope;
    const reach = (y) => Math.min(Math.max(xAt(y), 6), wide - 6), yAt = (x) => first + gap / 2 - (x - wide / 2) / slope, end = (y) => { const x = reach(y); return [x, x === xAt(y) || one === 90 ? y : yAt(x)]; };
    const spots = [[xAt(first), first], [xAt(first + gap), first + gap]];
    const angle = ([x, y], from, to, says, name) => { const half = ((from + to) / 2) * RAD, far = Math.min(58, Math.max(27, 13 / Math.sin(((to - from) / 2) * RAD))); return path(wedge([x, y], from, to, 14), `wedge ${name}`.trim()) + text(x + far * Math.cos(half) * 1.1, y - far * Math.sin(half) + 5, says, name); };
    const lines = path(line(end(4), end(high - 4))) + [...new Set([first, first + gap])].map((y) => path(line([6, y], [wide - 6, y]))).join('');
    const marks = CROSSINGS[way].map(([at, turn], index) => step(angle(spots[at], turn, turn + one, open && index ? '?' : `${one}°`, index ? 'found' : ''), index));
    return svg(wide, high, step(lines, 0) + marks.join('') + (way === 'neighbour' ? step(angle(spots[0], one, 180, open ? '?' : `${180 - one}°`, 'found'), 1) : ''));
}

function drawThales({ one, open }) {
    const r = 60, middle = 86, ground = r + 18, a = [middle - r, ground], b = [middle + r, ground], c = [middle + r * Math.cos(2 * one * RAD), ground - r * Math.sin(2 * one * RAD)], dir = (from, to, long) => { const d = Math.hypot(to[0] - from[0], to[1] - from[1]); return [((to[0] - from[0]) / d) * long, ((to[1] - from[1]) / d) * long]; };
    const [p, q] = [dir(c, a, 9), dir(c, b, 9)], corner = `M${at(c[0] + p[0])} ${at(c[1] + p[1])}l${at(q[0])} ${at(q[1])}l${at(-p[0])} ${at(-p[1])}`;
    return svg(2 * middle, ground + 18, step(path(`M${a[0]} ${ground}A${r} ${r} 0 0 1 ${b[0]} ${ground}`, 'ghost') + path(outline([a, b, c]), 'shape') + path(corner) + path(wedge(a, 0, one, 18), 'wedge') + text(a[0], ground + 15, `A: ${one}°`) + text(c[0] + 17 * Math.cos(2 * one * RAD), c[1] - 9 * Math.sin(2 * one * RAD) + 1, '90°'), 0)
        + step(path(wedge(b, 90 + one, 180, 18), 'wedge found') + text(b[0], ground + 15, open ? 'B: ?' : `B: ${90 - one}°`, 'found'), 1));
}

function drawCircle({ says, across, round }) {
    const r = 40, x = r + EDGE + 2, y = x;
    return svg(2 * x + 8 + says.length * LETTER, 2 * y, `<circle class="${round ? 'shape round' : 'shape'}" cx="${x}" cy="${y}" r="${r}"/>${path(line([across ? x - r : x, y], [x + r, y]))}<circle class="point" cx="${x}" cy="${y}" r="2.4"/>${path(line([x + r + 4, y], [x + r + 9, y]), 'ghost')}${text(x + r + 12, y + 5, says, 'side')}`);
}

function drawPie({ part, says }) {
    const r = 40, x = r + EDGE + 2, start = 90 - part * 3.6;
    return svg(2 * x + 10 + Math.max(...says.map((one) => one.length)) * LETTER, 2 * x, `<circle class="pie" cx="${x}" cy="${x}" r="${r}"/>${step(path(wedge([x, x], start, 90, r), 'wedge found'), 0)}${says.map((one, n) => text(2 * x + 8, x - 4 + n * 18, one, n ? 'side' : 'side found')).join('')}`);
}

function drawBox({ sides: [long, deep, tall], says }) {
    const s = deep * 0.42, front = [[0, 0], [long, 0], [long, tall], [0, tall]], back = front.map(([x, y]) => [x + s, y + s]), left = 14 + says[2].length * LETTER, top = EDGE + 2, { place, wide, high } = fitted([...front, ...back], left, top, { wide: 130, high: 70 });
    const [f, b] = [front.map(place), back.map(place)], corner = between(f[1], b[1]);
    return svg(corner[0] + 10 + Math.max(says[1].length * LETTER, left + wide - corner[0]), top + high + 21, path(outline(f), 'shape') + path(outline([f[3], f[2], b[2], b[3]]), 'shape') + path(outline([f[1], b[1], b[2], f[2]]), 'shape')
        + text((f[0][0] + f[1][0]) / 2, f[0][1] + 16, says[0]) + text(corner[0] + 7, corner[1] + 9, says[1], 'side') + text(f[0][0] - 6, (f[0][1] + f[3][1]) / 2 + 5, says[2], 'end'));
}

/** says: [along the ground, upwards, across from the right angle, the angle at the far end of the ground] */
function drawSides({ legs: [ground, other], says }) {
    const points = [[0, 0], [ground, 0], [0, other]], left = 16 + says[1].length * LETTER, top = EDGE + 4, { place, wide, high } = fitted(points, left, top, { wide: 110, high: 66 }), [a, b, c] = points.map(place);
    const middle = between(b, c), beside = between(a, c), turn = Math.atan2(other, ground) / RAD, mark = path(`M${at(a[0] + 9)} ${at(a[1])}v-9h-9`) + (says[3] ? path(wedge(b, 180 - turn, 180, Math.min(20, wide * 0.45)), 'wedge found') + text(b[0] + 12, b[1] + 4, says[3], 'found') : '');
    return svg(Math.max(left + wide + 8, middle[0] + 9 + says[2].length * LETTER), top + high + 21, step(path(outline([a, b, c]), 'shape') + mark + text((a[0] + b[0]) / 2, a[1] + 16, says[0]) + text(beside[0] - 7, beside[1] + 2, says[1], 'end') + text(middle[0] + 7, middle[1] - 1, says[2], 'side'), 0));
}

const BAR = 164, STEPS = [50, 25, 20, 10, 5];
function drawStrip({ part, says, found, open }) {
    const top = 18, high = 20, filled = (BAR * part) / 100, middle = Math.max(filled / 2, 14) + EDGE, each = STEPS.find((one) => part % one === 0), name = (one) => (found === one ? 'found' : ''), told = (one, words) => (open && found === one ? '?' : words), side = EDGE + BAR + 7;
    const marks = each ? Array.from({ length: 100 / each - 1 }, (_, n) => path(`M${at(EDGE + (BAR * each * (n + 1)) / 100)} ${top}v${high}`, 'mark')).join('') : '';
    return svg(side + Math.max(5, says.whole.length) * LETTER, top + high + 18, path(`M${EDGE} ${top}h${BAR}v${high}h${-BAR}Z`, 'pie') + step(path(`M${EDGE} ${top}h${at(filled)}v${high}h${at(-filled)}Z`, 'wedge found'), 0) + marks
        + text(middle, 13, told('percent', `${part}\u00a0%`), name('percent')) + text(middle + (says.part.length > 4 ? Math.max(0, says.part.length * LETTER * 0.5 - middle) : 0), top + high + 15, told('part', says.part), name('part')) + text(side, 13, '100\u00a0%', 'side') + text(side, top + high + 15, told('whole', says.whole), `side ${name('whole')}`.trim()));
}

export const SHAPES = { flat: drawFlat, corners: drawCorners, cross: drawCross, thales: drawThales, circle: drawCircle, pie: drawPie, box: drawBox, sides: drawSides, strip: drawStrip, kite: drawKite };
