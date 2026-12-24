// Leaves turn from green to the colours of autumn; wood, stone and shadow stay as they are. Pure.
const LEAVES = [[92, 42, 30], [188, 92, 44], [232, 170, 84]]; // dark, middle, light
const within = (v) => Math.max(0, Math.min(1, v));

/** data: RGBA bytes of a picture, changed in place. */
export function turnLeaves(data) {
    for (let i = 0; i < data.length; i += 4) {
        const r = data[i], g = data[i + 1], b = data[i + 2];
        const green = within((g - r * 0.9) / 30) * within((g - b) / 25);
        if (!green || !data[i + 3]) continue;
        const light = within((r * 0.3 + g * 0.59 + b * 0.11 - 30) / 180) * 2, low = LEAVES[light < 1 ? 0 : 1], high = LEAVES[light < 1 ? 1 : 2], t = light < 1 ? light : light - 1;
        for (let k = 0; k < 3; k++) data[i + k] += (low[k] + (high[k] - low[k]) * t - data[i + k]) * green;
    }
    return data;
}
