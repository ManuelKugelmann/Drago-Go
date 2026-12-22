// A house as one mesh: walls, and a sloped roof where the map's rules give one, else a flat lid.
// The light is baked into the vertex colours (light.js), so the house needs no lit material. Pure.
import { cleanRing, roofMesh } from '../skeletonRoof.js';
import { fill } from './area.js';
import { createBuilder } from './builder.js';
import { shade, shadeOf } from './light.js';
import { inside, signedArea, wound } from './rings.js';

/** What counts as a house that gets a sloped roof: not taller than four levels, not a shed, not a hall. */
export const SLOPED = { maxHeight: 14, minArea: 30, maxArea: 700, pitch: 38 };
/** A wall is this much darker where it meets the ground. */
const FOOT = 0.8;

/**
 * The roof a house gets from a number of its own (a hash of its place): seven in ten are gabled.
 * tones: the roof colours to pick from. -> { kind, tone }
 */
export function roofChoice(pick, tones) {
    return { kind: pick % 100 < 70 ? 'gabled' : 'hipped', tone: tones[(pick >>> 8) % tones.length] };
}

/** Upright walls along an outline; the outside is on the right of the way round. u = metres along, v = height. */
function walls(builder, points, base, top, wall) {
    const foot = base === 0 ? FOOT : 1;
    let run = 0;
    for (let i = 0; i < points.length; i++) {
        const a = points[i], b = points[(i + 1) % points.length];
        const dx = b[0] - a[0], dy = b[1] - a[1], length = Math.hypot(dx, dy);
        if (!(length > 0)) continue;
        const light = shade(dy / length, -dx / length, 0);
        const red = wall[0] * light, green = wall[1] * light, blue = wall[2] * light;
        const low = builder.vertex(a[0], a[1], base, run, base, red * foot, green * foot, blue * foot);
        builder.vertex(b[0], b[1], base, run + length, base, red * foot, green * foot, blue * foot);
        builder.vertex(b[0], b[1], top, run + length, top, red, green, blue);
        builder.vertex(a[0], a[1], top, run, top, red, green, blue);
        builder.triangle(low, low + 1, low + 2);
        builder.triangle(low, low + 2, low + 3);
        run += length;
    }
}

/** A roof slope: faces up, lit by its tilt. uv = its place seen from above. */
function slope(builder, [a, b, c], height, roof) {
    const turn = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (turn === 0) return;
    const light = shadeOf([a, b, c]);
    const first = builder.count;
    for (const p of turn > 0 ? [a, b, c] : [a, c, b]) builder.vertex(p[0], p[1], height + p[2], p[0], p[1], roof[0] * light, roof[1] * light, roof[2] * light);
    builder.triangle(first, first + 1, first + 2);
}

/** An upright gable: part of the wall, facing out of the house. u = metres along it, v = height. */
function gable(builder, [a, b, c], outline, height, wall) {
    let nx = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]);
    let ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
    const length = Math.hypot(nx, ny);
    if (!(length > 1e-9)) return;
    nx /= length;
    ny /= length;
    // a step out of the gable along its front must leave the house, else the front is the other side
    const inward = inside((a[0] + b[0] + c[0]) / 3 + nx * 0.05, (a[1] + b[1] + c[1]) / 3 + ny * 0.05, outline);
    const light = inward ? shade(-nx, -ny, 0) : shade(nx, ny, 0);
    const first = builder.count;
    for (const p of inward ? [a, c, b] : [a, b, c]) {
        builder.vertex(p[0], p[1], height + p[2], Math.hypot(p[0] - a[0], p[1] - a[1]), height + p[2], wall[0] * light, wall[1] * light, wall[2] * light);
    }
    builder.triangle(first, first + 1, first + 2);
}

/**
 * Adds a house to a builder with colours.
 * ring: its outline [[x, y], …] in metres, closed or open, any winding. holes: courtyards, the same form (or none).
 * height: top of the walls, base: their foot (above 0 for a part that stands on another), both in metres.
 * colours: { wall, roof, top } as [r, g, b] 0–1; top is the flat lid and is the wall colour when left out.
 * kind: 'gabled', 'hipped' or 'flat' (see roofChoice). A sloped roof stands on top of the walls and comes only
 * where the rules of SLOPED hold and a sound roof can be worked out; every other house gets a flat lid.
 */
export function addHouse(builder, ring, holes, height, base, { wall, roof, top = wall }, kind = 'gabled') {
    const outline = wound(cleanRing(ring), true);
    const area = Math.abs(signedArea(outline));
    if (outline.length < 3 || area < 0.01) return;
    const yards = [];
    for (const hole of holes ?? []) {
        const points = wound(cleanRing(hole), false);
        if (points.length >= 3) yards.push(points);
    }
    const lid = Math.max(height, base);
    if (lid > base) {
        walls(builder, outline, base, lid, wall);
        for (const yard of yards) walls(builder, yard, base, lid, wall);
    }
    const sloped = kind !== 'flat' && base === 0 && !yards.length && height > 0 && height <= SLOPED.maxHeight
        && area >= SLOPED.minArea && area <= SLOPED.maxArea;
    const made = sloped ? roofMesh(outline, { kind, pitch: SLOPED.pitch, maxRise: Math.min(6, Math.max(2.2, height * 0.6)) }) : null;
    if (!made) {
        const light = shade(0, 0, 1);
        fill(builder, [outline, ...yards], lid, top[0] * light, top[1] * light, top[2] * light);
        return;
    }
    for (const triangle of made.triangles) {
        if (triangle.kind === 'gable') gable(builder, triangle.points, outline, height, wall);
        else slope(builder, triangle.points, height, roof);
    }
}

/** One house as a mesh of its own. See addHouse. */
export function houseMesh(ring, holes, height, base, colours, kind) {
    const builder = createBuilder({ colors: true });
    addHouse(builder, ring, holes, height, base, colours, kind);
    return builder.mesh();
}
