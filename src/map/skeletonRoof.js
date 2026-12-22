// Real roof planes for a house footprint of any shape (L, T, U …). Pure geometry.
// A hipped roof is the straight skeleton of the footprint: every wall gets one roof face, and a point
// of the face is as high as it is far from that wall. A gabled roof is made from it by pushing the
// apex of every small end triangle out to its wall, which turns the triangle into an upright gable.
// (The method the open-source 3D map renderers use; see devlog/research/roofs-ar-bavaria.md.)
import skeleton from 'straight-skeleton';

const { SkeletonBuilder } = skeleton;

const EPSILON = 0.05; // metres: points closer than this count as one

function cross(o, a, b) {
    return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
}

/** The area of an outline on the ground. */
const areaOf = (points) => Math.abs(points.reduce((sum, p, i) => sum + p[0] * points[(i + 1) % points.length][1] - points[(i + 1) % points.length][0] * p[1], 0)) / 2;

/** Drops repeated points and points on a straight wall, so every wall is one edge. */
export function cleanRing(ring) {
    let points = ring.slice();
    if (points.length > 1 && Math.hypot(points[0][0] - points.at(-1)[0], points[0][1] - points.at(-1)[1]) < EPSILON) points.pop();
    points = points.filter((p, i) => {
        const q = points[(i + 1) % points.length];
        return Math.hypot(p[0] - q[0], p[1] - q[1]) >= EPSILON;
    });
    let changed = true;
    while (changed && points.length > 3) {
        changed = false;
        for (let i = 0; i < points.length; i++) {
            const a = points[(i + points.length - 1) % points.length], b = points[i], c = points[(i + 1) % points.length];
            const span = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1;
            if (Math.abs(cross(a, b, c)) / span < EPSILON) {
                points.splice(i, 1);
                changed = true;
                break;
            }
        }
    }
    return points;
}

/** Cuts a flat polygon (no holes) into triangles by clipping ears. -> [[i, j, k], …] */
function triangulate(points) {
    const index = points.map((_, i) => i);
    let area = 0;
    for (let i = 0; i < points.length; i++) {
        const p = points[i], q = points[(i + 1) % points.length];
        area += p[0] * q[1] - q[0] * p[1];
    }
    const sign = area >= 0 ? 1 : -1;
    const triangles = [];
    let guard = points.length * points.length;
    while (index.length > 3 && guard-- > 0) {
        let clipped = false;
        for (let i = 0; i < index.length; i++) {
            const ia = index[(i + index.length - 1) % index.length], ib = index[i], ic = index[(i + 1) % index.length];
            const a = points[ia], b = points[ib], c = points[ic];
            if (cross(a, b, c) * sign <= 1e-9) continue; // reflex or flat corner
            let inside = false;
            for (const other of index) {
                if (other === ia || other === ib || other === ic) continue;
                const p = points[other];
                if (cross(a, b, p) * sign >= 0 && cross(b, c, p) * sign >= 0 && cross(c, a, p) * sign >= 0) {
                    inside = true;
                    break;
                }
            }
            if (inside) continue;
            triangles.push([ia, ib, ic]);
            index.splice(i, 1);
            clipped = true;
            break;
        }
        if (!clipped) break;
    }
    if (index.length === 3) triangles.push([index[0], index[1], index[2]]);
    return triangles;
}

const key = (p) => `${Math.round(p[0] * 100)}:${Math.round(p[1] * 100)}`;

/** Cuts a triangle of points [x, y, h] at h = level. -> { below, above }: triangles */
function cut(triangle, level) {
    const sides = { below: [], above: [] };
    triangle.forEach((p, i) => {
        const q = triangle[(i + 1) % 3];
        if (p[2] <= level) sides.below.push(p);
        if (p[2] >= level) sides.above.push(p);
        if ((p[2] - level) * (q[2] - level) < 0) {
            const t = (level - p[2]) / (q[2] - p[2]), at = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, level];
            sides.below.push(at);
            sides.above.push(at);
        }
    });
    const fan = (points) => points.slice(2).map((p, i) => [points[0], points[i + 1], p]);
    return { below: fan(sides.below), above: fan(sides.above) };
}

/**
 * ring: house footprint in metres [[x, y], …] (closed or open, any winding).
 * options: kind 'gabled' | 'hipped', pitch in degrees, maxRise in metres, holes: courtyards, the same form as ring;
 * deckFrom, rim: a house this wide is sloped only so far in from its walls, the rest is a flat deck.
 * -> { rise, width: twice the way from the walls to the innermost point, triangles: [{ kind: 'slope' | 'gable' | 'deck', points: [[x, y, z] × 3] }] } with z above the wall top,
 *    or null when no sound roof comes out (the caller then leaves the house flat).
 */
export function roofMesh(ring, { holes = [], maxCorners = 40, ...options } = {}) {
    if (!ring.length) return null;
    // The skeleton loses its way with large numbers: a house far from the anchor of the map had holes in its roof. So it is worked out around the house itself.
    const [x0, y0] = ring[0], here = (points) => points.map(([x, y]) => [x - x0, y - y0]);
    const rings = [ring, ...holes].map((points) => cleanRing(here(points))).filter((points, i) => !i || points.length >= 3);
    const corners = rings.reduce((sum, points) => sum + points.length, 0);
    if (rings[0].length < 3 || corners > maxCorners) return null;
    for (const [by, turn] of NUDGES) {
        const roof = roofOver(by ? rings.map((points) => nudged(points, by, turn)) : rings, corners, options);
        if (!roof) continue;
        for (const triangle of roof.triangles) triangle.points = triangle.points.map(([x, y, z]) => [x + x0, y + y0, z]);
        return roof;
    }
    return null;
}

/** Where several edges meet in the same moment the skeleton often fails. Corners moved by so many metres, too little to be seen, help. */
const NUDGES = [[0, 0], [0.03, 1], [0.03, 2], [0.08, 1], [0.08, 2], [0.15, 1], [0.15, 2]];
const nudged = (points, by, turn) => points.map(([x, y], i) => [x + by * Math.sin(i * 12.9898 + turn), y + by * Math.sin(i * 78.233 + turn * 2)]);

function roofOver([points, ...yards], corners, { kind = 'gabled', pitch = 40, maxRise = 6, deckFrom = Infinity, rim = Infinity }) {
    let faces;
    try {
        const result = SkeletonBuilder.BuildFromGeoJSON([[points, ...yards]]);
        faces = [...(result.Edges.array ?? result.Edges)].map((face) => ({
            a: [face.Edge.Begin.X, face.Edge.Begin.Y],
            b: [face.Edge.End.X, face.Edge.End.Y],
            points: [...(face.Polygon.array ?? face.Polygon)].map((p) => [p.X, p.Y])
        }));
    } catch {
        return null;
    }
    if (faces.length !== corners) return null;

    // Height of a point = its distance from the wall of its own face.
    let top = 0;
    for (const face of faces) {
        const length = Math.hypot(face.b[0] - face.a[0], face.b[1] - face.a[1]);
        if (!(length > 0) || face.points.length < 3) return null;
        face.heights = face.points.map((p) => Math.abs(cross(face.a, face.b, p)) / length);
        for (const h of face.heights) {
            if (!Number.isFinite(h)) return null;
            top = Math.max(top, h);
        }
    }
    if (!(top > 0.3)) return null;
    const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
    const box = [Math.min(...xs) - 0.5, Math.min(...ys) - 0.5, Math.max(...xs) + 0.5, Math.max(...ys) + 0.5];
    for (const face of faces) {
        for (const p of face.points) if (p[0] < box[0] || p[1] < box[1] || p[0] > box[2] || p[1] > box[3]) return null;
    }
    // The ridge cannot be higher than half the house is wide.
    if (top > Math.min(box[2] - box[0], box[3] - box[1]) / 2 + 0.5) return null;

    // a deck has slopes all around it: a gable would stand up above it
    const level = top * 2 >= deckFrom ? Math.min(rim, top) : top;
    if (kind === 'gabled' && level === top) {
        // An end triangle between two four-cornered faces becomes a gable: its apex moves out over its wall.
        const moved = new Map();
        for (const face of faces) {
            if (face.points.length !== 3) continue;
            const apexAt = face.heights.indexOf(Math.max(...face.heights));
            const apex = face.points[apexAt];
            const neighbours = faces.filter((other) => other !== face && other.points.some((p) => key(p) === key(apex)));
            if (neighbours.length !== 2 || neighbours.some((other) => other.points.length !== 4)) continue;
            moved.set(key(apex), [(face.a[0] + face.b[0]) / 2, (face.a[1] + face.b[1]) / 2]);
            face.gable = true;
        }
        for (const face of faces) face.points = face.points.map((p) => moved.get(key(p)) ?? p);
    }

    const slope = Math.tan((pitch * Math.PI) / 180);
    const scale = Math.min(slope, maxRise / level);
    const triangles = [];
    for (const face of faces) {
        const lifted = face.points.map((p, i) => [p[0], p[1], face.heights[i] * scale]);
        if (face.gable) {
            triangles.push({ kind: 'gable', points: lifted });
            continue;
        }
        for (const three of triangulate(face.points)) {
            if (level === top) {
                triangles.push({ kind: 'slope', points: three.map((i) => lifted[i]) });
                continue;
            }
            const { below, above } = cut(three.map((i) => [...face.points[i], face.heights[i]]), level);
            for (const part of below) triangles.push({ kind: 'slope', points: part.map(([x, y, h]) => [x, y, h * scale]) });
            for (const part of above) triangles.push({ kind: 'deck', points: part.map(([x, y]) => [x, y, level * scale]) });
        }
    }
    // seen from above a sound roof covers the whole house
    const seen = triangles.reduce((sum, one) => sum + (one.kind === 'gable' ? 0 : areaOf(one.points)), 0), whole = areaOf(points) - yards.reduce((sum, yard) => sum + areaOf(yard), 0);
    if (!(Math.abs(seen - whole) <= whole * 0.01)) return null;
    return { rise: level * scale, width: top * 2, triangles };
}
