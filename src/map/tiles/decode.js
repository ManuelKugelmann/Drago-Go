// A downloaded piece of the map -> things with their shape in metres. Pure: bytes in, plain objects out.
// Layers and classes are those of the OpenMapTiles schema (water, landcover, transportation, building, poi …).
import { PbfReader } from 'pbf';
import { VectorTile, classifyRings } from '@mapbox/vector-tile';

const KINDS = { 1: 'point', 2: 'line', 3: 'area' };

/**
 * bytes: the tile (Uint8Array). tile: { x, y, z }. frame: createFrame(). wanted: { layer: [names of the properties to keep] }.
 * -> [{ layer, class, kind: 'area' | 'line' | 'point', parts, box: [x0, y0, x1, y1], props }], in the order they are
 * drawn from bottom to top. parts: areas = polygons as lists of rings (outer first, last point not repeated),
 * lines = lists of points, points = points; every point is [x, y] in metres of the frame.
 * A piece packs hundreds of houses, or all the paths of a class, into one feature. Every area and every line is a thing of its own
 * here, with its own box: whoever asks what is near one place would go through the whole town otherwise.
 */
export function decodeTile(bytes, tile, frame, wanted) {
    const { layers } = new VectorTile(new PbfReader(bytes));
    const { left, top, size } = frame.ofTile(tile.x, tile.y, tile.z);
    const things = [];
    for (const [layer, keep] of Object.entries(wanted)) {
        const source = layers[layer];
        if (!source) continue;
        const step = size / source.extent;
        for (let i = 0; i < source.length; i++) {
            const feature = source.feature(i);
            const kind = KINDS[feature.type];
            if (!kind) continue;
            const place = (p) => [left + p.x * step, top - p.y * step];
            const raw = feature.loadGeometry();
            const props = {};
            for (const name of keep) if (feature.properties[name] !== undefined) props[name] = feature.properties[name];
            const add = (parts, points) => things.push({ layer, class: feature.properties.class, kind, parts, box: boxOf(points), props });
            if (kind === 'area') for (const rings of classifyRings(raw)) { const part = rings.map((ring) => openRing(ring.map(place))); add([part], part.flat()); }
            else if (kind === 'line') for (const line of raw) { const part = line.map(place); add([part], part); }
            else { const points = raw.flat().map(place); add(points, points); }
        }
    }
    return things;
}

export function boxOf(points) {
    const box = [Infinity, Infinity, -Infinity, -Infinity];
    for (const [x, y] of points) {
        if (x < box[0]) box[0] = x;
        if (y < box[1]) box[1] = y;
        if (x > box[2]) box[2] = x;
        if (y > box[3]) box[3] = y;
    }
    return box;
}

/** A ring without its first point repeated at the end. */
function openRing(ring) {
    const first = ring[0], last = ring.at(-1);
    return ring.length > 1 && first[0] === last[0] && first[1] === last[1] ? ring.slice(0, -1) : ring;
}
