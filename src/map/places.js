// Places of the real map that matter in the game. Pure.
// - Meeting points (bus stops, stations, playgrounds) attract extra dragons.
// - Towers attract dragons of the sky.
// - Other points of interest are berry bushes: the child picks up food for the dragons there.
// - At some a portal floats, behind which a game waits (doors.js); in the hollow world stone, crystal, wood and grass are found at others (finds.js).
import { TOWERS } from '../data/skyDragons.js';
import { FIND_CLASS } from './finds.js';
import { distanceMeters, offset } from './geo.js';
import { DURATION_MS, hash } from './spawn.js';

const LURE_CLASSES = new Set(['bus', 'railway', 'playground']);
const LURE_SUBCLASSES = new Set(['bus_stop', 'bus_station', 'tram_stop', 'station', 'halt', 'subway', 'playground']);

/** Places of one kind closer together than this are merged into one, so the map does not fill up. */
export const PLACE_GRID_M = { bush: 160, lure: 90, tower: 200, door: 420, find: 90 };
/** On either side of the line between two fields of that grid there may be one: only the more important one stays if they are closer than this share of a field. */
const APART = 0.25;
/** A berry bush can be picked again after this long. */
export const BUSH_REST_MS = 5 * 60 * 1000;

/** 'lure' for a meeting point, 'bush' for any other point of interest where nothing else is found. */
export function placeKind(poi) {
    if (poi.class === FIND_CLASS) return null;
    return LURE_CLASSES.has(poi.class) || LURE_SUBCLASSES.has(poi.subclass) ? 'lure' : 'bush';
}

/** 'tower' for a church, a castle or a viewpoint, null for the rest. A church is a bush as well. */
export const towerKind = (poi) => (TOWERS.includes(poi.class) || TOWERS.includes(poi.subclass) ? 'tower' : null);

const quant = (degrees) => Math.round(degrees * 1e5);

/**
 * pois: [{ lat, lon, class, subclass, rank }] from the map (duplicates allowed).
 * -> [{ key, kind, lat, lon, class, subclass, distance }] within radius of center, at most one of each kind per grid cell
 * (the most important one) and none beside another, nearest first. kindOf: placeKind, towerKind, doorKind or findKind.
 */
export function placesAround(pois, center, radius, kindOf = placeKind) {
    const shrink = Math.cos(((Math.floor(center.lat) + 0.5) * Math.PI) / 180);
    const best = new Map();
    for (const poi of pois) {
        const distance = distanceMeters(center, poi);
        if (!(distance <= radius)) continue;
        const kind = kindOf(poi);
        if (!kind) continue;
        const cellLat = PLACE_GRID_M[kind] / 111_320;
        const cell = `${kind}:${Math.floor(poi.lat / cellLat)}:${Math.floor(poi.lon / (cellLat / shrink))}`;
        const key = `${kind}:${quant(poi.lat)}:${quant(poi.lon)}`;
        const rank = poi.rank ?? 99;
        const old = best.get(cell);
        if (!old || rank < old.rank || (rank === old.rank && key < old.key)) best.set(cell, { key, kind, lat: poi.lat, lon: poi.lon, class: poi.class, subclass: poi.subclass, distance, rank });
    }
    const kept = [];
    for (const place of [...best.values()].sort((a, b) => a.rank - b.rank || (a.key < b.key ? -1 : 1))) {
        if (kept.every((other) => other.kind !== place.kind || distanceMeters(other, place) >= PLACE_GRID_M[place.kind] * APART)) kept.push(place);
    }
    return kept.map(({ rank, ...place }) => place).sort((a, b) => a.distance - b.distance);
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
 * The extra dragons a meeting point attracts at time now (ms): 0 to 2, a few steps away from it; a tower one at most.
 * Same shape as the spawns of spawn.js; deterministic for place and time slot.
 */
export function spawnsAtLure(lure, now, worldSeed = 0) {
    const a = quant(lure.lat), b = quant(lure.lon);
    const shift = hash(a, b, worldSeed, 11) % DURATION_MS;
    const slot = Math.floor((now + shift) / DURATION_MS);
    const rnd = randomFrom(hash(a, b, slot, worldSeed, 12));
    const r = rnd();
    const tower = lure.kind === 'tower', count = r < 0.4 ? 0 : r < 0.88 || tower ? 1 : 2;
    const spawns = [];
    for (let i = 0; i < count; i++) {
        const point = offset(lure, 12 + rnd() * 33, rnd() * 360);
        spawns.push({
            id: `${tower ? 'T' : 'L'}-${a}-${b}-${slot}-${i}`,
            ...(tower && { tower }),
            lat: point.lat,
            lon: point.lon,
            seed: hash(a, b, slot, worldSeed, 13 + i),
            roll: rnd(),
            until: (slot + 1) * DURATION_MS - shift
        });
    }
    return spawns;
}

/** How many berries a bush has at time now, one for every task: 3 to 5, fixed per bush and rest period. */
export function berriesAt(bush, now) {
    const [, a, b] = bush.key.split(':');
    return 3 + (hash(Number(a), Number(b), Math.floor(now / BUSH_REST_MS), 21) % 3);
}
