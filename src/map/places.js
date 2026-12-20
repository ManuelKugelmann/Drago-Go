// Places of the real map that matter in the game. Pure.
// - Meeting points (bus stops, stations, playgrounds) attract extra dragons.
// - Other points of interest are berry bushes: the child picks up food for the dragons there.
import { distanceMeters, offset } from './geo.js';
import { DURATION_MS, hash } from './spawn.js';

const LURE_CLASSES = new Set(['bus', 'railway', 'playground']);
const LURE_SUBCLASSES = new Set(['bus_stop', 'bus_station', 'tram_stop', 'station', 'halt', 'subway', 'playground']);

/** Places of one kind closer together than this are merged into one, so the map does not fill up. */
export const PLACE_GRID_M = { bush: 160, lure: 90 };
/** A berry bush can be picked again after this long. */
export const BUSH_REST_MS = 5 * 60 * 1000;

/** 'lure' for a meeting point, 'bush' for any other point of interest. */
export function placeKind(poi) {
    return LURE_CLASSES.has(poi.class) || LURE_SUBCLASSES.has(poi.subclass) ? 'lure' : 'bush';
}

const quant = (degrees) => Math.round(degrees * 1e5);

/**
 * pois: [{ lat, lon, class, subclass, rank }] from the map (duplicates allowed).
 * -> [{ key, kind, lat, lon, distance }] within radius of center, at most one of each kind per grid cell
 * (the most important one), nearest first.
 */
export function placesAround(pois, center, radius) {
    const shrink = Math.cos(((Math.floor(center.lat) + 0.5) * Math.PI) / 180);
    const best = new Map();
    for (const poi of pois) {
        const distance = distanceMeters(center, poi);
        if (!(distance <= radius)) continue;
        const kind = placeKind(poi);
        const cellLat = PLACE_GRID_M[kind] / 111_320;
        const cell = `${kind}:${Math.floor(poi.lat / cellLat)}:${Math.floor(poi.lon / (cellLat / shrink))}`;
        const key = `${kind}:${quant(poi.lat)}:${quant(poi.lon)}`;
        const rank = poi.rank ?? 99;
        const old = best.get(cell);
        if (!old || rank < old.rank || (rank === old.rank && key < old.key)) best.set(cell, { key, kind, lat: poi.lat, lon: poi.lon, distance, rank });
    }
    return [...best.values()].map(({ rank, ...place }) => place).sort((a, b) => a.distance - b.distance);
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

/**
 * The extra dragons a meeting point attracts at time now (ms): 0 to 2, a few steps away from it.
 * Same shape as the spawns of spawn.js; deterministic for place and time slot.
 */
export function spawnsAtLure(lure, now, worldSeed = 0) {
    const a = quant(lure.lat), b = quant(lure.lon);
    const shift = hash(a, b, worldSeed, 11) % DURATION_MS;
    const slot = Math.floor((now + shift) / DURATION_MS);
    const rnd = randomFrom(hash(a, b, slot, worldSeed, 12));
    const r = rnd();
    const count = r < 0.4 ? 0 : r < 0.88 ? 1 : 2;
    const spawns = [];
    for (let i = 0; i < count; i++) {
        const point = offset(lure, 12 + rnd() * 33, rnd() * 360);
        spawns.push({
            id: `L-${a}-${b}-${slot}-${i}`,
            lat: point.lat,
            lon: point.lon,
            seed: hash(a, b, slot, worldSeed, 13 + i),
            roll: rnd(),
            until: (slot + 1) * DURATION_MS - shift
        });
    }
    return spawns;
}

/** How many berries a bush gives when picked at time now: 1 to 3, fixed per bush and rest period. */
export function berriesAt(bush, now) {
    const [, a, b] = bush.key.split(':');
    return 1 + (hash(Number(a), Number(b), Math.floor(now / BUSH_REST_MS), 21) % 3);
}

/** Bushes and signposts this close to a camp object would sit under its picture. */
export const CAMP_CLEAR_M = 50;

/**
 * Pure: does a place step aside for the camp? Only places out of reach do: whatever the child can
 * use right now always stays visible, even if it overlaps a camp object a little.
 */
export function hiddenByCamp(place, me, campSpots, reach) {
    if (distanceMeters(me, place) <= reach) return false;
    return campSpots.some((spot) => distanceMeters(spot, place) < CAMP_CLEAR_M);
}
