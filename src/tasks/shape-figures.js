// What a task about shapes, angles or per cent looks like, for figure-drawing.js. Pure: lengths and angles as they are in the task, and what is written at them; `found`: the one that was asked.
//   { kind: 'parts', rows: [{ of, first, second, gone, says }] } a fraction as a strip, or two that are equal (fraction-drawing.js)
//   { kind: 'twice', across: [a, b], down: [c, d], says }       a part of a part
// hint: as in figures.js; `open`: a "?" stands where the found one is.
//   { kind: 'flat', form, a, h, c, says: { a, h, c }, round }    rectangle, triangle, parallelogram, trapezoid; round: its outline is what counts
//   { kind: 'corners', angles, found }                           a triangle or a quadrilateral by its angles, against the clock from the lower left; found: which ones
//   { kind: 'angle', degrees } { kind: 'polygon', corners, way, says } (corner-drawing.js)
//   { kind: 'cross', one, way }                                  lines that cross: which angles are as large, or complete each other
//   { kind: 'thales', one } { kind: 'circle', says, across, round } { kind: 'box', sides, says } { kind: 'pie', part, says }
//   { kind: 'sides', legs, says }                                a triangle with a right angle: along the ground, upwards, across, the angle at the far end
//   { kind: 'solid', form, says: { r, h, g, s } }               cylinder, cone, pyramid (g: its ground), ball; s: how long its slope is, instead of its height
//   { kind: 'kite', e, f, at, says: [e, f] }                    a kite by its diagonals: e upwards, f across at this share of e from above; 0.5 is a rhombus
//   { kind: 'tree', names, says }                                two draws one after the other, and the way that is asked for
//   { kind: 'strip', part, says: { part, whole }, found }        so much per cent of a whole
const open = { hint: { open: true } };
/** asked: which of the sizes the task asks for */
export const flatFigure = (form, sizes, says, { round = false, asked = null, sides = false } = {}) => ({ kind: 'flat', form, ...sizes, says, ...(round && { round }), ...(asked && { hint: { says: { ...says, [asked]: '?' } } }), ...(sides && { hint: { says: { ...says, a: '?', h: '?' } } }) });
/** The number at one place is asked: "b = 16" -> "b = ?". */
const asking = (says, asked) => (asked < 0 ? {} : { hint: { says: says.map((one, index) => (index === asked ? one.replace(/\d+/, '?') : one)) } });
export const cornersFigure = (angles, found = [angles.length - 1]) => (angles.every((one) => one > 0 && one < 180) && cornersOf(angles) ? { kind: 'corners', angles, found, ...open } : null);
export const angleFigure = (degrees) => ({ kind: 'angle', degrees });
/** says: up to three lines beside it; the last one is what is asked: "= 720°" -> "= ?". */
export const polygonFigure = (corners, way, says) => ({ kind: 'polygon', corners, way, says, hint: { says: says.map((one, n) => (n === says.length - 1 ? one.replace(/[\d\u00a0]*\d(?=\D*$)/, '?') : one)) } });
export const crossFigure = (one, way) => ({ kind: 'cross', one, way, ...open });
export const thalesFigure = (one) => ({ kind: 'thales', one, ...open });
export const circleFigure = (says, { across = false, round = false } = {}) => ({ kind: 'circle', says, across, round });
export const boxFigure = (sides, says, asked = -1) => ({ kind: 'box', sides, says, ...asking(says, asked) });
export const pieFigure = (part, says) => ({ kind: 'pie', part, says, ...asking(says, 0) });
export const sidesFigure = (legs, says, asked = -1) => ({ kind: 'sides', legs, says, ...asking(says, asked) });
export const kiteFigure = (e, f, at, says, asked = -1) => ({ kind: 'kite', e, f, at, says, ...asking(says, asked) });
/** What is inside the square is known, its side is asked. */
export const rootFigure = (side, inside, says = String(side)) => flatFigure('rectangle', { a: side, h: side }, { a: says, h: says, inside }, { sides: true });
export const solidFigure = (form, says) => ({ kind: 'solid', form, says });
export const treeFigure = (names, says) => ({ kind: 'tree', names, says, hint: { says: ['?', '?'] } });
export const stripFigure = (part, says, found) => ({ kind: 'strip', part, says, found, ...open });

const over = (top, bottom) => `${top}/${bottom}`;
/** a/bottom + b/bottom, or a/bottom - b/bottom */
export function sameBottomFigure(a, b, bottom, adding) {
    const row = { of: bottom, first: a, ...(adding ? { second: b } : { gone: b }) };
    return { kind: 'parts', rows: [{ ...row, says: over(adding ? a + b : a - b, bottom) }], hint: { rows: [{ ...row, says: '?' }] } };
}
/** The same part, cut finer and coarser. */
export function shortenedFigure(top, bottom, factor) {
    const fine = { of: bottom * factor, first: top * factor, says: over(top * factor, bottom * factor) }, coarse = { of: bottom, first: top };
    return { kind: 'parts', rows: [fine, { ...coarse, says: over(top, bottom) }], hint: { rows: [fine, { ...coarse, says: '?' }] } };
}
/** A quarter of a litre in millilitres: name and value of the part, above it so many whole ones. */
export function measureFigure([first, of], name, value, wholes, whole) {
    const before = Array.from({ length: wholes }, () => ({ of: 1, first: 1, says: whole })), part = { of, first };
    return { kind: 'parts', rows: [...before, { ...part, says: `${name} = ${value}` }], hint: { rows: [...before, { ...part, says: `${name} = ?` }] } };
}
/** So many of all, as one strip. */
export const sharePartFigure = (some, all, says) => ({ kind: 'parts', rows: [{ of: all, first: some, says }], hint: { rows: [{ of: all, first: some, says: '?' }] } });
/** null: more than a whole one has no place in the field. */
export function partOfPartFigure(a, b, c, d) {
    if (a > b || c > d) return null;
    const says = [over(a, b), over(c, d)];
    return { kind: 'twice', across: [a, b], down: [c, d], says: [...says, over(a * c, b * d)], hint: { says: [...says, '?'] } };
}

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
