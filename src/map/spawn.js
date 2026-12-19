// Where and when dragons appear. Pure maths: same tile + same time => same dragons,
// on every device, without a server. No DOM, no Math.random, no Date.now.
import { distanceMeters, pointOfTile, tileAt } from './geo.js';

/** Zoom level of the spawn tiles: about 200 m edge length in Bavaria. */
export const ZOOM = 17;
/** How long a dragon stays at its place. */
export const DURATION_MS = 30 * 60 * 1000;
export const MAX_PER_TILE = 2;

function mix(h) {
    h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
    h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
    return (h ^ (h >>> 16)) >>> 0;
}

/** Hash (uint32) of integers. */
export function hash(...numbers) {
    let h = 0x9e3779b9;
    for (const n of numbers) h = mix((h ^ (n | 0)) + 0x7f4a7c15);
    return h;
}

function randomFrom(seed) {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

/** Each tile changes at a different minute, so not all dragons vanish at once. */
function shift(x, y, worldSeed) {
    return hash(x, y, worldSeed, 1) % DURATION_MS;
}

/** The dragons of one tile at time now (ms). */
export function spawnsInTile(x, y, now, worldSeed = 0) {
    const s = shift(x, y, worldSeed);
    const slot = Math.floor((now + s) / DURATION_MS);
    const rnd = randomFrom(hash(x, y, slot, worldSeed, 2));
    const r = rnd();
    const count = r < 0.35 ? 0 : r < 0.8 ? 1 : MAX_PER_TILE;
    const spawns = [];
    for (let i = 0; i < count; i++) {
        // Keep a margin so dragons do not sit exactly on the tile border.
        const point = pointOfTile(x + 0.05 + rnd() * 0.9, y + 0.05 + rnd() * 0.9, ZOOM);
        spawns.push({
            id: `${ZOOM}-${x}-${y}-${slot}-${i}`,
            lat: point.lat,
            lon: point.lon,
            seed: hash(x, y, slot, worldSeed, 3 + i),
            roll: rnd(),
            until: (slot + 1) * DURATION_MS - s
        });
    }
    return spawns;
}

/** All dragons within radius (metres) around place { lat, lon }, nearest first. */
export function spawnsAround(place, radius, now, worldSeed = 0) {
    const center = tileAt(place.lat, place.lon, ZOOM);
    // Tile width in metres at this latitude.
    const width = (40075016.686 * Math.cos((place.lat * Math.PI) / 180)) / 2 ** ZOOM;
    const reach = Math.ceil(radius / width);
    const x0 = Math.floor(center.x), y0 = Math.floor(center.y);
    const spawns = [];
    for (let dx = -reach; dx <= reach; dx++) {
        for (let dy = -reach; dy <= reach; dy++) {
            for (const s of spawnsInTile(x0 + dx, y0 + dy, now, worldSeed)) {
                const distance = distanceMeters(place, s);
                if (distance <= radius) spawns.push({ ...s, distance });
            }
        }
    }
    return spawns.sort((a, b) => a.distance - b.distance);
}
