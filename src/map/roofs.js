// The garden plot around a house. Pure geometry. (Roof planes: see skeletonRoof.js.)

const METERS_PER_DEGREE_LAT = 111_320;
/** Taller than this (more than four levels) is no single house: no garden plot. */
export const FLAT_ABOVE_M = 14;
/** Sheds and kiosks smaller than this get no garden. */
const MIN_AREA_M2 = 30;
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
