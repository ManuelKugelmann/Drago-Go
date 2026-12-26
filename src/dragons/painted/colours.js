// Gives a painted dragon other colours: every colour of the painting moves as far as the main colour it belongs to
// (body, its shade, belly, horns, wing; data/dragonColours.js), so its light, shade and pattern stay. Worked out in OKLab, where
// equal steps look equal. At last strong colours are held back (calm.js). Pure. The result is a table that the graphics card and the still pictures read alike.
import { COLOURS } from '../../data/dragonColours.js';
import { ELEMENTS, STYLES } from '../../data/dragonElements.js';
import { MARKS } from '../../data/dragonMarks.js';
import { createShelf } from '../../shelf.js';
import { brick, brickOf, calm, heldBack } from './calm.js';

export const TABLE = 20; // so many steps of red, green and blue; what lies between is mixed (1 of 255 off on average)
const PARTS = ['belly', 'horns', 'wing'];
const MOST_LIGHTER = 0.36, MOST_DARKER = 0.2; // a dark dragon stays the darker one: its outline has to stand out
const NEAR = { body: 0.055, part: 0.038 }, NEAR_LIGHT = 0.2; // how alike a colour has to be to belong to a main colour
const KEPT = 0.02; // colours that belong to none stay: the weight of leaving one as it is
const RESIDUE = 0.8; // how much of the painting's own play of colours stays, if the element says nothing else

const linear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const encoded = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);

/** [red, green, blue], each 0..1 -> OKLab */
export const labOf = ([r, g, b]) => fromLinear(linear(r), linear(g), linear(b));

function fromLinear(r, g, b) {
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}

// The sums below run some ten thousand times for one dragon, on a phone while the map opens: they write into one place instead of making lists,
// and multiply instead of using powers, which take many times as long.
const mixed = [0, 0, 0];
function intoLinear(light, a, b) {
    const l0 = light + 0.3963377774 * a + 0.2158037573 * b, m0 = light - 0.1055613458 * a - 0.0638541728 * b, s0 = light - 0.0894841775 * a - 1.291485548 * b, l = l0 * l0 * l0, m = m0 * m0 * m0, s = s0 * s0 * s0;
    mixed[0] = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
    mixed[1] = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
    mixed[2] = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;
}

const within = (v) => v > -0.002 && v < 1.002, shows = () => within(mixed[0]) && within(mixed[1]) && within(mixed[2]);

/** Puts red, green and blue into `mixed`, not encoded yet; a colour no screen can show gets paler until one can. */
function intoShown(light, a, b) {
    intoLinear(light, a, b);
    if (!shows()) {
        let low = 0, high = 1;
        for (let i = 0; i < 7; i++) { const middle = (low + high) / 2; intoLinear(light, a * middle, b * middle); if (shows()) low = middle; else high = middle; }
        intoLinear(light, a * low, b * low);
    }
}

/** OKLab -> [red, green, blue], 0..1; a colour no screen can show gets paler until one can. */
export function rgbOf([light, a, b]) {
    intoShown(light, a, b);
    return mixed.map((v) => encoded(Math.min(1, Math.max(0, v))));
}

// Which of the 256 steps a linear value is, without working out its root: STEPS[n]: from where on it is n; ROUGH: one at or shortly below the right one.
const STEPS = Float64Array.from({ length: 257 }, (_, n) => (n === 0 ? -Infinity : n === 256 ? Infinity : linear((n - 0.5) / 255))), FINE = 1024;
const ROUGH = Uint8Array.from({ length: FINE + 1 }, (_, i) => Math.round(255 * encoded(i / FINE)));
function byteOf(v) {
    let n = v <= 0 ? 0 : v >= 1 ? 255 : ROUGH[Math.floor(v * FINE)];
    while (v < STEPS[n]) n--;
    while (v >= STEPS[n + 1]) n++;
    return n;
}

const fromHex = (hex) => labOf([1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255));

function worn([light, a, b], { lighter, stronger, turn }) {
    const angle = (turn * Math.PI) / 180, cos = Math.cos(angle) * stronger, sin = Math.sin(angle) * stronger;
    return [Math.min(0.98, Math.max(0.2, light + lighter)), a * cos - b * sin, a * sin + b * cos];
}

// A wing in the colour of the body, only darker or lighter, is no part with a colour of its own.
const alike = ([light, a, b], [other, x, y]) => Math.hypot(a - (x * light) / other, b - (y * light) / other) < 0.025 && light < other * 1.1;

/** Whether this look has other colours than its species. */
export const recolours = (look) => Boolean(look && (Object.hasOwn(ELEMENTS, look.element ?? '') || Object.hasOwn(STYLES, look.style ?? '')));

// The colours of this look on this species. -> (lab): moves one colour, in place
function remapOf(species, look) {
    const own = COLOURS[species], element = ELEMENTS[look.element], style = STYLES[look.style], residue = element?.residue ?? RESIDUE;
    const moveOf = (part, near) => {
        const from = own[part], wanted = element ? fromHex(element[part]) : from, [light, a, b] = style ? worn(wanted, style) : wanted;
        return { from, to: [from[0] + Math.min(MOST_LIGHTER, Math.max(-MOST_DARKER, light - from[0])), a, b], near };
    };
    const body = moveOf('body', NEAR.body), dim = own.shade[0] / own.body[0];
    const shade = { from: own.shade, to: body.to.map((v) => v * dim), near: NEAR.body };
    const moves = [body, shade, ...PARTS.filter((part) => ![own.body, own.shade].some((of) => alike(own[part], of))).map((part) => moveOf(part, NEAR.part))];
    const count = moves.length, all = Float64Array.from(moves.flatMap(({ from, to, near }) => [...from, ...to, near * near]));
    return (lab) => {
        const light = lab[0], x = lab[1], y = lab[2];
        let sum0 = light * KEPT, sum1 = x * KEPT, sum2 = y * KEPT, weights = KEPT;
        for (let i = 0; i < count * 7; i += 7) {
            const from = all[i], to = all[i + 3], dark = light < from, fades = dark ? light / from : (1 - light) / (1 - from); // towards black and white a colour fades
            const a = x - all[i + 1] * fades, b = y - all[i + 2] * fades, off = (light - from) / NEAR_LIGHT;
            const distance = (a * a + b * b) / all[i + 6] + off * off;
            if (distance > 16) continue; // it has no say here
            const weight = Math.exp(-distance);
            sum0 += weight * (dark ? to * fades : 1 - (1 - to) * fades);
            sum1 += weight * (all[i + 4] * fades + a * residue);
            sum2 += weight * (all[i + 5] * fades + b * residue);
            weights += weight;
        }
        lab[0] = sum0 / weights;
        lab[1] = sum1 / weights;
        lab[2] = sum2 / weights;
    };
}

const PLACES = TABLE ** 3;
let grid = null; // the OKLab colour of every place in a table, three numbers each, the same for all
function gridOf() {
    const all = new Float64Array(PLACES * 3), light = Array.from({ length: TABLE }, (_, at) => linear(at / (TABLE - 1)));
    for (let i = 0; i < PLACES; i++) all.set(fromLinear(light[i % TABLE], light[Math.floor(i / TABLE) % TABLE], light[Math.floor(i / TABLE ** 2)]), i * 3);
    return all;
}

const FAR = 40; // what is so far from a main colour has nothing of it: e^-40 is nothing beside the 0.08
/** How much of every colour of a table is skin of the body, 0..255; the same for every look of a species. */
function skinOf(species) {
    const { body, shade, ...others } = COLOURS[species], rests = PARTS.map((part) => others[part]).filter((part) => !alike(part, body) && !alike(part, shade)), all = new Uint8Array(PLACES);
    const near = (i, of, reach) => {
        const light = (grid[i] - of[0]) / NEAR_LIGHT, a = grid[i + 1] - of[1], b = grid[i + 2] - of[2], far = (a * a + b * b) / (reach * reach) + light * light;
        return far > FAR ? 0 : Math.exp(-far);
    };
    for (let i = 0; i < PLACES; i++) {
        const skin = near(i * 3, body, NEAR.body) + near(i * 3, shade, NEAR.body);
        let rest = 0;
        for (const part of rests) rest += near(i * 3, part, NEAR.part);
        all[i] = Math.round((255 * skin) / (skin + rest + 0.08));
    }
    return all;
}

/** A table of the colours of a painting: TABLE x TABLE x TABLE colours of 4 bytes, red runs fastest, then green, then blue. remap: of remapOf or null; skin: of skinOf or null. */
function filled(much, remap, skin, bricks = 0) {
    const table = new Uint8Array(PLACES * 4), lab = [0, 0, 0];
    for (let i = 0, at = 0; i < PLACES; i++, at += 4) {
        lab[0] = grid[i * 3];
        lab[1] = grid[i * 3 + 1];
        lab[2] = grid[i * 3 + 2];
        if (remap) remap(lab);
        brick(lab, bricks);
        calm(lab, much);
        intoShown(lab[0], lab[1], lab[2]);
        table[at] = byteOf(mixed[0]);
        table[at + 1] = byteOf(mixed[1]);
        table[at + 2] = byteOf(mixed[2]);
        if (skin) table[at + 3] = skin[i];
    }
    return table;
}

const skins = createShelf(24), skinFor = (species) => { grid ??= gridOf(); return skins.get(species, () => skinOf(species)); };
const hasTable = ({ look }) => recolours(look) || Object.hasOwn(MARKS, look?.marks ?? ''); // one of its own, not that of all dragons

/** The first half of the work of coloursOf, for a turn of its own: on a slow phone both together would hold up the map. */
export function prepareColours(dragon) {
    if (COLOURS[dragon.species] && hasTable(dragon)) skinFor(dragon.species);
}

/** All colours of a look as a table. The fourth byte says how much of a colour is skin of the body. */
export function tableOf(species, look) {
    const skin = skinFor(species);
    return filled(heldBack(species, look), recolours(look) ? remapOf(species, look) : null, skin, brickOf(species, look));
}

/** The table of all dragons in their own colours: these are only held back, on every species alike. It knows nothing of their skin. */
function calmTable(much, bricks) {
    grid ??= gridOf();
    return filled(much, null, null, bricks);
}

const tables = createShelf(24);

/** The colours of this dragon, if they are not just those it was painted in. dragon.look: { element?, style? } (data/dragonElements.js) -> { key, table }, null: nothing */
export function coloursOf({ species, look }) {
    if (!COLOURS[species]) return null;
    if (!hasTable({ look })) {
        const much = heldBack(species, look), bricks = brickOf(species, look), key = `calm ${much} ${bricks}`;
        return much || bricks ? { key, table: tables.get(key, () => calmTable(much, bricks)) } : null;
    }
    const key = `${species} ${look.element} ${look.style}`;
    return { key, table: tables.get(key, () => tableOf(species, look)) };
}

const APART = 0.135; // so much lighter or darker than the body a marking is, if the dragon has such a colour
const CLEAR = 0.17, LIGHTEST = 0.97; // if it has none, one of its colours gets so much lighter, or darker where the skin is pale already
/** The colour of its markings: that of its belly, or another it has, if that would not be seen on the body. -> { colour: [red, green, blue], bright: how bright the painted body is }, 0..1 */
export function markColour(species, { table }) {
    const own = COLOURS[species], shown = (lab) => { const pixel = [...rgbOf(lab).map((v) => v * 255), 255]; recolour(pixel, table); return pixel.slice(0, 3).map((v) => v / 255); };
    const [body, ...others] = ['body', ...PARTS].map((part) => shown(own[part])), away = (colour) => Math.abs(labOf(colour)[0] - labOf(body)[0]);
    const [r, g, b] = rgbOf(own.body);
    const best = others.find((one) => away(one) > APART) ?? others.sort((one, other) => away(other) - away(one))[0], [deep] = labOf(body), [, hue, warm] = labOf(best);
    const colour = away(best) > APART ? best : rgbOf([deep + CLEAR < LIGHTEST ? deep + CLEAR : deep - CLEAR, hue, warm]).map((value) => Math.min(1, Math.max(0, value))); // else it is lost on the skin
    return { colour, bright: 0.213 * r + 0.715 * g + 0.072 * b };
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
