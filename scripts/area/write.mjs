// Writes what src/map/tiles/area.js and tree-rows.js read. Used by pack.mjs and by the tests; the game itself never writes.
import { gzipSync } from 'node:zlib';
import { MAGIC, START_BYTES, VERSION } from '../../src/map/tiles/area.js';

/** trees: [{ x, y: whole steps inside the piece, height: metres, open }] -> bytes */
export function treeRows(trees) {
    // neighbours behind each other: their steps are small, and small numbers pack well
    const sorted = [...trees].sort((a, b) => (a.y >> 7) - (b.y >> 7) || a.x - b.x || a.y - b.y), rows = [[], [], [], [], [], []];
    let before = 0;
    for (const { x, y, height, open } of sorted) {
        const step = (x - before) & 0xffff;
        before = x;
        [step & 255, step >> 8, y & 255, y >> 8, height, open ? 1 : 0].forEach((value, i) => rows[i].push(value));
    }
    const count = new Uint8Array(4);
    new DataView(count.buffer).setUint32(0, sorted.length, true);
    return Buffer.concat([count, ...rows.map((row) => Uint8Array.from(row))]);
}

/** meta: what the game may want to know. sets: { name: { packed: whether its pieces are to be packed, pieces: [{ x, y, bytes }] } } -> the file */
export function areaFile(meta, sets) {
    const body = [], listed = {};
    for (const [name, { packed, pieces }] of Object.entries(sets)) {
        listed[name] = { packed, pieces: [] };
        for (const { x, y, bytes } of [...pieces].sort((a, b) => a.x - b.x || a.y - b.y)) {
            const stored = packed && bytes.length ? gzipSync(bytes, { level: 9 }) : bytes;
            listed[name].pieces.push([x, y, stored.length]);
            body.push(stored);
        }
    }
    const description = Buffer.from(JSON.stringify({ ...meta, sets: listed })), start = Buffer.alloc(START_BYTES);
    start.write(MAGIC, 0, 'latin1');
    start[4] = VERSION;
    start.writeUInt32LE(description.length, 8);
    return Buffer.concat([start, description, ...body]);
}
