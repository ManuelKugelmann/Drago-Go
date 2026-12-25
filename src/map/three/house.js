// A house as one mesh: walls, and a sloped roof where the map's rules give one, else a flat lid.
// The light is baked into the vertex colours (light.js), so the house needs no lit material. Pure.
import { cleanRing, roofMesh } from '../skeletonRoof.js';
import { fill } from './area.js';
import { createBuilder } from './builder.js';
import { fortify } from './castle.js';
import { leanRoof } from './leanto.js';
import { shade } from './light.js';
import { GABLE } from './marks.js';
import { inside, signedArea, wound } from './rings.js';
import { beamEnds, furnishRoof } from './roof-life.js';
import { TOWER_ROOFS, roofRise, slope, towerRoof } from './roof.js';
import { CHURCH, SURFACE } from './surfaces.js';
import { templeTower } from './temple.js';
import { walls, windows } from './walls.js';

/** What counts as a house that gets a sloped roof: not a tower block, not a shed. A larger one gets none where the look says it is modern. */
export const SLOPED = { maxHeight: 14, minArea: 30, large: 700, pitch: 38, maxCorners: 90 };
/** A house as wide as this is sloped only along its walls, so far in, with a flat deck in the middle; a low one is a hall and flat. */
const WIDE = { from: 22, minHeight: 7.5, rim: 6 };
/** A flat roof from this size on has something standing on it (roof-life.js). */
const FURNISHED_FROM_M2 = 90;
/** The hall of a church: how steep, and how much of its height at most is roof – of a part that stands on another nearly all. */
const NAVE = { pitch: 50, share: 0.55, shareAbove: 0.8 };
/**
 * The roof a house gets from a number of its own (a hash of its place): seven in ten are gabled.
 * tones: the roof colours to pick from. -> { kind, tone }
 */
export function roofChoice(pick, tones) {
    return { kind: pick % 100 < 70 ? 'gabled' : 'hipped', tone: tones[(pick >>> 8) % tones.length] };
}

/** A gable from this height on has such room; its painting is counted in metres from the middle and from the eaves. */
const GABLE_WINDOW_M = 3.1;

/** A flat piece of a roof. */
function flat(builder, [a, b, c], height, top) {
    const turn = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), light = shade(0, 0, 1), first = builder.count;
    if (Math.abs(turn) < 1e-6) return;
    builder.paint(SURFACE.lid);
    for (const p of turn > 0 ? [a, b, c] : [a, c, b]) builder.vertex(p[0], p[1], height + p[2], p[0], p[1], top[0] * light, top[1] * light, top[2] * light);
    builder.triangle(first, first + 1, first + 2);
}

/** The direction of the longest wall: what lies on a flat roof follows it. */
function longest(outline) {
    let best = [1, 0], most = 0;
    outline.forEach(([x, y], i) => {
        const [nx, ny] = outline[(i + 1) % outline.length], long = Math.hypot(nx - x, ny - y);
        if (long > most) { most = long; best = [(nx - x) / long, (ny - y) / long]; }
    });
    return best;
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

/**
 * Adds a house to a builder with colours.
 * ring: its outline [[x, y], …] in metres, closed or open, any winding. holes: courtyards, the same form (or none).
 * height: top of the walls, base: their foot (above 0 for a part that stands on another), both in metres.
 * look: { wall, roof, top, deck } as [r, g, b] 0–1; top is the flat lid and is the wall colour when left out, deck the flat middle
 * of a wide sloped roof; church: whether it has the windows of one; modern: whether it is flat when it is large; facade, trim, stones, shift: what its
 * walls are made of (facades.js); tiles: the surface of its roof; castle: the colour of its pointed roofs, if a flat one gets battlements and turrets (castle.js).
 * life: the number of the house, by which things stand on its flat roof; null: nothing does.
 * lean: the wall it leans on (leanto.js) if its kind is 'lean'; eaves: the roof of a church hall begins no lower than here.
 * kind: 'gabled', 'hipped' or 'flat' (see roofChoice), 'spire', 'dome' and 'temple' for a tower, 'nave' for the hall of a church or 'lean' for its aisle: the tip
 * is at the height, the walls end below it. Any other sloped roof stands on top of the walls and comes only where the rules of
 * SLOPED and WIDE hold and a sound roof can be worked out; every other house gets a flat lid.
 * -> the sloped roof on its walls, { triangles, lid: how high these are }, for what hangs over them (edging.js), or null
 */
export function addHouse(builder, ring, holes, height, base, { wall, roof, top = wall, deck = top, church = false, modern = false, facade = SURFACE.wall, trim = 0, stones = false, shift = 0, tiles = SURFACE.tiles, castle = null, life = null, lean = null, eaves = 0 }, kind = 'gabled') {
    const outline = wound(cleanRing(ring), true);
    const area = Math.abs(signedArea(outline));
    if (outline.length < 3 || area < 0.01) return null;
    const yards = [];
    for (const hole of holes ?? []) {
        const points = wound(cleanRing(hole), false);
        if (points.length >= 3) yards.push(points);
    }
    const tower = TOWER_ROOFS[kind], face = { wall, church, facade, trim, stones, shift };
    const leaning = kind === 'lean';
    const nave = leaning ? leanRoof(outline, lean, height - base) : kind === 'nave' && !yards.length ? roofMesh(outline, { kind: 'gabled', pitch: NAVE.pitch, maxRise: Math.min((height - base) * (base > 0 ? NAVE.shareAbove : NAVE.share), height - eaves) }) : null;
    const rise = tower ? roofRise(area, height - base, base > 0) : nave?.rise ?? 0;
    const lid = Math.max(height - rise, base);
    if (lid > base && kind !== 'temple') {
        const storeys = kind === 'nave' || leaning ? 1 : windows(lid - base, CHURCH.storey);
        for (const line of [outline, ...yards]) walls(builder, line, base, lid, face, storeys);
    }
    if (kind === 'temple') {
        templeTower(builder, outline, base, height, { ...face, roof, tiles });
        return null;
    }
    if (tower && rise > 0) {
        towerRoof(builder, outline, tower, lid, rise, roof, tiles);
        return null;
    }
    const sloped = kind !== 'flat' && base === 0 && height > 0 && height <= SLOPED.maxHeight && area >= SLOPED.minArea && !(modern && area > SLOPED.large);
    const made = nave ?? (sloped ? roofMesh(outline, { kind, pitch: SLOPED.pitch, maxRise: Math.min(6, Math.max(2.2, height * 0.6)), holes: yards, deckFrom: WIDE.from, rim: WIDE.rim, maxCorners: SLOPED.maxCorners }) : null);
    if (!made || (!nave && made.width >= WIDE.from && height < WIDE.minHeight)) {
        const light = shade(0, 0, 1), along = longest(outline);
        builder.paint(castle ? SURFACE.terrace : SURFACE.lid);
        fill(builder, [outline, ...yards], lid, top[0] * light, top[1] * light, top[2] * light, along);
        const busy = castle ? fortify(builder, [outline, ...yards], lid, { ...face, roof: castle }, along) : [];
        if (life !== null && area >= FURNISHED_FROM_M2) {
            if (!castle && !base) beamEnds(builder, outline, lid, life);
            furnishRoof(builder, [outline, ...yards], lid, along, life, { ...face, floor: { surface: castle ? SURFACE.terrace : SURFACE.lid, color: top }, hall: !castle && area > SLOPED.large, busy });
        }
        return null;
    }
    for (const triangle of made.triangles) {
        if (triangle.kind === 'gable') gable(builder, triangle.points, outline, lid, face);
        else if (triangle.kind === 'deck') flat(builder, triangle.points, lid, deck);
        else slope(builder, triangle.points, lid, roof, tiles, made.rise);
    }
    return { triangles: made.triangles, lid };
}

/** One house as a mesh of its own. See addHouse. */
export function houseMesh(ring, holes, height, base, colours, kind) {
    const builder = createBuilder({ colors: true });
    addHouse(builder, ring, holes, height, base, colours, kind);
    return builder.mesh();
}
