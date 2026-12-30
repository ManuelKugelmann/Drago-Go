// Draws bodies, two draws out of a bag, and a number that is multiplied again and again (shape-figures.js, written-figures.js). Pure.
import { EDGE, at, path, step, svg, text } from './ink.js';

const LETTER = 7.4, MIDDLE = 74, GROUND = 78, FLAT = 9; // about the width of a letter; where a body stands, and how high its round ground is seen
const arc = (x, y, wide, from) => `A${wide} ${FLAT} 0 0 1 ${at(x - from * wide)} ${y}`; // from -1: the far half of a round ground, 1: its near half
const round = (x, y, wide, from = -1) => `M${at(x + from * wide)} ${y}${arc(x, y, wide, from)}`;
const line = (x, y, u, v) => `M${at(x)} ${at(y)}L${at(u)} ${at(v)}`;

const BODIES = {
    cylinder: { wide: 40, top: 20, shape: (x, w, top) => [`${round(x, top, w)}V${GROUND}${arc(x, GROUND, w, 1)}Z`, round(x, top, w, 1)] },
    cone: { wide: 44, top: 8, shape: (x, w, top) => [`M${x} ${top}L${x + w} ${GROUND}${arc(x, GROUND, w, 1)}Z`] }
};
function drawRound(form, says) {
    const { wide, top, shape } = BODIES[form], [body, ...more] = shape(MIDDLE, wide, top);
    return [path(body, 'shape') + more.map((one) => path(one)).join('') + path(round(MIDDLE, GROUND, wide), 'ghost'),
        path(line(MIDDLE, GROUND, MIDDLE + wide, GROUND), 'height') + text(MIDDLE, GROUND + FLAT + 16, says.r) + (says.s ? '' : path(line(MIDDLE, top, MIDDLE, GROUND), 'height')) + text(MIDDLE + wide + (says.s ? -8 : 8), (top + GROUND) / 2, says.s ?? says.h, 'side')];
}
function drawBall(says) {
    const r = 42, y = 48;
    return [path(`M${MIDDLE - r} ${y}A${r} ${r} 0 1 1 ${MIDDLE + r} ${y}A${r} ${r} 0 1 1 ${MIDDLE - r} ${y}Z`, 'shape') + path(round(MIDDLE, y, r, 1)) + path(round(MIDDLE, y, r), 'ghost'), path(line(MIDDLE, y, MIDDLE + r, y), 'height') + text(MIDDLE + r + 8, y + 5, says.r, 'side')];
}
function drawPyramid(says) {
    const [a, b, c, d] = [[28, 82], [94, 82], [120, 62], [54, 62]], tip = [MIDDLE, 8], points = (list) => `M${list.map((one) => one.join(' ')).join('L')}`;
    return [path(`${points([a, b, c, tip])}Z`, 'shape') + path(points([b, tip])) + path(`${points([a, d, c])}${points([d, tip])}`, 'ghost'), path(line(...tip, ...(says.s ? [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2] : [MIDDLE, 72])), 'height') + text(116, 34, says.s ?? says.h, 'side') + text(MIDDLE, 102, says.g)];
}
const drawnBody = (form, says) => (form === 'ball' ? drawBall(says) : form === 'pyramid' ? drawPyramid(says) : drawRound(form, says));
/** Just the body, without its measures. */
export const bodyAlone = (form) => drawnBody(form, { r: '', h: '', g: '' })[0];
export function drawSolid({ form, says }) {
    const drawn = drawnBody(form, says);
    return svg(130 + (says.s ?? says.h ?? says.r).length * LETTER, form === 'ball' ? 94 : 108, drawn.map(step).join(''));
}

/** names: what is drawn and what else there is; says: the share at the first and at the second draw */
export function drawTree({ names, says }) {
    const [first, second] = [60, 158], from = first + 8 + names[0].length * LETTER, way = (x, y, u, v, name) => path(line(x, y, u, v), name), end = second + 8;
    const share = (x, y, words) => text(x, y, words, 'end found');
    return svg(end + Math.max(...names.map((one) => one.length)) * LETTER, 104,
        step(way(EDGE + 4, 60, first, 34, 'jump') + share(32, 40, says[0]) + text(first + 4, 38, names[0], 'side found') + way(EDGE + 4, 60, first, 88) + text(first + 4, 93, names[1], 'side'), 0)
        + step(way(from + 2, 33, second, 14, 'jump') + share((from + second) / 2, 16, says[1]) + text(second + 4, 18, names[0], 'side found') + way(from + 2, 33, second, 52) + text(second + 4, 57, names[1], 'side'), 1));
}

/** Where the middles of the numbers stand, with room for what is written above each jump, and how wide all of it is. */
export function growPlaces({ numbers, by }) {
    const wide = numbers.map((one) => one.length * LETTER), xs = [EDGE + wide[0] / 2];
    for (let n = 1; n < wide.length; n++) xs.push(xs[n - 1] + Math.max(by.length * LETTER + 4, (wide[n - 1] + wide[n]) / 2 + 9));
    return { xs, all: xs.at(-1) + wide.at(-1) / 2 + EDGE };
}
/** numbers: each one is the one before `by` */
export function drawGrow({ numbers, by }) {
    const { xs, all } = growPlaces({ numbers, by }), last = numbers.length - 1;
    return svg(all, 60, step(text(xs[0], 52, numbers[0]), 0) + numbers.slice(1).map((one, n) => {
        const [a, b] = [xs[n], xs[n + 1]], tip = b - 2;
        return step(path(`M${at(a)} 37Q${at((a + b) / 2)} 14 ${at(tip)} 36m-6 -5l6 5l1.5 -7`, 'jump') + text((a + b) / 2, 15, by, 'jump-name') + text(b, 52, one, n + 1 === last ? 'found' : ''), n + 1);
    }).join(''));
}
