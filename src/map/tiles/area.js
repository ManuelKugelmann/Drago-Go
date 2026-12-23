// The map around the town in one file (public/map/, made by scripts/area/pack.mjs): the same pieces that are fetched elsewhere, so nothing
// looks different without a network. Pure: it reads through `slice`, so the whole file never has to be in memory.
//
//   12 bytes   'DGMA', the version (1 byte), 3 empty bytes, the length of the description (4 bytes, low byte first)
//   description, JSON: { made, credit, sets: { name: { packed, pieces: [[x, y, bytes], …] } } }
//   the pieces in this order, one behind the other; those of a packed set are gzip. A piece of 0 bytes: looked for, and nothing is there

export const MAGIC = 'DGMA', VERSION = 1, START_BYTES = 12;

/**
 * slice(from, to): resolves to those bytes of the file; unpack(bytes): resolves to the unpacked ones (blob.js).
 * -> { meta, piece(set, x, y): resolves to its bytes, or to undefined where the file ends }
 */
export async function openArea({ slice, unpack }) {
    const start = await slice(0, START_BYTES);
    if (start.length < START_BYTES || String.fromCharCode(...start.subarray(0, 4)) !== MAGIC || start[4] !== VERSION) throw new Error('map of the area: not a file this game reads');
    let at = START_BYTES + new DataView(start.buffer, start.byteOffset).getUint32(8, true);
    const { sets, ...meta } = JSON.parse(new TextDecoder().decode(await slice(START_BYTES, at)));
    const places = new Map(); // 'set/x/y' -> [from, to, packed]
    for (const [name, { packed, pieces }] of Object.entries(sets)) for (const [x, y, bytes] of pieces) places.set(`${name}/${x}/${y}`, [at, (at += bytes), packed]);
    return {
        meta,
        async piece(set, x, y) {
            const place = places.get(`${set}/${x}/${y}`);
            if (!place) return undefined;
            const [from, to, packed] = place;
            if (from === to) return new Uint8Array();
            const bytes = await slice(from, to);
            return packed ? unpack(bytes) : bytes;
        }
    };
}
