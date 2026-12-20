// Is a point in Bavaria? The land survey's open data (single trees, property lines) only exists there, so
// elsewhere the map neither asks for it nor credits it. Pure.

/**
 * A rough outline of Bavaria as [lon, lat], drawn a few kilometres too wide on purpose: a child near the
 * border keeps the trees, at the price of a credit line that is not needed a little beyond it.
 */
const OUTLINE = [
    [8.85, 50.15], [9.9, 50.65], [10.8, 50.5], [11.3, 50.6], [11.95, 50.5], [12.4, 50.35], [12.6, 49.9],
    [12.9, 49.4], [13.35, 49.15], [13.95, 48.75], [13.9, 48.45], [13.1, 48.2], [12.95, 48.05], [13.1, 47.6],
    [13.15, 47.4], [12.7, 47.55], [12.2, 47.55], [11.6, 47.45], [11.0, 47.3], [10.4, 47.25], [10.25, 47.2],
    [9.9, 47.45], [9.5, 47.5], [9.9, 47.9], [9.9, 48.4], [10.2, 48.8], [10.3, 49.1], [9.9, 49.5], [9.2, 49.5],
    [8.9, 49.7]
];

/** True when the point lies inside the outline (ray casting). */
export function inBavaria(lat, lon) {
    let inside = false;
    for (let i = 0, j = OUTLINE.length - 1; i < OUTLINE.length; j = i++) {
        const [xi, yi] = OUTLINE[i], [xj, yj] = OUTLINE[j];
        if ((yi > lat) !== (yj > lat) && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
}
