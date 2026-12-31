// Pure geo maths (no DOM): distance, map tiles, circle as polygon.
const EARTH_RADIUS_M = 6371008.8;
const ASIDE = 40; // degrees round a place from the straight way to it
const rad = (deg) => (deg * Math.PI) / 180;
const deg = (r) => (r * 180) / Math.PI;

/** Distance in metres between two points { lat, lon }. */
export function distanceMeters(a, b) {
    const dLat = rad(b.lat - a.lat);
    const dLon = rad(b.lon - a.lon);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
    return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Fractional tile coordinates of a point at zoom z (Web Mercator). */
export function tileAt(lat, lon, z) {
    const n = 2 ** z;
    const s = Math.sin(rad(Math.max(-85.0511, Math.min(85.0511, lat))));
    return { x: ((lon + 180) / 360) * n, y: (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n };
}

/** Point { lat, lon } for fractional tile coordinates (fraction = place inside the tile). */
export function pointOfTile(x, y, z) {
    const n = 2 ** z;
    return { lat: deg(Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / n)))), lon: (x / n) * 360 - 180 };
}

/** Point on the way from one place to another, gap metres before the other; the start itself when it is nearer than that. */
export function towards(from, to, gap) {
    const way = distanceMeters(from, to);
    const share = way > gap ? 1 - gap / way : 0;
    return { lat: from.lat + (to.lat - from.lat) * share, lon: from.lon + (to.lon - from.lon) * share };
}

/** Where somebody stops who walks up to a place: gap metres from it and a little to its left, so that it is seen beside them and not behind them; the start itself when it is nearer than that. */
export function besides(from, to, gap) {
    if (distanceMeters(from, to) <= gap) return { lat: from.lat, lon: from.lon };
    const across = Math.cos(rad(to.lat)), back = Math.atan2((from.lon - to.lon) * across, from.lat - to.lat);
    return offset(to, gap, deg(back) + ASIDE);
}

/** Point at distance meters and bearing (degrees, 0 = north) from start. */
export function offset(start, meters, bearing) {
    const d = meters / EARTH_RADIUS_M;
    const lat1 = rad(start.lat);
    const lat2 = Math.asin(Math.sin(lat1) * Math.cos(d) + Math.cos(lat1) * Math.sin(d) * Math.cos(rad(bearing)));
    const lon2 = rad(start.lon) + Math.atan2(Math.sin(rad(bearing)) * Math.sin(d) * Math.cos(lat1), Math.cos(d) - Math.sin(lat1) * Math.sin(lat2));
    return { lat: deg(lat2), lon: deg(lon2) };
}
