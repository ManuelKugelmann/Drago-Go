// Draws what graph-figures.js says. Pure.
import { EDGE, at, path, step, svg, text } from './ink.js';
import { valueOf } from './graph-figures.js';

const LEFT = 40, TOP = 8, ACROSS = 160, HIGH = 72, BELOW = 20, PIECES = 24; // px; a curve is drawn in so many pieces

export function drawGraph({ curves, x: [x0, x1], y: [y0, y1], point, legs, from: since = 0, to: upTo, says }) {
    const to = ([x, y]) => [LEFT + ((x - x0) / (x1 - x0)) * ACROSS, TOP + ((y1 - y) / (y1 - y0)) * HIGH], join = (points) => `M${points.map((one) => to(one).map(at).join(' ')).join('L')}`;
    const [zero, ground] = to([0, 0]), end = LEFT + ACROSS + 8;
    const axes = path(`M${LEFT - 6} ${at(ground)}H${end}m-5 -3l5 3l-5 3M${at(zero)} ${TOP + HIGH + 4}V2m-3 5l3 -5l3 5`, 'axis');
    const pointsOf = (curve, from, end) => Array.from({ length: PIECES + 1 }, (_, n) => from + ((end - from) * n) / PIECES).map((x) => [x, valueOf(curve, x)]).filter(([, y]) => y >= y0 - 1e-9 && y <= y1 + 1e-9);
    const drawn = curves.map((curve, index) => path(join(pointsOf(curve, x0, x1)), index ? 'curve other' : 'curve'));
    const marks = [];
    if (legs) {
        const [a, b] = legs.map(to);
        marks.push(path(`M${a.map(at).join(' ')}H${at(b[0])}V${at(b[1])}`, 'jump'), text((a[0] + b[0]) / 2, a[1] + 14, says.across, 'jump-name'), text(b[0] + 6, (a[1] + b[1]) / 2 + 5, says.up, 'side found'));
    } else if (says.area) {
        const middle = since + (upTo - since) * 0.6, [edge] = to([upTo, 0]), [over, above] = to([middle, valueOf(curves[0], middle)]);
        marks.push(path(`${join([...pointsOf(curves[0], since, upTo), [upTo, 0], [since, 0]])}Z`, 'shade'), says.from ? text(to([since, 0])[0], ground + 16, says.from) : '', text(edge, ground + 16, says.x), text(over - 6, above - 8, says.area, 'end found'));
    } else {
        const [px, py] = to(point);
        if (says.x) marks.push(path(`M${at(px)} ${at(py)}V${at(ground)}`, 'ghost'), text(px, py > ground + 1 ? ground - 6 : ground + 16, says.x, says.y ? '' : 'found'));
        if (says.beside) marks.push(px < zero ? text(px - 4, ground - 6, says.beside, 'end found') : text(px + 4, ground + 16, says.beside, 'side found')); // where neither curve nor axis is
        if (says.y) marks.push(path(`M${at(px)} ${at(py)}H${at(zero)}`, 'ghost'), text(zero - 5, py + 5, says.y, 'end found'));
        if (says.at) marks.push(text(px, py + 17, says.at, 'found'));
        marks.push(`<circle class="point" cx="${at(px)}" cy="${at(py)}" r="3"/>`);
    }
    return svg(end + 14, TOP + HIGH + BELOW, step(axes + drawn[0], 0) + (drawn[1] ? step(drawn[1], 1) : '') + step(marks.join(''), drawn.length));
}

const X = 54, A = 34, CORNER = [26, 20]; // px: x and a at the side of the square
export function drawSquare({ says: [a, ax, aa] }) {
    const [x, y] = CORNER, box = (left, top, wide, high, name) => path(`M${left} ${top}h${wide}v${high}h${-wide}Z`, name), low = (top, high) => top + high / 2 + 5;
    return svg(x + X + A + EDGE + 22, y + X + A + EDGE, step(box(x, y, X, X, 'shape') + text(x + X / 2, y - 6, 'x') + text(x - 12, low(y, X), 'x') + text(x + X / 2, low(y, X), 'x²'), 0)
        + step(box(x + X, y, A, X, 'shade') + box(x, y + X, X, A, 'shade') + text(x + X + A / 2, y - 6, a) + text(x - 12, low(y + X, A), a) + text(x + X + A / 2, low(y, X), ax, 'found') + text(x + X / 2, low(y + X, A), ax, 'found'), 1)
        + step(box(x + X, y + X, A, A, 'shape') + text(x + X + A / 2, low(y + X, A), aa, 'found'), 2));
}

const RADIUS = 44;
export function drawTurn({ degrees, name, says }) {
    const middle = RADIUS + 8, turn = (degrees * Math.PI) / 180, x = middle + RADIUS * Math.cos(turn), y = middle - RADIUS * Math.sin(turn), big = degrees > 180 ? 1 : 0, small = 13;
    const angle = degrees ? path(`M${middle + small} ${middle}A${small} ${small} 0 ${big} 0 ${at(middle + small * Math.cos(turn))} ${at(middle - small * Math.sin(turn))}`, 'mark') : '';
    const leg = name === 'sin' ? path(`M${at(x)} ${middle}V${at(y)}`, 'round') : path(`M${middle} ${middle}H${at(x)}`, 'round');
    return svg(2 * middle + 12 + says.length * 8, 2 * middle, step(`<circle class="gone" cx="${middle}" cy="${middle}" r="${RADIUS}"/>${path(`M2 ${middle}H${2 * middle - 2}M${middle} 2V${2 * middle - 2}`, 'axis')}`, 0)
        + step(angle + path(`M${middle} ${middle}L${at(x)} ${at(y)}`) + text(2 * middle + 6, middle - 14, `${degrees}°`, 'side'), 1) + step(`${leg}<circle class="point" cx="${at(x)}" cy="${at(y)}" r="3"/>${text(2 * middle + 6, middle + 18, says, 'side found')}`, 2));
}
