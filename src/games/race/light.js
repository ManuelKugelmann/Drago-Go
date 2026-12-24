// The light over a painting's horizon as one colour: what far ground and far things fade into, so that they meet the painting. Pure.
const BRIGHT = 0.9; // of the pixels are darker: hills and trees stand before that light and are left out

/** pixels: RGBA bytes of the band over the horizon. -> '#rrggbb', or null without pixels */
export function lightOf(pixels) {
    const many = Math.floor((pixels?.length ?? 0) / 4);
    if (!many) return null;
    const channel = (c) => Array.from({ length: many }, (_, i) => pixels[i * 4 + c]).sort((a, b) => a - b)[Math.min(many - 1, Math.floor(many * BRIGHT))];
    return `#${[0, 1, 2].map((c) => channel(c).toString(16).padStart(2, '0')).join('')}`;
}