// Where trees may stand. Pure: a jittered grid of candidate spots around a place, the same on
// every device. The map decides which spots really get a tree (only on wood and park).
import { distanceMeters } from './geo.js';
import { hash } from './spawn.js';

const METERS_PER_DEGREE_LAT = 111_320;

/**
 * Candidate spots within radius (metres) of center, about `spacing` metres apart.
 * -> [{ key, lat, lon, roll, kind }], roll 0..1 decides whether a tree grows, kind 0..3 its shape.
 */
export function treeSpots(center, radius, spacing) {
    const dLat = spacing / METERS_PER_DEGREE_LAT;
    // The column width uses the middle of the one-degree band, not the exact latitude: otherwise every
    // step north or south would shift all columns and the trees would jump.
    const bandLat = Math.floor(center.lat) + 0.5;
    const dLon = spacing / (METERS_PER_DEGREE_LAT * Math.cos((bandLat * Math.PI) / 180));
    const row0 = Math.floor((center.lat - radius / METERS_PER_DEGREE_LAT) / dLat);
    const row1 = Math.ceil((center.lat + radius / METERS_PER_DEGREE_LAT) / dLat);
    const spots = [];
    for (let row = row0; row <= row1; row++) {
        // Columns are counted on the row's own latitude band, so the grid stays the same when walking.
        const col0 = Math.floor((center.lon - (radius / METERS_PER_DEGREE_LAT) * (dLon / dLat)) / dLon);
        const col1 = Math.ceil((center.lon + (radius / METERS_PER_DEGREE_LAT) * (dLon / dLat)) / dLon);
        for (let col = col0; col <= col1; col++) {
            const h = hash(row, col, 77);
            const spot = {
                key: `${row}:${col}`,
                lat: (row + 0.15 + 0.7 * ((h & 0xff) / 255)) * dLat,
                lon: (col + 0.15 + 0.7 * (((h >>> 8) & 0xff) / 255)) * dLon,
                roll: ((h >>> 16) & 0xff) / 256,
                kind: (h >>> 24) & 3
            };
            if (distanceMeters(center, spot) <= radius) spots.push(spot);
        }
    }
    return spots;
}

/** Share of spots that carry a tree, by ground. */
export const TREE_DENSITY = { wood: 0.85, park: 0.3 };

/** Whether a spot on this ground ('wood' | 'park' | null) gets a tree. */
export function growsTree(spot, ground) {
    return ground != null && spot.roll < (TREE_DENSITY[ground] ?? 0);
}
