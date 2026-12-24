// The light over a painting's horizon as one colour: what far ground and far things fade into, so that they meet the painting. Pure.
const BRIGHT = 0.1; // the brightest tenth of the pixels: hills and trees stand before that light and are left out

/** pixels: RGBA bytes of the band over the horizon. -> '#rrggbb', the mean of its brightest pixels, or null without pixels */
export function lightOf(pixels) {
    const many = Math.floor((pixels?.length ?? 0) / 4);
    if (!many) return null;
    const bright = (i) => 2 * pixels[i * 4] + 3 * pixels[i * 4 + 1] + pixels[i * 4 + 2];
    const lit = Array.from({ length: many }, (_, i) => i).sort((a, b) => bright(b) - bright(a)).slice(0, Math.max(1, Math.round(many * BRIGHT)));
    const mean = (c) => Math.round(lit.reduce((sum, i) => sum + pixels[i * 4 + c], 0) / lit.length);
    return `#${[0, 1, 2].map((c) => mean(c).toString(16).padStart(2, '0')).join('')}`;
}