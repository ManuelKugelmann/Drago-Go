// What a task about shapes, angles or per cent looks like, for figure-drawing.js. Pure: lengths and angles as they are in the task, and what is written at them; `found`: the one that was asked.
//   { kind: 'flat', form, a, h, c, says: { a, h, c }, round }    rectangle, triangle, parallelogram, trapezoid; round: its outline is what counts
//   { kind: 'corners', angles, found }                           a triangle or a quadrilateral by its angles
//   { kind: 'cross', one, way }                                  lines that cross: which angles are as large, or complete each other
//   { kind: 'thales', one } { kind: 'circle', says, across, round } { kind: 'box', sides, says } { kind: 'pie', part, says }
//   { kind: 'sides', legs, says }                                a triangle with a right angle: along the ground, upwards, across, the angle at the far end
//   { kind: 'strip', part, says: { part, whole }, found }        so much per cent of a whole
export const flatFigure = (form, sizes, says, round = false) => ({ kind: 'flat', form, ...sizes, says, ...(round && { round }) });
export const cornersFigure = (...angles) => (angles.every((one) => one > 0 && one < 180) && cornersOf(angles) ? { kind: 'corners', angles, found: angles.length - 1 } : null);
export const crossFigure = (one, way) => ({ kind: 'cross', one, way });
export const thalesFigure = (one) => ({ kind: 'thales', one });
export const circleFigure = (says, { across = false, round = false } = {}) => ({ kind: 'circle', says, across, round });
export const boxFigure = (sides, says) => ({ kind: 'box', sides, says });
export const pieFigure = (part, says) => ({ kind: 'pie', part, says });
export const sidesFigure = (legs, ...says) => ({ kind: 'sides', legs, says: says.map(String) });
export const stripFigure = (part, says, found) => ({ kind: 'strip', part, says, found });

const RAD = Math.PI / 180, LONG = [0.7, 0.55, 0.9, 0.4, 1.2, 0.25, 1.6, 2.2], LEAST = 0.2; // the left side beside the lower one, the likeliest first; no side is shorter than that
/** The corners of a shape with these angles, against the clock from the lower left, the lower side 1 long; null where no such shape looks like one. */
export function cornersOf([a, b, c, d]) {
    const go = ([x, y], heading, long) => [x + long * Math.cos(heading * RAD), y + long * Math.sin(heading * RAD)], B = [1, 0];
    if (d === undefined) return [[0, 0], B, go([0, 0], a, Math.sin(b * RAD) / Math.sin(c * RAD))];
    const right = 180 - b, over = 360 - b - c, [p, q, r, s] = [Math.cos(right * RAD), Math.cos(over * RAD), Math.sin(right * RAD), Math.sin(over * RAD)], det = p * s - q * r;
    for (const long of LONG) {
        const [x, y] = go([0, 0], a, long), up = ((x - 1) * s - y * q) / det, back = (p * y - r * (x - 1)) / det;
        if (up > LEAST && back > LEAST) return [[0, 0], B, go(B, right, up), [x, y]];
    }
    return null;
}
