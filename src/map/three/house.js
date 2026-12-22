// A house as one mesh: walls, and a sloped roof where the map's rules give one, else a flat lid.
// The light is baked into the vertex colours (light.js), so the house needs no lit material. Pure.
import { cleanRing, roofMesh } from '../skeletonRoof.js';
import { fill } from './area.js';
import { createBuilder } from './builder.js';
import { shade, shadeOf } from './light.js';
import { inside, signedArea, wound } from './rings.js';
import { CHURCH, SURFACE, WINDOW_M } from './surfaces.js';

/** What counts as a house that gets a sloped roof: not a tower block, not a shed. A larger one gets none where the look says it is modern. */
export const SLOPED = { maxHeight: 14, minArea: 30, large: 700, pitch: 38, maxCorners: 90 };
/** A house as wide as this is sloped only along its walls, so far in, with a flat deck in the middle; a low one is a hall and flat. */
const WIDE = { from: 22, minHeight: 7.5, rim: 6 };
/** The hall of a church: how steep, and how much of its height at most is roof – of a part that stands on another nearly all. */
const NAVE = { pitch: 50, share: 0.55, shareAbove: 0.8 };
/** A wall is this much darker where it meets the ground. */
const FOOT = 0.8;

/**
 * The roof a house gets from a number of its own (a hash of its place): seven in ten are gabled.
 * tones: the roof colours to pick from. -> { kind, tone }
 */
export function roofChoice(pick, tones) {
    return { kind: pick % 100 < 70 ? 'gabled' : 'hipped', tone: tones[(pick >>> 8) % tones.length] };
}

/** Whole windows only: how many fit. A wall too narrow or too low for one has none. */
const windows = (metres, each = WINDOW_M) => (metres < each * 0.6 ? 0 : Math.max(1, Math.round(metres / each)));

/**
 * Four bytes tell the material where on a wall a point lies, so it can shade corners and eaves (view/solid/materials.js): the colour of the shutters,
 * windows from the left corner, windows the wall is wide, windows it is high (+ STONES with stones at its corners). A gable has GABLE for the width and
 * for the left whether there is room for one of its own in it.
 */
export const STONES = 64, GABLE = 255;
/** A gable from this height on has such room; its painting is counted in metres from the middle and from the eaves. */
const GABLE_WINDOW_M = 3.1;

/**
 * Upright walls along an outline; the outside is on the right of the way round. uv counts windows, WINDOW_M each: u goes
 * along the walls, v up from the ground floor, or from the first floor for a part that stands on another. The windows of a
 * church are as high as a storey: a hall has one, a tower several.
 */
function walls(builder, points, base, top, { wall, church, facade, trim, stones, shift }, storeys) {
    const foot = base === 0 ? FOOT : 1;
    const from = base === 0 || church ? 0 : WINDOW_M, to = from + (church ? storeys * 4 : windows(top - base)) * WINDOW_M;
    builder.paint(church ? SURFACE.church : facade);
    const high = Math.min(STONES - 1, Math.round(to / WINDOW_M)) + (stones ? STONES : 0);
    let run = shift * WINDOW_M;
    for (let i = 0; i < points.length; i++) {
        const a = points[i], b = points[(i + 1) % points.length];
        const dx = b[0] - a[0], dy = b[1] - a[1], length = Math.hypot(dx, dy);
        if (!(length > 0)) continue;
        const light = shade(dy / length, -dx / length, 0);
        const red = wall[0] * light, green = wall[1] * light, blue = wall[2] * light;
        const wide = Math.min(GABLE - 1, windows(length, church ? CHURCH.bay : WINDOW_M)), end = run + wide * WINDOW_M;
        builder.mark(trim, 0, wide, high);
        const low = builder.vertex(a[0], a[1], base, run, from, red * foot, green * foot, blue * foot);
        builder.mark(trim, wide, wide, high);
        builder.vertex(b[0], b[1], base, end, from, red * foot, green * foot, blue * foot);
        builder.vertex(b[0], b[1], top, end, to, red, green, blue);
        builder.mark(trim, 0, wide, high);
        builder.vertex(a[0], a[1], top, run, to, red, green, blue);
        builder.triangle(low, low + 1, low + 2);
        builder.triangle(low, low + 2, low + 3);
        run = end;
    }
}

/** A roof slope: faces up, lit by its tilt. u = metres along the eaves, v = metres up the slope, so tiles lie in rows. */
function slope(builder, [a, b, c], height, roof, tiles = SURFACE.tiles, rise = 0) {
    const turn = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (turn === 0) return;
    const light = shadeOf([a, b, c]);
    const first = builder.count;
    // downhill, as a direction on the ground, and how much longer the slope is than its shadow
    const nx = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
    const flat = Math.hypot(nx, ny), side = turn > 0 ? 1 : -1;
    const dx = flat > 1e-9 ? (nx / flat) * side : 0, dy = flat > 1e-9 ? (ny / flat) * side : -1, longer = Math.hypot(flat, turn) / Math.abs(turn);
    builder.paint(tiles);
    for (const p of turn > 0 ? [a, b, c] : [a, c, b]) {
        // how far up the roof it is
        builder.mark(0, 0, 0, rise ? (255 * p[2]) / rise : 128);
        builder.vertex(p[0], p[1], height + p[2], p[1] * dx - p[0] * dy, -(p[0] * dx + p[1] * dy) * longer, roof[0] * light, roof[1] * light, roof[2] * light);
    }
    builder.triangle(first, first + 1, first + 2);
}

/** A flat piece of a roof. */
function flat(builder, [a, b, c], height, top) {
    const turn = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), light = shade(0, 0, 1), first = builder.count;
    if (Math.abs(turn) < 1e-6) return;
    builder.paint(SURFACE.lid);
    for (const p of turn > 0 ? [a, b, c] : [a, c, b]) builder.vertex(p[0], p[1], height + p[2], p[0], p[1], top[0] * light, top[1] * light, top[2] * light);
    builder.triangle(first, first + 1, first + 2);
}

/** An upright gable: part of the wall, facing out of the house. u = metres from its middle, v = metres above the eaves. */
function gable(builder, [a, b, c], outline, height, { wall, facade, church, trim }) {
    let nx = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]);
    let ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
    const length = Math.hypot(nx, ny);
    if (!(length > 1e-9)) return;
    nx /= length;
    ny /= length;
    // a step out of the gable along its front must leave the house, else the front is the other side
    const inward = inside((a[0] + b[0] + c[0]) / 3 + nx * 0.05, (a[1] + b[1] + c[1]) / 3 + ny * 0.05, outline);
    const light = inward ? shade(-nx, -ny, 0) : shade(nx, ny, 0);
    builder.paint(church ? SURFACE.plain : facade);
    const first = builder.count, tip = [a, b, c].reduce((high, p) => (p[2] > high[2] ? p : high)), along = [-ny, nx];
    builder.mark(trim, tip[2] >= GABLE_WINDOW_M ? 1 : 0, GABLE, 0);
    for (const p of inward ? [a, c, b] : [a, b, c]) {
        builder.vertex(p[0], p[1], height + p[2], (p[0] - tip[0]) * along[0] + (p[1] - tip[1]) * along[1], p[2], wall[0] * light, wall[1] * light, wall[2] * light);
    }
    builder.triangle(first, first + 1, first + 2);
}

/** The roof of a tower from its eaves up: [how wide, how high], both as a share. */
const TOWER_ROOFS = {
    spire: [[1, 0], [0, 1]],
    dome: [[1, 0], [1.07, 0.16], [0.97, 0.38], [0.66, 0.6], [0.26, 0.76], [0.11, 0.86], [0, 1]]
};
/** How much of a tower of this height is its roof. The top part of a tower is little else. */
const roofRise = (area, height, top) => Math.min(1.7 * Math.sqrt(area), height * (top ? 0.85 : 0.45));

/** The roof of a tower: rings around its middle, one above the other. */
function towerRoof(builder, outline, profile, low, rise, roof, tiles) {
    const [x, y] = centre(outline), at = ([px, py], [wide, high]) => [x + (px - x) * wide, y + (py - y) * wide, high * rise];
    for (let k = 1; k < profile.length; k++) {
        outline.forEach((a, i) => {
            const b = outline[(i + 1) % outline.length], [from, to] = [profile[k - 1], profile[k]];
            slope(builder, [at(a, from), at(b, from), at(b, to)], low, roof, tiles, rise);
            if (to[0] > 0) slope(builder, [at(a, from), at(b, to), at(a, to)], low, roof, tiles, rise);
        });
    }
}

const centre = (points) => [0, 1].map((k) => points.reduce((sum, p) => sum + p[k], 0) / points.length);

/**
 * Adds a house to a builder with colours.
 * ring: its outline [[x, y], …] in metres, closed or open, any winding. holes: courtyards, the same form (or none).
 * height: top of the walls, base: their foot (above 0 for a part that stands on another), both in metres.
 * look: { wall, roof, top, deck } as [r, g, b] 0–1; top is the flat lid and is the wall colour when left out, deck the flat middle
 * of a wide sloped roof; church: whether it has the windows of one; modern: whether it is flat when it is large; facade, trim, stones, shift: what its
 * walls are made of (facades.js); tiles: the surface of its roof.
 * kind: 'gabled', 'hipped' or 'flat' (see roofChoice), 'spire' and 'dome' for a tower or 'nave' for the hall of a church: the tip
 * is at the height, the walls end below it. Any other sloped roof stands on top of the walls and comes only where the rules of
 * SLOPED and WIDE hold and a sound roof can be worked out; every other house gets a flat lid.
 */
export function addHouse(builder, ring, holes, height, base, { wall, roof, top = wall, deck = top, church = false, modern = false, facade = SURFACE.wall, trim = 0, stones = false, shift = 0, tiles = SURFACE.tiles }, kind = 'gabled') {
    const outline = wound(cleanRing(ring), true);
    const area = Math.abs(signedArea(outline));
    if (outline.length < 3 || area < 0.01) return;
    const yards = [];
    for (const hole of holes ?? []) {
        const points = wound(cleanRing(hole), false);
        if (points.length >= 3) yards.push(points);
    }
    const tower = TOWER_ROOFS[kind], face = { wall, church, facade, trim, stones, shift };
    const nave = kind === 'nave' && !yards.length ? roofMesh(outline, { kind: 'gabled', pitch: NAVE.pitch, maxRise: (height - base) * (base > 0 ? NAVE.shareAbove : NAVE.share) }) : null;
    const rise = tower ? roofRise(area, height - base, base > 0) : nave?.rise ?? 0;
    const lid = Math.max(height - rise, base);
    if (lid > base) {
        const storeys = kind === 'nave' ? 1 : windows(lid - base, CHURCH.storey);
        for (const line of [outline, ...yards]) walls(builder, line, base, lid, face, storeys);
    }
    if (tower && rise > 0) {
        towerRoof(builder, outline, tower, lid, rise, roof, tiles);
        return;
    }
    const sloped = kind !== 'flat' && base === 0 && height > 0 && height <= SLOPED.maxHeight && area >= SLOPED.minArea && !(modern && area > SLOPED.large);
    const made = nave ?? (sloped ? roofMesh(outline, { kind, pitch: SLOPED.pitch, maxRise: Math.min(6, Math.max(2.2, height * 0.6)), holes: yards, deckFrom: WIDE.from, rim: WIDE.rim, maxCorners: SLOPED.maxCorners }) : null);
    if (!made || (!nave && made.width >= WIDE.from && height < WIDE.minHeight)) {
        const light = shade(0, 0, 1);
        builder.paint(SURFACE.lid);
        fill(builder, [outline, ...yards], lid, top[0] * light, top[1] * light, top[2] * light);
        return;
    }
    for (const triangle of made.triangles) {
        if (triangle.kind === 'gable') gable(builder, triangle.points, outline, lid, face);
        else if (triangle.kind === 'deck') flat(builder, triangle.points, lid, deck);
        else slope(builder, triangle.points, lid, roof, tiles, made.rise);
    }
}

/** One house as a mesh of its own. See addHouse. */
export function houseMesh(ring, holes, height, base, colours, kind) {
    const builder = createBuilder({ colors: true });
    addHouse(builder, ring, holes, height, base, colours, kind);
    return builder.mesh();
}
