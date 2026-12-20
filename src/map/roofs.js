// Roofs for the houses on the map. Pure geometry.
// Small houses get a gabled or a hipped roof; buildings with more than four levels stay flat.
// The map can only draw upright blocks, so a sloped roof is built from a few stacked blocks that
// get narrower towards the ridge.
import { hash } from './spawn.js';

const METERS_PER_DEGREE_LAT = 111_320;
/** Taller than this (more than four levels) means a flat roof. */
export const FLAT_ABOVE_M = 14;
/** Sheds and kiosks smaller than this stay flat. */
const MIN_AREA_M2 = 30;
/** The footprint must fill its bounding rectangle at least this much, or the roof would hang over. */
const MIN_FILL = 0.8;
/**
 * One roof belongs to one house. A footprint larger or longer than a single house is a terrace, a block
 * or several buildings the map data has joined: it keeps its flat top instead of one roof across all of them.
 */
const MAX_AREA_M2 = 420;
const MAX_ASPECT = 2.8;
const STEPS = 7;
const MAX_ROOF_M = 5.5;
/** The garden plot reaches this far beyond the house walls. */
const GARDEN_M = 7;

function ringArea(points) {
    let sum = 0;
    for (let i = 0; i < points.length; i++) {
        const [x1, y1] = points[i], [x2, y2] = points[(i + 1) % points.length];
        sum += x1 * y2 - x2 * y1;
    }
    return Math.abs(sum) / 2;
}

/** Smallest rectangle around the points, tried along every edge direction. */
function boundingRectangle(points) {
    let best = null;
    for (let i = 0; i < points.length; i++) {
        const [x1, y1] = points[i], [x2, y2] = points[(i + 1) % points.length];
        const length = Math.hypot(x2 - x1, y2 - y1);
        if (length < 0.5) continue;
        const ux = (x2 - x1) / length, uy = (y2 - y1) / length;
        let minU = Infinity, maxU = -Infinity, minV = Infinity, maxV = -Infinity;
        for (const [x, y] of points) {
            const u = x * ux + y * uy, v = -x * uy + y * ux;
            minU = Math.min(minU, u); maxU = Math.max(maxU, u);
            minV = Math.min(minV, v); maxV = Math.max(maxV, v);
        }
        const area = (maxU - minU) * (maxV - minV);
        if (!best || area < best.area) best = { area, ux, uy, minU, maxU, minV, maxV };
    }
    if (!best) return null;
    const { ux, uy, minU, maxU, minV, maxV } = best;
    const cu = (minU + maxU) / 2, cv = (minV + maxV) / 2;
    const center = [cu * ux - cv * uy, cu * uy + cv * ux];
    let long = [ux, uy], short = [-uy, ux], halfLong = (maxU - minU) / 2, halfShort = (maxV - minV) / 2;
    if (halfShort > halfLong) [long, short, halfLong, halfShort] = [short, long, halfShort, halfLong];
    return { area: best.area, center, long, short, halfLong, halfShort };
}

/**
 * ring: outer ring of a building footprint [[lon, lat], …]. height: wall height in metres.
 * -> { kind: 'flat' | 'gabled' | 'hipped', parts: [{ ring, base, top, side }] } – parts are the roof blocks
 * (empty for a flat roof), heights in metres above ground. Every step comes as two halves, one per roof
 * slope (side -1 and 1), so the two slopes can be lit differently and the ridge shows.
 */
export function roofFor(ring, height) {
    const flat = { kind: 'flat', parts: [] };
    if (!ring || ring.length < 4 || !(height > 0) || height > FLAT_ABOVE_M) return flat;
    const [lon0, lat0] = ring[0];
    const mPerLon = METERS_PER_DEGREE_LAT * Math.cos((lat0 * Math.PI) / 180);
    const points = ring.slice(0, -1).map(([lon, lat]) => [(lon - lon0) * mPerLon, (lat - lat0) * METERS_PER_DEGREE_LAT]);
    const area = ringArea(points);
    const box = boundingRectangle(points);
    if (!box || area < MIN_AREA_M2 || area > MAX_AREA_M2 || area / box.area < MIN_FILL) return flat;
    if (box.halfLong / box.halfShort > MAX_ASPECT) return flat;

    const pick = hash(Math.round(lon0 * 1e5), Math.round(lat0 * 1e5), 31) % 100;
    const kind = pick < 65 ? 'gabled' : 'hipped';
    const rise = Math.min(MAX_ROOF_M, box.halfShort);
    const parts = [];
    for (let i = 0; i < STEPS; i++) {
        const halfShort = box.halfShort * (1 - i / STEPS);
        const halfLong = kind === 'hipped' ? Math.max(box.halfLong - box.halfShort * (i / STEPS), box.halfLong * 0.15) : box.halfLong;
        const corner = (a, b) => {
            const x = box.center[0] + box.long[0] * halfLong * a + box.short[0] * halfShort * b;
            const y = box.center[1] + box.long[1] * halfLong * a + box.short[1] * halfShort * b;
            return [lon0 + x / mPerLon, lat0 + y / METERS_PER_DEGREE_LAT];
        };
        for (const side of [-1, 1]) {
            const first = corner(-1, 0);
            parts.push({
                ring: [first, corner(1, 0), corner(1, side), corner(-1, side), first],
                base: height + (rise * i) / STEPS,
                top: height + (rise * (i + 1)) / STEPS,
                side
            });
        }
    }
    return { kind, parts };
}

/**
 * The garden plot around a house: its bounding rectangle, widened on every side.
 * -> ring [[lon, lat], …] or null for footprints too small or too odd to be a house with a garden.
 */
export function gardenFor(ring, height) {
    if (!ring || ring.length < 4 || height > FLAT_ABOVE_M) return null;
    const [lon0, lat0] = ring[0];
    const mPerLon = METERS_PER_DEGREE_LAT * Math.cos((lat0 * Math.PI) / 180);
    const points = ring.slice(0, -1).map(([lon, lat]) => [(lon - lon0) * mPerLon, (lat - lat0) * METERS_PER_DEGREE_LAT]);
    const box = boundingRectangle(points);
    if (!box || ringArea(points) < MIN_AREA_M2) return null;
    const corner = (a, b) => {
        const x = box.center[0] + box.long[0] * (box.halfLong + GARDEN_M) * a + box.short[0] * (box.halfShort + GARDEN_M) * b;
        const y = box.center[1] + box.long[1] * (box.halfLong + GARDEN_M) * a + box.short[1] * (box.halfShort + GARDEN_M) * b;
        return [lon0 + x / mPerLon, lat0 + y / METERS_PER_DEGREE_LAT];
    };
    const first = corner(-1, -1);
    return [first, corner(1, -1), corner(1, 1), corner(-1, 1), first];
}
