// The colours of a place around the things in it: by lava they are red from below, in an ice cave blue all round. Pure.

const CAST = 0.34, BRIGHT = 0.22; // how much of the colour and of the brightness of the place comes over a thing
const PARTS = { up: [0, 0, 1, 0.35], down: [0, 0.7, 1, 1], left: [0, 0.2, 0.25, 0.9], right: [0.75, 0.2, 1, 0.9] }; // shares of the painting

const grey = ([r, g, b]) => 0.3 * r + 0.59 * g + 0.11 * b;
const mean = (colors) => [0, 1, 2].map((i) => colors.reduce((sum, color) => sum + color[i], 0) / colors.length);

/** pixels: a small copy of the painting, four bytes a pixel. -> { up, down, left, right }: [r, g, b] factors around 1, together 1 */
export function aroundOf(pixels, width, height) {
    const all = Object.fromEntries(Object.entries(PARTS).map(([side, [x0, y0, x1, y1]]) => {
        const colors = [];
        for (let y = Math.floor(y0 * height); y < Math.ceil(y1 * height); y++) for (let x = Math.floor(x0 * width); x < Math.ceil(x1 * width); x++) colors.push([0, 1, 2].map((i) => pixels[(y * width + x) * 4 + i] / 255));
        return [side, mean(colors)];
    }));
    const whole = Math.max(0.05, mean(Object.values(all).map((color) => [grey(color), 0, 0]))[0]);
    const factors = Object.entries(all).map(([side, color]) => {
        const own = Math.max(0.04, grey(color)), bright = 1 + BRIGHT * Math.max(-1, Math.min(1, own / whole - 1));
        return [side, color.map((one) => (1 + CAST * Math.max(-0.8, Math.min(1, one / own - 1))) * bright)];
    });
    const level = grey(mean(factors.map(([, factor]) => factor)));
    return Object.fromEntries(factors.map(([side, factor]) => [side, factor.map((one) => one / level)]));
}
