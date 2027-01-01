// Lines and parabolas in their axes, the square of a sum, the circle of sine and cosine, for graph-drawing.js. Pure. A curve is a list of its coefficients: [start, slope, square, …].
//   { kind: 'graph', curves, x: [from, to], y: [from, to], point: [x, y], says: { x, y, at } }   says: below the point on the x axis, beside it on the y axis, at the point itself; what is not said is not drawn
//   { kind: 'graph', …, legs: [[x, y], [x, y]], says: { across, up } }                           the triangle between two points of a line
//   { kind: 'graph', …, from, to, says: { x, from, area } }                                      the area below the curve between the two; from: only said where it is not 0
//   { kind: 'square', says: [a, ab, bb] }                                                        (x + a)², cut into its four parts
//   { kind: 'turn', degrees, name: 'sin' | 'cos', says }
// hint: as in figures.js
import { whole } from './notation.js';

export const valueOf = (curve, x) => curve.reduce((sum, one, power) => sum + one * x ** power, 0);

/** Lines that meet at x, or one that meets the axis there. */
export function meetingFigure(curves, x) {
    const y = valueOf(curves[0], x), far = curves.length > 1 ? 1.5 * x : 2 * x, ends = curves.flatMap((one) => [valueOf(one, 0), valueOf(one, far)]);
    return { kind: 'graph', curves, x: [0, far], y: [Math.min(0, ...ends), Math.max(...ends)], point: [x, y], says: { x: `x = ${x}` }, hint: { says: { x: 'x = ?' } } };
}
/** f(x) read off: up from x, over to the axis. */
export function valueFigure(curve, x) {
    const y = valueOf(curve, x), far = x * 1.25;
    return { kind: 'graph', curves: [curve], x: [0, far], y: [0, valueOf(curve, far)], point: [x, y], says: { x: `${x}`, y: `${y}` }, hint: { says: { x: `${x}`, y: '?' } } };
}
/** From one point of a line to another: so many to the right, so many up. */
export function slopeFigure([x, y], step, rise) {
    const curve = [y - (rise / step) * x, rise / step], far = x + step * 1.4, below = Math.min(0, curve[0]);
    return { kind: 'graph', curves: [curve], x: [0, far], y: [below, valueOf(curve, far)], legs: [[x, y], [x + step, y + rise]], says: { across: `${step}`, up: `${rise}` }, hint: { says: { across: '?', up: '?' } } };
}
const REACH = 2.4; // so far to both sides of its lowest point a parabola is seen
export function vertexFigure(x, y, words) {
    const curve = [x * x + y, -2 * x, 1], top = Math.max(y + REACH ** 2, 1), low = Math.min(y, 0);
    return { kind: 'graph', curves: [curve], x: [Math.min(0, x - REACH), Math.max(0, x + REACH)], y: [low, top], point: [x, y], says: { at: words }, hint: { says: { at: '?' } } };
}
/** (x - low) · (x - high): where it meets the axis for the last time. */
export function zerosFigure(low, high) {
    const curve = [low * high, -(low + high), 1], wide = high - low, deep = (wide / 2) ** 2;
    return { kind: 'graph', curves: [curve], x: [Math.min(0, low - wide * 0.2), Math.max(0, high + wide * 0.5)], y: [-deep, deep * 0.8], point: [high, 0], says: { beside: `x = ${whole(high)}` }, hint: { says: { beside: 'x = ?' } } };
}
/** The highest or the lowest point of a parabola that starts at (0|start). */
export function turningFigure(start, steep, at) {
    const curve = [start, -2 * steep * at, steep], end = valueOf(curve, at), other = -end * 0.4, says = (x) => ({ x: `x = ${x}` });
    return { kind: 'graph', curves: [curve], x: [0, 2.2 * at], y: [Math.min(0, end, other), Math.max(start, end, other)], point: [at, end], says: says(at), hint: { says: says('?') } };
}
export function areaFigure(curve, from, to, area) {
    const far = to * 1.2, high = Math.max(valueOf(curve, far), 1.4 * valueOf(curve, to * 0.8)), ends = { x: `${to}`, ...(from && { from: `${from}` }) };
    return { kind: 'graph', curves: [curve], x: [0, far], y: [0, high], from, to, says: { ...ends, area: `${area}` }, hint: { says: { ...ends, area: '?' } } };
}
export const squareFigure = (a) => ({ kind: 'square', says: [`${a}`, `${a}x`, `${a * a}`], hint: { says: [`${a}`, '?', '?'] } });
export const turnFigure = (degrees, name, value) => ({ kind: 'turn', degrees, name, says: `${name} = ${value}`, hint: { says: `${name} = ?` } });
