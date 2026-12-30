// Draws a single angle and figures with many equal sides (shape-figures.js) with ink on paper, true to scale. Pure.
import { at, path, step, svg, text } from './ink.js';
import { line, outline, wedge } from './shape-drawing.js';

const RAD = Math.PI / 180, from = ([x, y], turn, r) => [x + r * Math.cos(turn * RAD), y - r * Math.sin(turn * RAD)];

const RAY = 42;
/** unsaid: without its number. Two lines from one point, and between them the angle; a small one has its number on the other side, where there is room. */
function drawAngle({ degrees, unsaid }) {
    const middle = [62, degrees > 180 ? 42 : 48], half = degrees < 45 ? 180 : degrees / 2, [x, y] = from(middle, half, degrees < 45 ? 24 : degrees < 100 ? 39 : 32), second = degrees === 90 ? path(`M${at(middle[0] + 14)} ${at(middle[1])}v-14h-14`) : path(wedge(middle, 0, degrees, 16), 'wedge found');
    return svg(124, degrees > 180 ? 86 : 54, step(second + path(line(middle, from(middle, 0, RAY))) + path(line(middle, from(middle, degrees, RAY))) + (unsaid ? '' : text(x, y + 5, `${degrees}°`)), 0));
}

const R = 34, LEFT = 38, UP = 38, BESIDE = 2 * LEFT + 8;
/** way: 'fan' lines from one corner to all others, 'corner' one angle inside, 'middle' the angles round the middle, 'round' its outline, 'slice' one triangle up to the middle */
function drawPolygon({ corners, way, says = [] }) {
    const middle = [LEFT, UP], on = Array.from({ length: corners }, (_, n) => from(middle, -90 - 180 / corners + (360 * n) / corners, R)), one = 360 / corners, first = -90 - 180 / corners;
    const inside = {
        fan: () => on.slice(2, -1).map((end) => path(line(on[0], end), 'height')).join(''),
        corner: () => path(wedge(on[0], 0, 180 - one, 13), 'wedge found'),
        middle: () => on.map((end) => path(line(middle, end), 'height')).join('') + path(wedge(middle, first, first + one, 13), 'wedge found'),
        round: () => '',
        slice: () => path(outline([middle, on[0], on[1]]), 'wedge found') + on.map((end) => path(line(middle, end), 'height')).join(''),
    }[way];
    return svg(says.length ? BESIDE + 6 + Math.max(...says.map((word) => word.length)) * 7.4 : 2 * LEFT, 2 * UP, step(path(outline(on), way === 'round' ? 'shape round' : 'shape'), 0) + step(inside(), 1) + says.map((word, n) => text(BESIDE, UP + 5 + (n - (says.length - 1) / 2) * 17, word, 'side')).join(''));
}

export const CORNERED = { angle: drawAngle, polygon: drawPolygon };
