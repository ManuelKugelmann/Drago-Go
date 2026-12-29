// A painting as the drawing it began as: ink lines on parchment, and in which order the colours come to it. Pure: numbers in, numbers out.
const PAPER = [238, 224, 196], INK = [84, 62, 48];
const FINE = 1, COARSE = 2, STRONG = 90; // two blurs whose difference is the line, and how hard it is

/** Blurs a sheet of numbers with a box, twice: near enough to a soft brush. */
function blurred(from, width, height, reach) {
    if (!reach) return from;
    let sheet = from;
    for (let turn = 0; turn < 2; turn++) {
        for (const [many, long, step, next] of [[height, width, 1, width], [width, height, width, 1]]) {
            const out = new Float32Array(sheet.length), size = 2 * reach + 1;
            for (let row = 0; row < many; row++) {
                const start = row * next, at = (k) => sheet[start + Math.max(0, Math.min(long - 1, k)) * step];
                let sum = 0;
                for (let k = -reach; k <= reach; k++) sum += at(k);
                for (let k = 0; k < long; k++) { out[start + k * step] = sum / size; sum += at(k + reach + 1) - at(k - reach); }
            }
            sheet = out;
        }
    }
    return sheet;
}

/** points: RGBA of a painting -> RGBA of the drawing. */
export function drawn(points, width, height) {
    const light = new Float32Array(width * height), out = new Uint8ClampedArray(points.length);
    for (let i = 0; i < light.length; i++) light[i] = (points[i * 4] * 0.3 + points[i * 4 + 1] * 0.59 + points[i * 4 + 2] * 0.11) / 255;
    const fine = blurred(light, width, height, FINE), coarse = blurred(light, width, height, COARSE);
    for (let i = 0; i < light.length; i++) {
        const edge = fine[i] - 0.985 * coarse[i], line = edge < 0 ? Math.min(1, -Math.tanh(edge * STRONG)) : 0, tone = 0.82 + 0.18 * coarse[i];
        for (let k = 0; k < 3; k++) out[i * 4 + k] = PAPER[k] * tone * (1 - line) + INK[k] * line;
        out[i * 4 + 3] = 255;
    }
    return out;
}

/** When each point gets its colour, 0 first … 1 last: from the foot upwards in broad slanting strokes with a ragged edge. */
export function order(width, height) {
    const when = new Float32Array(width * height), stroke = height / 9;
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
        const up = 1 - y / height, along = (y + x * 0.35) / stroke, rag = Math.sin(along * 6.3) * 0.035 + Math.sin(x * 0.11 + Math.floor(along) * 2.1) * 0.03 + Math.sin(x * 0.37 + y * 0.23) * 0.012;
        when[y * width + x] = Math.max(0, Math.min(1, 0.08 + up * 0.84 + rag));
    }
    return when;
}

const SOFT = 0.05; // so gradual is the edge of the colour
/** Lays as much colour over the drawing as `share` says, 0 … 1, into `out`. */
export function coloured(out, drawing, painting, when, share) {
    const reach = share * (1 + SOFT);
    for (let i = 0; i < when.length; i++) {
        const much = Math.max(0, Math.min(1, (reach - when[i]) / SOFT));
        for (let k = i * 4, end = k + 3; k < end; k++) out[k] = drawing[k] + (painting[k] - drawing[k]) * much;
        out[i * 4 + 3] = 255;
    }
    return out;
}
