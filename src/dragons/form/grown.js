// What grows on the skin of one dragon, as cards (data/dragonGrowths.js): each has its root at a place of the skin, takes its colour from there, and goes where that goes. Pure.
import { CELLS, earsOf, GROWTHS, growthsOf, INSTEAD_OF, MATERIALS, RAYS, ROOM, ROWS, TINTS } from '../../data/dragonGrowths.js';
import { MANE_TINTS } from '../../data/dragonManes.js';
import { hashText, seeded } from '../random.js';
import { along, mirrored, mix, unit } from './parts.js';

const DEGREE = Math.PI / 180, SUNK = 0.012; // so deep in the skin a root is
const TURNED = 0.9, CROSSED = 38; // radians a wild one is turned at the most; degrees every second one is turned off the plane of a ridge, so it is seen from ahead, too
const PALE = [0.98, 0.97, 0.93], INSIDE = 0.09, THROUGH = 0.4; // the skin is looked for from so far inside, and at the most so far away
/** So far off all of its face lies the place in the painting its root has its colour from (shade.js). */
export const PLACED = 8;
const FLAT = 1.5; // instead of how far from its root: a part of the skin, with hardly a line round it

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** What of a way is left across another. */
const beside = (way, up) => unit(add(way, up, -dot(way, up)));
/** Turned round an axis. */
const spun = (a, axis, turn) => add(add(a.map((value) => value * Math.cos(turn)), cross(axis, a), Math.sin(turn)), axis, dot(axis, a) * (1 - Math.cos(turn)));

/** A bent net with a picture of the sheet on it. rows: from the root to the tip: [middle, half its width as a vector, how far its rims come forward as a vector], columns: 2 flat, 3 bent -> a piece as in parts.js that is a card */
function net(rows, columns, cell, tone, spot, out = spot.out) {
    const at = [], outs = [], tones = [], corners = [], grain = [], places = [], column = cell % CELLS, row = Math.floor(cell / CELLS), wide = 0.5 - ROOM;
    rows.forEach(([middle, half, rim], j) => {
        const t = j / (rows.length - 1);
        for (let i = 0; i < columns; i++) {
            const side = (i / (columns - 1)) * 2 - 1;
            at.push(...add(add(middle, half, side), rim, side * side));
            outs.push(...out);
            tones.push(...tone);
            grain.push([(column + 0.5 + side * wide) / CELLS, (row + 1 - ROOM - t * (1 - 2 * ROOM)) / ROWS]);
            places.push([PLACED + spot.uv[0], PLACED + spot.uv[1], t]);
            if (i && j) { const a = (j - 1) * columns + i - 1, b = a + columns; corners.push(a, a + 1, b, a + 1, b + 1, b); }
        }
    });
    return { at, out: outs, tone: tones, corners, grain, places, columns };
}

/** One that stands on the skin. spot: { at, out, uv, seat } of skin.js, up: where it grows to, way: where it leans to, lean: degrees, across: the way of its width, faces: where its light comes from, if not from where its skin looks */
function card({ spot, up, way, across, lean, bend = 16, long, broad, cell, tone, faces, sweeps = false }) {
    const steps = sweeps ? 3 : 2, rows = [], half = across.map((value) => (value * long * broad) / 2);
    let point = add(spot.at, spot.out, -SUNK);
    for (let j = 0; j <= steps; j++) {
        const turn = (lean + (bend * j) / steps) * DEGREE;
        if (j) point = add(add(point, up, (Math.cos(turn) * (long + SUNK)) / steps), way, (Math.sin(turn) * (long + SUNK)) / steps);
        const t = sweeps ? (turn * j) / steps : 0; // one that sweeps back stays as broad as it is, however far it lies over
        rows.push([point, t ? add(half.map((value) => value * Math.cos(t)), up, -Math.sin(t) * Math.hypot(...half)) : half, [0, 0, 0]]);
    }
    return net(rows, 2, cell, tone, spot, faces);
}

/** One piece of a ribbon, from one place of the back to the next. ends: two of { spot, long, way }, nth: which piece it is */
function ribbon(ends, nth, lean, cell, tone) {
    const at = [], out = [], tones = [], grain = [], places = [], column = cell % CELLS, row = Math.floor(cell / CELLS), c = Math.cos(lean * DEGREE), s = Math.sin(lean * DEGREE);
    for (const t of [0, 1]) ends.forEach(({ spot, long, way }, i) => {
        at.push(...(t ? add(add(spot.at, spot.out, c * long), way, s * long) : add(spot.at, spot.out, -SUNK)));
        out.push(...spot.out);
        tones.push(...tone);
        grain.push([(column + ROOM + (((nth % RAYS) + i) / RAYS) * (1 - 2 * ROOM)) / CELLS, (row + 1 - ROOM - t * (1 - 2 * ROOM)) / ROWS]);
        places.push([PLACED + spot.uv[0], PLACED + spot.uv[1], t]);
    });
    return { at, out, tone: tones, corners: [0, 1, 2, 1, 3, 2], grain, places, columns: 2, joined: true };
}

const CLEARS = 0.45; // so much the hair at its cheeks stands off, or its jaw would cover it
const SLOPES = 0.45; // so far its rims come down at the tip, or a deep ear would look cut off from the side
/** An ear: a hollow leaf that grows out of the side of its head. */
function ear({ cell, long, wide, up, face, bend, cup, falls = 0 }, spot, tone, small) {
    const steps = 4, way = unit([-up[0], up[1], up[2]]), looks = beside(face, way), across = unit(cross(way, looks)), rows = [], size = long * small;
    for (let j = 0; j <= steps; j++) {
        const t = j / steps, root = j ? 0 : SUNK * 1.6, middle = add(add(add(spot.at, way, size * t - root), looks, -bend * long * t * t), [0, -1, 0], falls * size * t * t);
        rows.push([middle, across.map((value) => (value * wide * small) / 2), looks.map((value, i) => value * cup * wide * (0.5 + 0.5 * t) - way[i] * size * cup * SLOPES * t ** 3)]);
    }
    return net(rows, 3, cell, tone, spot, unit(add(spot.out, looks, 0.7)));
}

/** What lies on the skin as a part of it: every corner of it is laid down there. */
function laid({ cell, long, wide }, spot, skin, tone, small) {
    const back = beside([-1, 0, 0], spot.out), high = unit(cross(spot.out, back)), up = high[1] < 0 ? high.map((value) => -value) : high, rows = [];
    const down = (x, y) => { const from = add(add(add(spot.at, back, x), up, y), spot.out, -0.05), hit = skin.hit(from, spot.out, 0.12); return add(hit?.at ?? add(from, spot.out, 0.05), spot.out, 0.007); };
    for (let j = 0; j <= 4; j++) {
        const y = (j / 4 - 0.5) * long * small, [a, b, c] = [-0.5, 0, 0.5].map((x) => down(x * wide * small, y));
        rows.push([b, add(c, a, -1).map((value) => value / 2), add(add(a, c), b, -2).map((value) => value / 2)]);
    }
    const piece = net(rows, 3, cell, tone, spot);
    return { ...piece, corners: piece.corners.map((_, i) => piece.corners[i - (i % 3) + [0, 2, 1][i % 3]]), places: piece.places.map(([u, v]) => [u, v, FLAT]) }; // its face looks out of the head
}

const mirroredCard = (piece) => ({ ...mirrored(piece), places: piece.places, columns: piece.columns, joined: piece.joined });

const COLOURS = { ...TINTS, ...MANE_TINTS };
/** Its colour, and how much of that is the colour of the painting at its root: hide goes on in it, a green takes on a little of it. */
function toneOf({ of = 'hide', tone: own, tints, hide = 0.15, pale = 0 }, colours, tint) {
    const tone = tints ? COLOURS[Object.hasOwn(COLOURS, tint ?? '') ? tint : tints[0]] : own;
    if (tone) return [...tone, hide];
    return of === 'hide' ? [...PALE, 1 - pale] : [...mix(mix(colours[of].lit, colours[of].dark, 0.12), PALE, pale), 0];
}

/** The names of the painted fins this dragon has something else for. */
export const givenUp = (dragon) => new Set(['tooth', ...Object.keys(growthsOf(dragon)).flatMap((part) => INSTEAD_OF[part])]); // teeth over its lips are drawn (shade.js)

/**
 * skin: of skinOf(), places: { at: { bone: [x, y, z] } of the form at rest, back: [x, y, out x, out y] from the head to the tail, brow: (x) -> a point on the middle of its forehead, brows: the line over its eye from the inner end on, eye, tail: { end, way, seat, uv }, holds: (seat) -> name of the bone that holds it most }, colours: of tintOf(), small: how large what grows is against that of a grown one
 * -> [{ piece, seat: the point of the net it goes with, or one for each of its corners, right: whether it is one of the right half }]
 */
export function grownOn(dragon, skin, places, colours, small = 1, old = 0) {
    const list = [], chance = seeded((hashText(dragon.species) ^ 0x51ed) >>> 0), half = (much) => (chance() - 0.5) * 2 * much, own = growthsOf(dragon, old), tint = dragon.look?.sortTint, { at: bones } = places;
    const put = (piece, seat, alone) => { list.push({ piece, seat, right: false }); if (!alone) list.push({ piece: mirroredCard(piece), seat, right: true }); };
    /** What is hide or hair gets pale with age; leaves and moss stay green, thorns as dark as its horns. */
    const toned = (material) => { const { tone, tints, of } = MATERIALS[material], [r, g, b, hide] = toneOf(MATERIALS[material], colours, tint); return tone || tints || of === 'horns' ? [r, g, b, hide] : [...mix([r, g, b], PALE, 0.6 * old), hide * (1 - 0.6 * old)]; };
    /** One card, and its mirror image unless it stands in the middle. */
    function grow(material, { spot, up = spot.out, way, across, lean, long, alone = false, bend, faces, slim = 1, sweeps }) {
        const { cell, broad, wild } = MATERIALS[material], turn = half(wild * TURNED), size = small * (1 + half(wild * 0.25));
        put(card({ spot, up, way: spun(way, up, turn), across: spun(across, up, turn), lean: lean + half(wild * 14), bend, sweeps, long: long * size, cell, faces, broad: slim * broad * (1 + half(wild * 0.15)), tone: toned(material) }), spot.seat, alone);
    }
    /** Rows along a line of [x, y, out x, out y], in the middle of the body or beside it. */
    function rows(ways, line, material) {
        const { ribbon: whole, big = 1, few = 1 } = MATERIALS[material], tone = toned(material);
        for (const { aside, count: many, long, over, from, to, lean, locks } of ways) { let before = null; const count = Math.max(2, Math.round(many * few)); for (let i = 0; i < count; i++) {
            const share = from + ((to - from) * (i + 0.5)) / count, [x, y, a, b] = along(line, share), [fx, fy] = along(line, share - 0.02), [nx, ny] = along(line, share + 0.02), out = unit([a, b, 0]), turn = aside * DEGREE;
            const top = skin.last([x - out[0] * INSIDE, y - out[1] * INSIDE, 0.002], out, INSIDE + 0.05);
            if (!top) continue;
            const thick = skin.hit(add(top.at, out, -0.004), out.map((value) => -value), THROUGH), deep = Math.min(INSIDE, thick ? Math.hypot(...add(thick.at, top.at, -1)) / 2 : INSIDE);
            const spot = aside ? skin.hit(add(top.at, out, -deep), unit([out[0] * Math.cos(turn), out[1] * Math.cos(turn), Math.sin(turn)]), THROUGH) : { ...top, out };
            if (!spot) { before = null; continue; }
            const way = beside([nx - fx, ny - fy, 0], spot.out), high = long * big * along(over, i / Math.max(1, count - 1));
            if (whole !== undefined && !locks) {
                const here = { spot, way, long: high * small };
                if (before) put(ribbon([before, here], i, lean, whole, tone), [before.spot.seat, spot.seat, before.spot.seat, spot.seat], !aside);
                before = here;
                continue;
            }
            const crossed = MATERIALS[material].wild > 0.3 && i % 2 ? CROSSED * DEGREE * (i % 4 > 1 ? 1 : -1) : 0;
            // in the middle a card stands in the plane of the body, beside it one that lies on the skin shows its face
            grow(material, { spot, way, across: aside && MATERIALS[material].flat ? unit(cross(spot.out, way)) : spun(way, spot.out, crossed), lean, long: high, alone: !aside, sweeps: locks });
        } }
    }
    const makes = {
        ridge: (ways, material) => rows(ways, places.back, material),
        crest(ways, material) {
            const [first] = places.back, front = Math.min(bones.head[0] + 0.1, places.eye[0] + 0.01), line = [0, 1, 2, 3, 4].map((i) => places.brow(front + ((first[0] - front) * i) / 4)), end = line.length - 1;
            rows(ways, line.map(([x, y], i) => { const [p, q] = line[Math.max(0, i - 1)], [r, s] = line[Math.min(end, i + 1)], [a, b] = unit([s - q, p - r, 0]); return [x, y, a, b]; }), material);
        },
        plume(ways, material) {
            const { end, way, seat, uv } = places.tail, up = unit([-way[1], way[0], 0]);
            for (const [turn, long, round] of ways) {
                const go = unit(add(way.map((value) => value * Math.cos(turn * DEGREE)), round ? [0, 0, 1] : up, Math.sin(turn * DEGREE))), side = unit(cross(go, round ? up : [0, 0, 1]));
                grow(material, { spot: { at: add(end, way, -0.02), out: up, uv, seat }, up: go, way: round ? up : side, across: side, lean: 0, bend: round ? 0 : 10 * Math.sign(turn), long, alone: true });
            }
        },
        spurs(ways, material) {
            for (const [part, from, to, share, long, lean] of ways) {
                const a = bones[`${part}${from}L`], b = bones[`${part}${to}L`], down = unit(add(b, a, -1)), back = beside([-1, 0, 0.25], down), spot = skin.hit(mix(a, b, share), back, THROUGH);
                if (spot) grow(material, { spot, up: back, way: down, across: MATERIALS[material].flat ? unit(cross(back, down)) : down, lean, long });
            }
        },
        skirt(ways, material) {
            for (const [from, to, share, count, long, lean, most] of ways) {
                const limb = !bones[from], a = bones[from] ?? bones[`${from}L`], b = bones[to] ?? bones[`${to}L`], way = unit(add(b, a, -1)), goes = from.startsWith('neck') ? way.map((value) => -value) : way, back = beside(from.startsWith('tail') ? [0, 1, 0] : [-1, 0.2, 0], way), aside = beside([0, 0, 1], way), middle = mix(a, b, share);
                let uv = null;
                for (let i = 0; i < count; i++) for (const sign of limb ? [1, -1] : [1]) {
                    const turn = ((i + 0.5) / count) * most * DEGREE * sign, out = add(back.map((value) => value * Math.cos(turn)), aside, Math.sin(turn)), spot = skin.hit([middle[0], middle[1], Math.max(0.002, middle[2])], out, THROUGH);
                    uv ??= spot?.uv; // all of a ring in the colour it has at the back
                    if (spot) grow(material, { spot: { ...spot, out, uv }, way: goes, across: unit(cross(out, goes)), lean: lean + (i % 2) * 5, long: long * (1 - (i % 2) * 0.08) });
                }
            }
        },
        beard({ chin, brows }, material) {
            const { eye } = places, size = (own.beard && dragon.look?.beard ? 1 : 0.45 + 0.55 * old) * (MATERIALS[material].flat ? 0.85 : 1), nose = skin.last([eye[0], eye[1] - 0.09, 0.002], [1, 0, 0], THROUGH)?.at[0] ?? eye[0] + 0.15, jaw = bones.jaw?.[0] ?? eye[0] - 0.1;
            for (const [share, aside, long, lean] of chin) {
                const turn = aside * DEGREE, spot = skin.last([jaw + (nose - jaw) * share, eye[1] - 0.08, 0.002], [0, -Math.cos(turn), Math.sin(turn)], 0.2);
                if (!spot) continue;
                const down = unit(add([0, -1, 0], spot.out, aside ? CLEARS : 0)), back = beside([-1, 0, 0], down);
                for (const across of aside ? [unit(add(back, [0, 0, 1], 0.6))] : [back, [0, 0, 1]]) grow(material, { spot, up: down, way: back, across, lean, long: long * size, bend: 22, alone: !aside, faces: unit([0.35, 0.3, aside ? 0.8 : 0]) }); // it hangs under its chin, but catches the light
            }
            for (const [share, long, lean, droop] of places.brows ? brows : []) {
                const [x, y] = along(places.brows, share), spot = skin.last([x, y - 0.012, 0.002], unit([0, 0.2, 1]), THROUGH);
                const way = spot && beside(add(along(places.brows, share + 0.12), along(places.brows, share - 0.12), -1), spot.out); // it lies over the skin along the brow, towards its ear
                if (spot) grow(material, { spot, way, across: unit(cross(spot.out, way)), lean, long: long * size, bend: droop, slim: 0.42 });
            }
        },
        coat({ on, apart, up: least, long, lean }, material) {
            const { flat } = MATERIALS[material], next = { hip: 'tail1', chest: 'hip', neck2: 'neck1', neck1: 'chest', head: 'neck2' }, place = (key) => bones[key] ?? bones[`${key}L`], after = (key) => next[key] ?? key.replace(/\d/, (n) => Number(n) + 1), lies = (key) => (place(after(key)) ? add(place(after(key)), place(key), -1) : [-1, -0.3, 0]); // hair lies towards the tail and the paws
            for (const spot of skin.spots(on.join(), apart, (corner) => on.includes(places.holds(corner)), ({ out }) => out[1] > least, seeded(apart * 1e4))) {
                const key = places.holds(spot.seat), way = beside(lies(key), spot.out);
                grow(material, { spot, way, across: spun(unit(cross(spot.out, way)), spot.out, flat ? 0 : 0.5), lean, long });
            }
        },
    };
    for (const part of Object.keys(makes)) if (own[part]) makes[part](GROWTHS[part][own[part][0]], own[part][1]);
    const kind = earsOf(dragon);
    if (kind) for (let i = 0; i < (kind.many ?? 1); i++) {
        const [back, high] = kind.away, turn = (high - i * 24) * DEGREE, spot = skin.hit([places.eye[0] - back - i * 0.012, places.eye[1], 0.002], [0, Math.sin(turn), Math.cos(turn)], THROUGH), tone = toneOf(kind, colours, tint);
        if (spot) put(kind.flat ? laid(kind, spot, skin, tone, small) : ear({ ...kind, up: [kind.up[0], kind.up[1] - i * 0.55, kind.up[2]] }, spot, tone, small), spot.seat);
    }
    return list;
}
