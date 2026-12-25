// How large a WebP picture is, told by its first 32 bytes, without unpacking it. Pure.

const word = (bytes, at) => String.fromCharCode(...bytes.slice(at, at + 4));

/** bytes: the beginning of the file. -> [width, height], or null when it is no WebP */
export function packedSize(bytes) {
    if (bytes.length < 30 || word(bytes, 0) !== 'RIFF' || word(bytes, 8) !== 'WEBP') return null;
    const kind = word(bytes, 12), two = (at) => bytes[at] | (bytes[at + 1] << 8);
    if (kind === 'VP8 ') return [two(26) & 0x3fff, two(28) & 0x3fff];
    if (kind === 'VP8X') return [24, 27].map((at) => (two(at) | (bytes[at + 2] << 16)) + 1);
    if (kind === 'VP8L') return [(two(21) & 0x3fff) + 1, (((bytes[22] >> 6) | (bytes[23] << 2) | (bytes[24] << 10)) & 0x3fff) + 1];
    return null;
}
