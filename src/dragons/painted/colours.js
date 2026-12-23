// Gives a painted dragon other colours: every colour of the painting moves as far as the main colour it belongs to
// (body, its shade, belly, horns, wing; data/dragonColours.js), so its light, shade and pattern stay. Worked out in OKLab, where
// equal steps look equal. Pure. The result is a table that the graphics card and the still pictures read alike.
import { COLOURS } from '../../data/dragonColours.js';
import { ELEMENTS, STYLES } from '../../data/dragonElements.js';
import { createShelf } from '../../shelf.js';

export const TABLE = 20; // so many steps of red, green and blue; what lies between is mixed (1 of 255 off on average)
const PARTS = ['belly', 'horns', 'wing'];
const MOST_LIGHTER = 0.36, MOST_DARKER = 0.2; // a dark dragon stays the darker one: its outline has to stand out
const NEAR = { body: 0.055, part: 0.038 }, NEAR_LIGHT = 0.2; // how alike a colour has to be to belong to a main colour
const KEPT = 0.02; // colours that belong to none stay: the weight of leaving one as it is
const RESIDUE = 0.8; // how much of the painting's own play of colours stays

const linear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const encoded = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);

/** [red, green, blue], each 0..1 -> OKLab */
export function labOf(rgb) {
    const [r, g, b] = rgb.map(linear);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}

function linearOf([light, a, b]) {
    const l = (light + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (light - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (light - 0.0894841775 * a - 1.291485548 * b) ** 3;
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
}

const shows = ([r, g, b]) => r > -0.002 && r < 1.002 && g > -0.002 && g < 1.002 && b > -0.002 && b < 1.002;

/** OKLab -> [red, green, blue], 0..1; a colour no screen can show gets paler until one can. */
export function rgbOf([light, a, b]) {
    let rgb = linearOf([light, a, b]);
    if (!shows(rgb)) {
        let low = 0, high = 1;
        for (let i = 0; i < 7; i++) { const middle = (low + high) / 2; if (shows(linearOf([light, a * middle, b * middle]))) low = middle; else high = middle; }
        rgb = linearOf([light, a * low, b * low]);
    }
    return rgb.map((v) => encoded(Math.min(1, Math.max(0, v))));
}

const fromHex = (hex) => labOf([1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255));

function worn([light, a, b], { lighter, stronger, turn }) {
    const angle = (turn * Math.PI) / 180, cos = Math.cos(angle) * stronger, sin = Math.sin(angle) * stronger;
    return [Math.min(0.98, Math.max(0.2, light + lighter)), a * cos - b * sin, a * sin + b * cos];
}

// A wing in the colour of the body, only darker or lighter, is no part with a colour of its own.
const alike = ([light, a, b], [other, x, y]) => Math.hypot(a - (x * light) / other, b - (y * light) / other) < 0.025 && light < other * 1.1;

/** Whether this look changes any colour. */
export const recolours = (look) => Boolean(look && (Object.hasOwn(ELEMENTS, look.element ?? '') || Object.hasOwn(STYLES, look.style ?? '')));

// The colours of this look on this species. -> (OKLab) => [red, green, blue], 0..1
function remapOf(species, look) {
    const own = COLOURS[species], element = ELEMENTS[look.element], style = STYLES[look.style];
    const moveOf = (part, near) => {
        const from = own[part], wanted = element ? fromHex(element[part]) : from, [light, a, b] = style ? worn(wanted, style) : wanted;
        return { from, to: [from[0] + Math.min(MOST_LIGHTER, Math.max(-MOST_DARKER, light - from[0])), a, b], near };
    };
    const body = moveOf('body', NEAR.body), dim = own.shade[0] / own.body[0];
    const shade = { from: own.shade, to: body.to.map((v) => v * dim), near: NEAR.body };
    const moves = [body, shade, ...PARTS.filter((part) => ![own.body, own.shade].some((of) => alike(own[part], of))).map((part) => moveOf(part, NEAR.part))];
    return (lab) => {
        const sum = lab.map((v) => v * KEPT);
        let weights = KEPT;
        for (const { from, to, near } of moves) {
            const dark = lab[0] < from[0], fades = dark ? lab[0] / from[0] : (1 - lab[0]) / (1 - from[0]); // towards black and white a colour fades
            const a = lab[1] - from[1] * fades, b = lab[2] - from[2] * fades, off = (lab[0] - from[0]) / NEAR_LIGHT;
            const distance = (a * a + b * b) / (near * near) + off * off;
            if (distance > 16) continue; // it has no say here
            const weight = Math.exp(-distance);
            sum[0] += weight * (dark ? to[0] * fades : 1 - (1 - to[0]) * fades);
            sum[1] += weight * (to[1] * fades + a * RESIDUE);
            sum[2] += weight * (to[2] * fades + b * RESIDUE);
            weights += weight;
        }
        return rgbOf(sum.map((v) => v / weights));
    };
}

const steps = (make) => Array.from({ length: TABLE ** 3 }, (_, i) => make([i % TABLE, Math.floor(i / TABLE) % TABLE, Math.floor(i / TABLE ** 2)].map((at) => at / (TABLE - 1))));
let grid = null; // the OKLab colour of every place in a table, the same for all

/** All colours of a look as a table: TABLE x TABLE x TABLE colours of 4 bytes, red runs fastest, then green, then blue. */
export function tableOf(species, look) {
    grid ??= steps(labOf);
    const remap = remapOf(species, look), table = new Uint8Array(TABLE ** 3 * 4);
    grid.forEach((lab, i) => {
        remap(lab).forEach((v, k) => { table[i * 4 + k] = Math.round(v * 255); });
        table[i * 4 + 3] = 255;
    });
    return table;
}

const tables = createShelf(24);

/** What this dragon wears other than the colours it was painted in. dragon.look: { element?, style? } (data/dragonElements.js) -> { key, table }, null: nothing */
export function coloursOf({ species, look }) {
    if (!recolours(look) || !COLOURS[species]) return null;
    const key = `${species} ${look.element} ${look.style}`;
    return { key, table: tables.get(key, () => tableOf(species, look)) };
}

const STEP = 12; // of 255: colours this close are worked out once, the rest of each pixel is added to it

/** Painted horns in the colour the horns of this species have, their dark lines stay. pixels: RGBA, changed in place. */
export function recolourHorns(pixels, species) {
    const { horns } = COLOURS[species], found = new Map(), mean = [0, 0, 0], stepOf = (v) => Math.floor(v / STEP);
    const keyOf = (i) => stepOf(pixels[i]) * 1024 + stepOf(pixels[i + 1]) * 32 + stepOf(pixels[i + 2]);
    for (let i = 0; i < pixels.length; i += 4) {
        if (!pixels[i + 3]) continue;
        const key = keyOf(i), one = found.get(key);
        if (one) one.times++;
        else found.set(key, { times: 1, rgb: [pixels[i], pixels[i + 1], pixels[i + 2]].map((v) => (stepOf(v) + 0.5) * STEP) });
    }
    let all = 0;
    for (const one of found.values()) {
        one.lab = labOf(one.rgb.map((v) => v / 255));
        one.ink = Math.min(1, Math.max(0, (one.lab[0] - 0.25) / 0.25));
        all += one.ink * one.times;
        one.lab.forEach((v, k) => { mean[k] += v * one.ink * one.times; });
    }
    for (const one of found.values()) {
        const made = rgbOf(one.lab.map((v, k) => v + (horns[k] + (v - mean[k] / all) * (k ? 0.5 : 0.85) - v) * one.ink));
        one.further = made.map((v, k) => 255 * v - one.rgb[k]);
    }
    for (let i = 0; i < pixels.length; i += 4) {
        if (!pixels[i + 3]) continue;
        const { further } = found.get(keyOf(i));
        for (let k = 0; k < 3; k++) pixels[i + k] = Math.min(255, Math.max(0, Math.round(pixels[i + k] + further[k])));
    }
}

/** Puts the colours of a table on pixels (red, green, blue, alpha; 0..255), as the graphics card does. */
export function recolour(pixels, table) {
    const scale = (TABLE - 1) / 255, most = TABLE - 2, up = 4, over = 4 * TABLE, behind = 4 * TABLE * TABLE;
    for (let at = 0; at < pixels.length; at += 4) {
        if (!pixels[at + 3]) continue;
        const r = pixels[at] * scale, g = pixels[at + 1] * scale, b = pixels[at + 2] * scale;
        const r0 = Math.min(most, Math.floor(r)), g0 = Math.min(most, Math.floor(g)), b0 = Math.min(most, Math.floor(b)), x = r - r0, y = g - g0, z = b - b0;
        const spot = r0 * up + g0 * over + b0 * behind;
        for (let k = 0; k < 3; k++) {
            const i = spot + k;
            const near = (table[i] * (1 - x) + table[i + up] * x) * (1 - y) + (table[i + over] * (1 - x) + table[i + over + up] * x) * y;
            const far = (table[i + behind] * (1 - x) + table[i + behind + up] * x) * (1 - y) + (table[i + behind + over] * (1 - x) + table[i + behind + over + up] * x) * y;
            pixels[at + k] = Math.round(near * (1 - z) + far * z);
        }
    }
}
