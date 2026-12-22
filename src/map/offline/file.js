// The offline base map as one file: what stands at its start, and where each piece lies in it. Pure; it reads
// through `slice`, so the whole file never has to be in memory.
//
//   12 bytes   'DGBM', the version (1 byte), 3 empty bytes, the length of the description (4 bytes)
//   description, JSON: { zoom, cells, heightCells, heightStep, extent, credit, source, … } – see scripts/base-layer/encode.mjs
//   4 bytes    how many pieces
//   20 bytes a piece: x and y of the piece (2 bytes each), where it starts after this list (4), and how long
//              its three parts are: areas, heights, lines (4 bytes each)
//   the pieces: areas, heights, lines – each packed on its own (gzip), so a piece is unpacked alone
//
// Numbers are written low byte first. A piece is a map tile at `zoom` in the usual numbering.

export const MAGIC = 'DGBM', VERSION = 1, START_BYTES = 12, ENTRY_BYTES = 20;

const number = (bytes, at) => (bytes[at] | (bytes[at + 1] << 8) | (bytes[at + 2] << 16)) + bytes[at + 3] * 2 ** 24;

/**
 * slice(from, to): resolves to the bytes of the file from `from` up to `to` (a Uint8Array).
 * -> { meta, pieces: Map 'x/y' -> { x, y, areas: [from, to], heights: [from, to], lines: [from, to] } } with places in the file
 */
export async function readStart(slice) {
    const start = await slice(0, START_BYTES);
    if (start.length < START_BYTES || String.fromCharCode(...start.subarray(0, 4)) !== MAGIC) throw new Error('offline map: not such a file');
    if (start[4] !== VERSION) throw new Error(`offline map: version ${start[4]}, this game reads ${VERSION}`);
    const described = number(start, 8), listAt = START_BYTES + described;
    const head = await slice(START_BYTES, listAt + 4);
    const meta = JSON.parse(new TextDecoder().decode(head.subarray(0, described)));
    const count = number(head, described), dataAt = listAt + 4 + count * ENTRY_BYTES;
    const list = await slice(listAt + 4, dataAt);
    const pieces = new Map();
    for (let at = 0; at < count * ENTRY_BYTES; at += ENTRY_BYTES) {
        const x = list[at] | (list[at + 1] << 8), y = list[at + 2] | (list[at + 3] << 8);
        const from = dataAt + number(list, at + 4), areas = from + number(list, at + 8), heights = areas + number(list, at + 12), lines = heights + number(list, at + 16);
        pieces.set(`${x}/${y}`, { x, y, areas: [from, areas], heights: [areas, heights], lines: [heights, lines] });
    }
    return { meta, pieces };
}
