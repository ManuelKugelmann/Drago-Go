// A picture whose colours are heights, as the measured ones come (Terrarium: metres + 32768 in red, green and blue), without a loss.
import { deflateSync } from 'node:zlib';

const TABLE = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const check = (bytes) => { let c = 0xffffffff; for (const b of bytes) c = TABLE[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function chunk(name, data) {
    const body = Buffer.concat([Buffer.from(name, 'latin1'), data]), out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0);
    body.copy(out, 4);
    out.writeUInt32BE(check(body), body.length + 4);
    return out;
}

/** What a point is guessed to be from its left, upper and upper left neighbour ("Paeth"). */
const guess = (a, b, c) => { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); return pa <= pb && pa <= pc ? a : pb <= pc ? b : c; };

/** height(column, row): metres. side: points on each side. fine: steps so high, metres; finer ones only make the file larger */
export function heightsPicture(height, side, fine) {
    const wide = side * 3, raw = Buffer.alloc((wide + 1) * side);
    let before = new Uint8Array(wide);
    for (let j = 0; j < side; j++) {
        const row = new Uint8Array(wide), at = j * (wide + 1);
        for (let i = 0; i < side; i++) {
            const metres = Math.round(height(i, j) / fine) * fine + 32768, whole = Math.floor(metres);
            row.set([whole >> 8, whole & 255, Math.round((metres - whole) * 256)], i * 3);
        }
        raw[at] = 4;
        for (let i = 0; i < wide; i++) raw[at + 1 + i] = row[i] - guess(row[i - 3] ?? 0, before[i], before[i - 3] ?? 0);
        before = row;
    }
    const head = Buffer.alloc(13);
    head.writeUInt32BE(side, 0);
    head.writeUInt32BE(side, 4);
    head.set([8, 2, 0, 0, 0], 8);
    return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
