// Pieces that grow on a 3D form: horns, blades and thin skins, made of numbers. Pure. Every piece is closed, so it has a contour like the body.
// A piece: { at: [x, y, z, ...], out: normals, tone: [r, g, b, rings, ...], corners: [...] }; rings: so many of them from its root to here (shade.js draws them), 0: none; rounds: only of hide with small scales: how far round it each corner is, 0..1..0

const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const unit = (a) => { const long = Math.hypot(...a) || 1; return [a[0] / long, a[1] / long, a[2] / long]; };
export const mix = (a, b, share) => a.map((value, i) => value + (b[i] - value) * share);
/** A value from a list of steps, share: 0 (the first) .. 1 (the last). */
export function along(list, share) {
    const place = Math.min(1, Math.max(0, share)) * (list.length - 1), i = Math.min(list.length - 2, Math.floor(place));
    return Array.isArray(list[0]) ? mix(list[i], list[i + 1], place - i) : list[i] + (list[i + 1] - list[i]) * (place - i);
}

/**
 * A round or flat body along a line. line: points, wide: half its width at each, flat: how thick it is against that, across: the way of its width (left out: any), tones: a colour for each point, around: corners round it, rings: how many are seen on it
 */
export function tube(line, wide, { flat = 1, across = [0, 0, 1], tones, around = 6, rings = 0 }) {
    const at = [], out = [], tone = [], corners = [], last = line.length - 1;
    line.forEach((point, i) => {
        const way = unit(add(line[Math.min(last, i + 1)], line[Math.max(0, i - 1)], -1)), side = unit(add(across, way, -dot(across, way))), other = cross(way, side);
        for (let k = 0; k < around; k++) {
            const turn = (k / around) * Math.PI * 2, c = Math.cos(turn), s = Math.sin(turn);
            at.push(...add(add(point, side, c * wide[i]), other, s * wide[i] * flat));
            out.push(...unit(add(add([0, 0, 0], side, c * flat), other, s)));
            tone.push(...tones[i], rings * (i / last));
        }
        if (i) for (let k = 0; k < around; k++) {
            const a = (i - 1) * around + k, b = (i - 1) * around + ((k + 1) % around);
            corners.push(a, b, a + around, b, b + around, a + around);
        }
    });
    return outwards({ at, out, tone, corners });
}

/** Thin skin from a row of roots to a row of tips, a little thick at the root. tones: [root, tip] for every ray */
export function skin(roots, tips, thick, tones) {
    const at = [], out = [], tone = [], corners = [], many = roots.length;
    for (const side of [1, -1]) roots.forEach((root, i) => {
        const next = Math.min(many - 1, i + 1), before = Math.max(0, i - 1), face = unit(cross(add(roots[next], roots[before], -1), add(tips[i], root, -1))), way = face.map((value) => value * side);
        for (const [point, much, k] of [[root, 1, 0], [tips[i], 0.25, 1]]) { at.push(...add(point, way, thick * much)); out.push(...way); tone.push(...tones[i][k], 0); }
    });
    const other = many * 2, sheet = (from) => { for (let i = 0; i + 1 < many; i++) { const a = from + i * 2; corners.push(a, a + 2, a + 1, a + 2, a + 3, a + 1); } };
    sheet(0);
    sheet(other);
    for (let i = 0; i + 1 < many; i++) corners.push(i * 2 + 1, i * 2 + 3, other + i * 2 + 1, i * 2 + 3, other + i * 2 + 3, other + i * 2 + 1); // the rim
    for (const a of [0, (many - 1) * 2]) corners.push(a, a + 1, other + a, a + 1, other + a + 1, other + a);
    return outwards({ at, out, tone, corners });
}

/** Thin skin with rows from its root to its edge. columns: [[point of each row], ..] side by side, tones: a colour for each point */
export function sheet(columns, thick, tones) {
    const at = [], out = [], tone = [], corners = [], many = columns.length, rows = columns[0].length, last = many - 1;
    for (const side of [1, -1]) columns.forEach((points, i) => points.forEach((point, j) => {
        const next = columns[Math.min(last, i + 1)], before = columns[Math.max(0, i - 1)], up = Math.max(1, j), way = unit(cross(add(next[up], before[up], -1), add(points[up], points[up - 1], -1))).map((value) => value * side);
        at.push(...add(point, way, thick * (j === rows - 1 ? 0.3 : 1)));
        out.push(...way);
        tone.push(...tones[i][j], 0);
    }));
    const other = many * rows, four = (a, b, c, d) => corners.push(a, b, c, b, d, c);
    for (let i = 0; i < last; i++) for (let j = 0; j < rows - 1; j++) for (const from of [0, other]) { const a = from + i * rows + j; four(a, a + rows, a + 1, a + rows + 1); }
    for (let i = 0; i < last; i++) { const a = i * rows + rows - 1; four(a, a + rows, other + a, other + a + rows); } // the rim
    for (const a of [0, last * rows]) for (let j = 0; j < rows - 1; j++) four(a + j, a + j + 1, other + a + j, other + a + j + 1);
    return outwards({ at, out, tone, corners });
}

/** Turns every triangle so that it looks where its corners do: the contour is drawn on the far sides. */
export function outwards(piece) {
    const { at, out, corners } = piece, of = (list, i) => [list[i * 3], list[i * 3 + 1], list[i * 3 + 2]];
    for (let i = 0; i < corners.length; i += 3) {
        const [a, b, c] = corners.slice(i, i + 3), face = cross(add(of(at, b), of(at, a), -1), add(of(at, c), of(at, a), -1)), looks = add(add(of(out, a), of(out, b)), of(out, c));
        if (dot(face, looks) < 0) [corners[i + 1], corners[i + 2]] = [c, b];
    }
    return piece;
}

/** The same piece on the other side of the dragon. */
export function mirrored({ at, out, tone, corners, rounds, grain, cut, folded }) {
    const turned = (list) => list.map((value, i) => (i % 3 === 2 ? -value : value));
    return { at: turned(at), out: turned(out), tone, rounds, grain, cut, folded: folded && { at: turned(folded.at), out: turned(folded.out) }, corners: corners.map((_, i) => corners[i - (i % 3) + [0, 2, 1][i % 3]]) };
}

const ROUND = [[0.5, 0.86], [0.85, 0.5], [1, 0.06]], OPEN = 0.004; // [how far on, how wide] the end of a blunt horn, both in half widths of it; heights: narrower ones end in a point
const DEGREE = Math.PI / 180, STEPS = 11, RING = 0.03; // from one ring of a horn to the next, heights
/**
 * A horn. root: where it begins, lean: degrees it leans back there, bend: degrees it turns back on its whole way, long, wide: at the root, half; spread: [at the root, at the tip] how far aside it goes, seat: so much of it is in the head, blunt: 0 a point .. 1, grain: 'ringed' | 'faceted' | 'grooved',
 * lit, dark: its colours -> { line, wide, pieces: of tube() }
 */
export function horn({ root, lean, bend, long, wide, spread, seat = 0, blunt = 0, grain, lit, dark, tines = [], steps = STEPS }) {
    const line = [root], widths = [], tones = [], step = long / steps;
    for (let i = 0; i <= steps; i++) {
        const t = i / steps, free = Math.max(0, t * long - seat) / (long - seat), turn = (lean + bend * free) * DEGREE;
        if (i < steps) line.push(add(line[i], unit([-Math.sin(turn), Math.cos(turn), spread[0] + (spread[1] - spread[0]) * t]), step));
        widths.push(wide * (blunt * 0.6 + (1 - blunt * 0.6) * (1 - t) ** 0.75 + 0.02) * (t * long < seat * 0.5 ? 0.6 : 1)); // slim where it is in the head
        tones.push(mix(dark, lit, Math.min(1, free * 1.7)));
    }
    const end = widths.at(-1), way = unit(add(line.at(-1), line.at(-2), -1)), rounded = end > OPEN ? ROUND : [];
    const pieces = [tube([...line, ...rounded.map(([on]) => add(line.at(-1), way, on * end))], [...widths, ...rounded.map(([, much]) => much * end)], { tones: [...tones, ...rounded.map(() => tones.at(-1))], around: grain === 'faceted' ? 4 : 6, rings: grain === 'ringed' ? Math.round(long / RING) : 0 })];
    for (const { t, turn, long: share, wide: thick, bend: bows = 0 } of tines) pieces.push(...horn({ root: along(line, t), lean: lean + bend * t + turn, bend: bows, long: long * share, wide: along(widths, t) * thick, spread: [spread[0] * 0.7 + (spread[2] ?? 0), spread[1] + (spread[2] ?? 0) * 0.6], grain, lit, dark, steps: Math.ceil(steps * 0.6) }).pieces);
    return { line, pieces };
}

/** The hide round a root, with folds and an uneven edge. line: [below, above] along what grows there, wide: half of that. */
export function collar([below, above], thick, { wide, high, uneven, folds }, { lit, dark }) {
    const way = unit(add(above, below, -1)), at = [0, 0.45, 0.8, 1].map((share) => add(below, add(above, below, -1), share * (1 + high / Math.hypot(...add(above, below, -1))) )), around = 7;
    const piece = tube(at, [0.55, wide * 1.02, wide * 0.97, 1.02].map((much) => thick * much), { tones: [lit, mix(lit, dark, 0.05), mix(lit, dark, 0.2), mix(lit, dark, 0.75)], around, rings: folds });
    piece.rounds = at.flatMap(() => Array.from({ length: around }, (_, k) => 1 - Math.abs((k / around) * 2 - 1)));
    for (let i = 2; i < 4; i++) for (let k = 0; k < around; k++) { const off = uneven * (i - 1.4) * [0.6, -0.5, 0.2, 0.9, -0.2, -0.8, 0.4][k]; for (let j = 0; j < 3; j++) piece.at[(i * around + k) * 3 + j] += way[j] * off; }
    return piece;
}

/** A flat leaf that begins at a root. way: where it goes, across: the way of its width, bows: the way it bends to, by so many degrees */
export function blade({ root, way, across, long, wide, flat, bows, bend = 0, lit, dark, steps = 5, around = 6 }) {
    const line = [root], widths = [], tones = [];
    for (let i = 0; i <= steps; i++) {
        const t = i / steps, turn = bend * t * DEGREE, go = unit(add(way.map((value) => value * Math.cos(turn)), bows ?? [0, 0, 0], Math.sin(turn)));
        if (i < steps) line.push(add(line[i], go, long / steps));
        widths.push(wide * (0.34 + 0.66 * Math.sin(Math.PI * Math.min(1, t * 1.05 + 0.08)) ** 0.8) * (t > 0.97 ? 0.08 : 1));
        tones.push(mix(dark, lit, 0.2 + 0.8 * t));
    }
    return tube(line, widths, { flat, across, tones, around });
}
