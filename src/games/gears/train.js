// "Räderwerk", pure: where the wheels of a row stand and how their teeth lie, so that they mesh. A wheel with z teeth has the radius z / 2 up to the middle of
// its teeth: one tooth of any wheel is as wide as one of any other. Angles as on the screen: 0 to the right, growing clockwise.
import { integer } from '../../tasks/chance.js';

/** So far a tooth reaches out over that radius, and its gap into it. */
export const TOOTH = { out: 0.85, in: 1 };
const FREE = 0.6; // units between two wheels that are not to touch
const LARGEST = 2.5; // a unit is never larger than this in the scene, or two small wheels would look like millstones
const DRAWS = 80, STEEP = 62; // ways that are tried; degrees a wheel stands higher or lower than the one before at most
const TAU = 2 * Math.PI;

const reach = (teeth) => teeth / 2 + TOOTH.out;

/**
 * Lays the row into a room. wheels: teeth of each, the first one leftmost, the last one rightmost; room: { x, y, wide, high }; level: all on one line.
 * -> { unit: one unit in the measure of the room, at: [[x, y]], turned: [the angle of a tooth of each wheel, so that all mesh] }
 */
export function layTrain(wheels, room, random, level = false) {
    let best = null;
    for (let n = level ? DRAWS : 0; n <= DRAWS; n++) { // the last one lies on a line, and that is always clear
        const at = [[0, 0]], first = random() < 0.5 ? 1 : -1;
        for (let i = 1; i < wheels.length; i++) {
            const far = (wheels[i - 1] + wheels[i]) / 2, angle = n === DRAWS ? 0 : ((first * (i % 2 ? 1 : -1) * integer(random, 0, STEEP)) / 180) * Math.PI;
            at.push([at[i - 1][0] + far * Math.cos(angle), at[i - 1][1] + far * Math.sin(angle)]);
        }
        const clear = at.every((a, i) => at.every((b, k) => k <= i + 1 || Math.hypot(a[0] - b[0], a[1] - b[1]) >= reach(wheels[i]) + reach(wheels[k]) + FREE));
        const edge = (side, sign, axis) => side(...at.map((one, i) => one[axis] + sign * reach(wheels[i]))), [left, right, top, foot] = [edge(Math.min, -1, 0), edge(Math.max, 1, 0), edge(Math.min, -1, 1), edge(Math.max, 1, 1)];
        const unit = Math.min(LARGEST, room.wide / (right - left), room.high / (foot - top));
        if (clear && !(best?.unit >= unit)) best = { unit, at, middle: [(left + right) / 2, (top + foot) / 2] };
    }
    const { unit, at, middle } = best, placed = at.map(([x, y]) => [room.x + room.wide / 2 + (x - middle[0]) * unit, room.y + room.high / 2 + (y - middle[1]) * unit]);
    return { unit, at: placed, turned: meshed(wheels, placed) };
}

/** The row on a line, each unit so large, the middle of the whole row at [x, y]. -> as layTrain */
export function inLine(wheels, unit, [x, y]) {
    const far = wheels.map((teeth, i) => wheels.slice(0, i).reduce((sum, one) => sum + one, 0) + teeth / 2), half = wheels.reduce((sum, one) => sum + one, 0) / 2, at = far.map((one) => [x + (one - half) * unit, y]);
    return { unit, at, turned: meshed(wheels, at) };
}

/** The angle of one tooth of each wheel: on the line from a wheel to the next a tooth of the one stands in a gap of the other. */
export function meshed(wheels, at) {
    const turned = [0];
    for (let i = 1; i < wheels.length; i++) {
        const [dx, dy] = [at[i][0] - at[i - 1][0], at[i][1] - at[i - 1][1]], line = Math.atan2(dy, dx);
        const share = ((line - turned[i - 1]) * wheels[i - 1]) / TAU; // so many teeth lie between its own tooth and the line; the other wheel turns against it
        turned.push((line + Math.PI + ((share - 0.5) * TAU) / wheels[i]) % TAU);
    }
    return turned;
}

/** The outline of a wheel in units, round (0, 0), a tooth at angle 0. -> [[x, y]], six points a tooth */
export function outline(teeth) {
    const r = teeth / 2, step = TAU / teeth, wide = { foot: 0.33, middle: 0.235, tip: 0.125 }; // half of a tooth, in shares of the way to the next one
    const point = (far, angle) => [far * Math.cos(angle), far * Math.sin(angle)];
    return Array.from({ length: teeth }, (_, i) => i * step).flatMap((a) => [
        point(r - TOOTH.in, a - wide.foot * step), point(r, a - wide.middle * step), point(r + TOOTH.out, a - wide.tip * step),
        point(r + TOOTH.out, a + wide.tip * step), point(r, a + wide.middle * step), point(r - TOOTH.in, a + wide.foot * step),
    ]);
}
