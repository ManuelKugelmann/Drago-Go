// Dragons only wait where a child may go: on ways, in woods, parks and open land – never in a garden, a yard or
// on a house. Pure. Map features come in the OpenMapTiles schema (layer + class), topmost first.

/** Land that belongs to somebody's house, firm or institution. */
const PRIVATE_LANDUSE = new Set(['residential', 'commercial', 'industrial', 'retail', 'garages', 'military', 'railway', 'quarry', 'school', 'kindergarten', 'college', 'university', 'hospital']);

/** Ways a child walks on; big roads and rails are left out. */
export const WALKABLE_WAYS = new Set(['path', 'track', 'minor', 'service']);

/** Whether a dragon standing on these features would stand on private ground. A way through it is public. */
export function isPrivateGround(features) {
    const pile = Array.isArray(features) ? features : [];
    if (pile.some((f) => f.layer === 'building')) return true;
    if (pile.some((f) => f.layer === 'transportation' && WALKABLE_WAYS.has(f.class))) return false;
    if (pile.some((f) => f.layer === 'park')) return false;
    return pile.some((f) => f.layer === 'landuse' && PRIVATE_LANDUSE.has(f.class));
}

const METERS_PER_DEGREE = 111_320;

/**
 * The nearest point on any of the ways, at most maxMeters from at. at: { lat, lon }; ways: lines as lists of
 * [lon, lat]. -> { lat, lon } or null when no way is that close. Flat-earth maths: the distances are tens of metres.
 */
export function nearestOnWays(at, ways, maxMeters) {
    const kx = METERS_PER_DEGREE * Math.cos((at.lat * Math.PI) / 180);
    const toXY = ([lon, lat]) => [(lon - at.lon) * kx, (lat - at.lat) * METERS_PER_DEGREE];
    let best = null;
    let bestDistance = maxMeters;
    for (const way of Array.isArray(ways) ? ways : []) {
        for (let i = 0; i + 1 < way.length; i++) {
            const [ax, ay] = toXY(way[i]);
            const [bx, by] = toXY(way[i + 1]);
            const dx = bx - ax;
            const dy = by - ay;
            const length2 = dx * dx + dy * dy;
            const t = length2 === 0 ? 0 : Math.max(0, Math.min(1, -(ax * dx + ay * dy) / length2));
            const x = ax + t * dx;
            const y = ay + t * dy;
            const distance = Math.hypot(x, y);
            if (distance <= bestDistance) {
                bestDistance = distance;
                best = { lat: at.lat + y / METERS_PER_DEGREE, lon: at.lon + x / kx };
            }
        }
    }
    return best;
}
