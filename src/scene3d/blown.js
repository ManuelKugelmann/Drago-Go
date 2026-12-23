// A flat picture of a thing gets a form: blown up from its outline like a cushion, round at the edge and flat in the middle. Pure.

const ROUND = 0.3; // so much of its shorter side it takes from the edge until it is flat, at most
const SOFT = 2; // rounds of evening out

/** alpha: how solid every spot is, 0..1, a row after the other. -> four bytes a spot: which way it faces, red = right, green = up (128: neither), blue 0, alpha 255 */
export function blownUp(alpha, width, height) {
    const far = new Float32Array(width * height), at = (x, y) => (x < 0 || y < 0 || x >= width || y >= height ? 0 : far[y * width + x]);
    for (let i = 0; i < far.length; i++) far[i] = alpha[i] > 0.5 ? 1e6 : 0;
    // how far every spot is from the edge, in two walks over the picture
    const walk = (x, y, s) => { const i = y * width + x; if (far[i]) far[i] = Math.min(far[i], at(x - s, y) + 1, at(x, y - s) + 1, at(x - s, y - s) + 1.41, at(x + s, y - s) + 1.41); };
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) walk(x, y, 1);
    for (let y = height - 1; y >= 0; y--) for (let x = width - 1; x >= 0; x--) walk(x, y, -1);
    const deep = far.reduce((most, one) => Math.max(most, one), 1), round = Math.max(1, Math.min(deep, ROUND * Math.min(width, height)));
    let high = far.map((one) => { const t = Math.min(1, one / round); return round * Math.sqrt(1 - (1 - t) ** 2); });
    const seen = (from, x, y) => from[Math.max(0, Math.min(height - 1, y)) * width + Math.max(0, Math.min(width - 1, x))];
    for (let n = 0; n < SOFT; n++) {
        const from = high;
        high = from.map((_, i) => { const x = i % width, y = (i - x) / width; let sum = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) sum += seen(from, x + a, y + b); return sum / 9; });
    }
    const out = new Uint8ClampedArray(width * height * 4);
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
        const right = (seen(high, x - 1, y) - seen(high, x + 1, y)) / 2, up = (seen(high, x, y + 1) - seen(high, x, y - 1)) / 2, long = Math.hypot(right, up, 1), i = (y * width + x) * 4;
        out[i] = 128 + (127 * right) / long;
        out[i + 1] = 128 + (127 * up) / long;
        out[i + 3] = 255;
    }
    return out;
}
