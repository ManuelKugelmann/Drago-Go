// Pure geo maths (no DOM): distance, map tiles, circle as polygon.
const EARTH_RADIUS_M = 6371008.8;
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

/** Point at distance meters and bearing (degrees, 0 = north) from start. */
export function offset(start, meters, bearing) {
    const d = meters / EARTH_RADIUS_M;
    const lat1 = rad(start.lat);
    const lat2 = Math.asin(Math.sin(lat1) * Math.cos(d) + Math.cos(lat1) * Math.sin(d) * Math.cos(rad(bearing)));
    const lon2 = rad(start.lon) + Math.atan2(Math.sin(rad(bearing)) * Math.sin(d) * Math.cos(lat1), Math.cos(d) - Math.sin(lat1) * Math.sin(lat2));
    return { lat: deg(lat2), lon: deg(lon2) };
}

/** GeoJSON polygon: circle of radius metres around center. */
export function circlePolygon(center, radius, corners = 48) {
    const ring = [];
    for (let i = 0; i <= corners; i++) {
        const p = offset(center, radius, (i % corners) * (360 / corners));
        ring.push([p.lon, p.lat]);
    }
    return { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [ring] } };
}
