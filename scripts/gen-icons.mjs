// App icons for the installed game (192/512, plain + maskable). A painted icon in public/art/app-icon/ is taken
// as it is; without one the script draws a simple egg itself, so the build never depends on an image file.
import { deflateSync, crc32 } from 'node:zlib';
import { writeFileSync, mkdirSync, existsSync, copyFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = resolve(dirname(fileURLToPath(import.meta.url)), '../public');

function chunk(type, data) {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(body) >>> 0);
    return Buffer.concat([len, body, crc]);
}

/** RGBA PNG; pixel(u, v) gives [r, g, b, a] for u, v in 0..1. */
function png(size, pixel) {
    const ihdr = Buffer.alloc(13);
    ihdr.writeUInt32BE(size, 0);
    ihdr.writeUInt32BE(size, 4);
    ihdr[8] = 8; // bit depth
    ihdr[9] = 6; // RGBA
    const raw = Buffer.alloc(size * (size * 4 + 1));
    let p = 0;
    for (let y = 0; y < size; y++) {
        raw[p++] = 0; // Filter: none
        for (let x = 0; x < size; x++) for (const c of pixel((x + 0.5) / size, (y + 0.5) / size)) raw[p++] = c;
    }
    return Buffer.concat([
        Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
        chunk('IHDR', ihdr),
        chunk('IDAT', deflateSync(raw)),
        chunk('IEND', Buffer.alloc(0))
    ]);
}

const inEll = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;

/** The drawn fallback: an egg with spots; pad = safe margin for maskable icons. */
function egg(pad) {
    const spots = [[0.40, 0.42, 0.06], [0.60, 0.52, 0.075], [0.44, 0.66, 0.055], [0.58, 0.32, 0.04]];
    return (u, v) => {
        const x = (u - 0.5) / (1 - 2 * pad) + 0.5;
        const y = (v - 0.5) / (1 - 2 * pad) + 0.5;
        // egg shape: narrower at the top
        const rx = 0.27 + 0.07 * Math.min(1, Math.max(0, (y - 0.2) / 0.6));
        if (inEll(x, y, 0.5, 0.52, rx, 0.37)) {
            if (spots.some(([cx, cy, r]) => inEll(x, y, cx, cy, r, r))) return [255, 179, 71, 255];
            if (inEll(x, y, 0.42, 0.34, 0.07, 0.11)) return [214, 245, 232, 255]; // shine
            return [86, 201, 168, 255];
        }
        return [13 + v * 8, 40 + v * 22, 51 + v * 26, 255];
    };
}

const PAINTED = `${OUT}/art/app-icon`;

mkdirSync(OUT, { recursive: true });
for (const s of [192, 512]) {
    for (const [name, pad] of [[`pwa-${s}x${s}.png`, 0.04], [`maskable-${s}.png`, 0.16]]) {
        if (existsSync(`${PAINTED}/${name}`)) copyFileSync(`${PAINTED}/${name}`, `${OUT}/${name}`);
        else writeFileSync(`${OUT}/${name}`, png(s, egg(pad)));
    }
}
console.log(existsSync(PAINTED) ? 'Icons: painted.' : 'Icons: drawn.');
