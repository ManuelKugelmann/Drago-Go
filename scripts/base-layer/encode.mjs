// Writes the offline base map file that src/map/offline/ reads. Used by the build of the map and by the tests;
// the game itself never writes one. Same input gives the same bytes: pieces are sorted, nothing carries a time.
import { MAGIC, VERSION, START_BYTES, ENTRY_BYTES } from '../../src/map/offline/file.js';

/** Heights at the corners of the height cells, (side + 1)² whole numbers of steps -> bytes (see decodeHeights). */
export function encodeHeights(heights, side) {
    const across = side + 1, count = across * across;
    if (heights.length !== count) throw new Error(`${heights.length} heights, ${count} expected`);
    const bytes = new Uint8Array(count * 2);
    for (let j = 0; j < across; j++) {
        for (let i = 0; i < across; i++) {
            const at = j * across + i;
            const left = i ? heights[at - 1] : 0, above = j ? heights[at - across] : 0, corner = i && j ? heights[at - across - 1] : 0;
            const differs = (((heights[at] - (left + above - corner)) << 16) >> 16); // wraps like the reader's whole numbers
            const folded = ((differs << 1) ^ (differs >> 15)) & 0xffff;
            bytes[at] = folded & 255;
            bytes[count + at] = folded >> 8;
        }
    }
    return bytes;
}

/** lines: [{ code, points: [[x, y], …] }] in whole units of the piece -> bytes (see decodeLines). */
export function encodeLines(lines) {
    const bytes = [];
    const number = (value) => {
        if (!Number.isInteger(value) || value < 0) throw new Error(`not a count: ${value}`);
        for (; value >= 128; value = Math.floor(value / 128)) bytes.push((value % 128) | 128);
        bytes.push(value);
    };
    const step = (value) => number(value < 0 ? -value * 2 - 1 : value * 2);
    number(lines.length);
    for (const { code, points } of lines) {
        number(code);
        number(points.length);
        let x = 0, y = 0;
        for (const [px, py] of points) {
            step(px - x);
            step(py - y);
            [x, y] = [px, py];
        }
    }
    return Uint8Array.from(bytes);
}

const number = (value) => [value & 255, (value >> 8) & 255, (value >> 16) & 255, Math.floor(value / 2 ** 24) & 255];

/**
 * meta: { zoom, cells, heightCells, heightStep, extent, credit, source } – what the reader needs to know and what
 * the game must say about the data. pieces: [{ x, y, cells: Uint8Array of cells², heights: whole steps at the
 * corners of the height cells, lines }]. pack(bytes): the packed bytes (gzip, without a time).
 * -> the file as a Uint8Array
 */
export function packBase({ meta, pieces, pack }) {
    const sorted = [...pieces].sort((a, b) => a.y - b.y || a.x - b.x);
    const described = new TextEncoder().encode(JSON.stringify(meta));
    const list = [], parts = [];
    let at = 0;
    for (const piece of sorted) {
        if (piece.cells.length !== meta.cells ** 2) throw new Error(`piece ${piece.x}/${piece.y}: ${piece.cells.length} cells`);
        const packed = [pack(Uint8Array.from(piece.cells)), pack(encodeHeights(piece.heights, meta.heightCells)), pack(encodeLines(piece.lines))];
        list.push(piece.x & 255, piece.x >> 8, piece.y & 255, piece.y >> 8, ...number(at), ...packed.flatMap((part) => number(part.length)));
        parts.push(...packed);
        at += packed.reduce((sum, part) => sum + part.length, 0);
    }
    if (list.length !== sorted.length * ENTRY_BYTES) throw new Error('the list of pieces has the wrong length');
    const start = [...MAGIC].map((sign) => sign.charCodeAt(0)).concat(VERSION, 0, 0, 0, number(described.length));
    if (start.length !== START_BYTES) throw new Error('the start has the wrong length');
    const file = new Uint8Array(START_BYTES + described.length + 4 + list.length + at);
    let to = 0;
    for (const part of [start, described, number(sorted.length), list, ...parts]) {
        file.set(part, to);
        to += part.length;
    }
    return file;
}
