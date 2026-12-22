// A shape as a GeoPackage stores it (a short start, then well-known binary) -> its points. Pure.
// Only what a land survey's flat shapes need: points, lines and areas and their collections, with or without a
// height or a measure at each point (those are left out). Anything else is an error, never a silent gap.

const AREA = 'area', LINE = 'line', POINT = 'point';
const ENVELOPE_BYTES = [0, 32, 48, 48, 64];

/**
 * bytes: Uint8Array, one geometry of a GeoPackage.
 * -> { srs, kind: 'area' | 'line' | 'point' | 'none', parts }
 *    area: parts are the areas, each a list of rings (the outer edge, then its holes), a ring a list of [x, y]
 *    line: parts are the lines, each a list of [x, y]          point: parts are the points [x, y]
 */
export function readGeometry(bytes) {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    if (bytes.length < 8 || bytes[0] !== 0x47 || bytes[1] !== 0x50) throw new Error('not a GeoPackage geometry');
    const flags = bytes[3], little = Boolean(flags & 1), envelope = ENVELOPE_BYTES[(flags >> 1) & 7];
    if (envelope === undefined) throw new Error(`GeoPackage geometry: unknown envelope ${(flags >> 1) & 7}`);
    if (flags & 0x20) throw new Error('GeoPackage geometry: an extended type is not read');
    const srs = view.getInt32(4, little);
    let at = 8 + envelope;

    const found = { kind: 'none', parts: [] };
    const take = (kind, part) => {
        if (found.kind !== 'none' && found.kind !== kind) throw new Error(`geometry mixes ${found.kind} and ${kind}`);
        found.kind = kind;
        found.parts.push(part);
    };
    function shape() {
        const small = view.getUint8(at) === 1, code = view.getUint32(at + 1, small);
        at += 5;
        // 1 … 7 flat; + 1000 with heights, + 2000 with measures, + 3000 with both
        const type = code % 1000, more = Math.floor(code / 1000);
        if (more > 3) throw new Error(`geometry type ${code} is not read`);
        const width = 16 + (more === 3 ? 16 : more ? 8 : 0);
        const count = () => { const n = view.getUint32(at, small); at += 4; return n; };
        const point = () => { const p = [view.getFloat64(at, small), view.getFloat64(at + 8, small)]; at += width; return p; };
        const points = () => Array.from({ length: count() }, point);
        if (type === 1) { const p = point(); if (!Number.isNaN(p[0])) take(POINT, p); } // an empty point is written as two NaN
        else if (type === 2) { const line = points(); if (line.length) take(LINE, line); }
        else if (type === 3) { const rings = Array.from({ length: count() }, points); if (rings.length) take(AREA, rings); }
        else if (type >= 4 && type <= 7) for (let n = count(); n > 0; n--) shape();
        else throw new Error(`geometry type ${code} is not read`); // curves and surfaces: the build must hear of them
    }
    shape();
    if (at !== bytes.length) throw new Error(`geometry: ${bytes.length - at} bytes left over`);
    return { srs, ...found };
}
