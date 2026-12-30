// The colours of one dragon on its 3D form: the same table as on its painting (painted/colours.js), so one painting on the net serves every colour. Pure.
import { COLOURS } from '../../data/dragonColours.js';
import { coatOf } from '../../data/dragonMarks.js';
import { EYE_SHAPES } from '../../data/dragonEyeShapes.js';
import { AGES, HORN_COLOURS, LOOKS, OLD, SMIRKS } from '../../data/dragonFormParts.js';
import { ELEMENTS } from '../../data/dragonElements.js';
import { IRIS_COLOURS } from '../../data/dragonIrisColours.js';
import { MANE_EYES } from '../../data/dragonManes.js';
import { KIND_LASHES, LASHES, LASHES_FROM } from '../../data/dragonLashes.js';
import { MATERIALS, SORTS, TINTS } from '../../data/dragonGrowths.js';
import { CAP_TINTS, mushroomOf } from '../../data/dragonMushrooms.js';
import { POINTS } from '../../data/dragonPoints.js';
import { isBeaked, SNOUTS } from '../../data/dragonSnouts.js';
import { KIND_TEETH, TEETH } from '../../data/dragonTeeth.js';
import { hatchlingOf, natureOf } from '../painted/body.js';
import { coloursOf, labOf, markColour, prepareColours, recolour, rgbOf } from '../painted/colours.js';
import { oldOf } from './ages.js';
import { muzzleOf } from './muzzle.js';
import { byAge } from './reshape.js';
import { inTurn } from './turns.js';
import { hasMarks, marksOf, unitOf } from '../painted/rig/marks.js';

const MILD = { slant: 0.4, fierce: 0.15, lid: 0.45, point: 0.3, low: 0.4, size: 1.07 }, TALL = -0.13, IRIS = 1.2; // so much of the slant, the frown, the heavy lid and the pointed corners its kind was built with is left, how much taller its eyes are, and how strong their colour is: it looks awake and kind
const HIDE_LIT = 0.9, HIDE_DARK = 0.85;
const RAINBOW = 0.15; // how strong its colours run along the body, as on mother-of-pearl
const CAP_KEPT = 0.4; // so much of its own colour a cap keeps where the hide is only calmed: browns would turn olive
const LIT = 1.16, DARK = 0.62; // of a colour, where it is lightest and at the root

/** -> { table: of coloursOf() or null, horns, wing, claws, hide: each { lit, dark }, colours 0..1, shade: how much darker its hide is in the shade, [red, green, blue], rainbow: 0..1, cap: of its mushroom { dark, light, under, wart } or null, sorted: of its leaves, ferns or crystals { lit, dark } or null: as its wings */
export function tintOf({ species, look }) {
    const table = coloursOf({ species, look })?.table ?? null;
    const own = (colour) => {
        const pixel = [...colour.map((value) => value * 255), 255];
        if (table) recolour(pixel, table);
        return pixel.slice(0, 3).map((value) => value / 255);
    };
    const seen = (part) => own(rgbOf((part === 'horns' && HORN_COLOURS[species]) || COLOURS[species][part]));
    const two = (part) => ({ lit: seen(part).map((value) => Math.min(1, value * LIT)), dark: seen(part).map((value) => value * DARK) });
    const hide = { lit: seen('body').map((value) => value * HIDE_LIT), dark: seen('shade').map((value) => value * HIDE_DARK) }; // as the skin round it, which has its folds painted on
    const body = seen('body'), shade = table ? seen('shade').map((value, i) => value / Math.max(0.05, body[i])) : null;
    return { table, horns: two('horns'), wing: two('wing'), claws: two('horns'), hide, shade, rainbow: look?.element === 'rainbow' ? RAINBOW : 0, cap: capOf({ species, look }, own), sorted: sortedOf(look) };
}

function sortedOf(look) {
    if (!SORTS.includes(look?.sort)) return null;
    const { tints } = MATERIALS[look.sort], tone = TINTS[Object.hasOwn(TINTS, look.sortTint ?? '') ? look.sortTint : tints[0]];
    return { lit: tone.map((value) => Math.min(1, value * LIT)), dark: tone.map((value) => value * DARK) };
}

function capOf(dragon, own) {
    const mushroom = mushroomOf(dragon), tint = dragon.look?.capTint, kept = dragon.look?.element || dragon.look?.style ? 0 : CAP_KEPT;
    if (!mushroom) return null;
    const { dark, light, under, wart = light, whole } = mushroom, tinted = Object.hasOwn(CAP_TINTS, tint ?? ''), [low, high] = tinted ? CAP_TINTS[tint] : [dark, light];
    return Object.fromEntries(Object.entries({ dark: low, light: high, under: tinted && whole ? high : under, wart }).map(([part, hex]) => { const plain = rgb(hex); return [part, own(plain).map((value, i) => value + (plain[i] - value) * kept)]; }));
}

/** Works its colours out in turns of their own, so that making its form takes no longer than one may. place: of turns.js. -> a promise */
export async function coloursReady(dragon, place) {
    await inTurn(() => prepareColours(dragon), place);
    await inTurn(() => { coloursOf(dragon); }, place);
}

const rgb = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255);
/** The patches all over its skin for the shader: their colour, how strong. */
export const patchesOf = (dragon) => { const { patches } = ELEMENTS[dragon?.look?.element] ?? {}; return patches ? [...rgb(patches), 0.72] : [0, 0, 0, 0]; };
const COATS = { tiger: { kind: 1, off: -0.27, least: 0.38 }, leopard: { kind: 2, off: -0.24, least: 0.38 }, fawn: { kind: 3, off: 0.19, most: 0.76 } }, NIGHT = 0.17, WARM = 0.8; // off: how much lighter or darker than its skin it is drawn, least, most: on a darker or lighter skin the other way round
/** The coat it wears all over for the shader (coated.js): { kind, tone: [red, green, blue, how light its skin is] }; kind 0: none */
export function coatOn({ species, look }) {
    const { kind = 0, off, least = 0, most = 1 } = COATS[coatOf(look)] ?? {};
    if (!kind) return { kind, tone: [0, 0, 0, 1] };
    const skin = rgbOf(COLOURS[species].body).map((value) => value * 255), { table } = coloursOf({ species, look }), pixel = [...skin, 255];
    recolour(pixel, table);
    const body = pixel.slice(0, 3).map((value) => value / 255), [deep, a, b] = labOf(body), turned = deep < least || deep > most;
    return { kind, tone: [...rgbOf([Math.max(NIGHT, deep + (turned ? -off : off)), a * WARM, b * WARM]).map((value) => Math.min(1, Math.max(0, value))), 0.3 * body[0] + 0.59 * body[1] + 0.11 * body[2]] };
}
/** Its markings for the shader, laid on from the side: { form, count, places, colour, bright, at: the thigh, unit: heights } or null. */
export function marksOn({ species, look }, rig) {
    if (!hasMarks(look) || coatOf(look)) return null;
    const { colour, bright } = markColour(species, coloursOf({ species, look })), { form, side } = marksOf(look, colour, bright), points = POINTS[species], eye = rig.grow.anchor ?? rig.sockets.eyeL.at, scale = eye[1] / (0.925 - points.stand.eye[1]), { haunch, eye: seen } = points.stand;
    return { form, ...side, colour, bright, at: [eye[0] + (haunch[0] - seen[0]) * scale, eye[1] - (haunch[1] - seen[1]) * scale], unit: unitOf(points) * scale };
}

const vivid = (colour) => { const grey = 0.3 * colour[0] + 0.59 * colour[1] + 0.11 * colour[2]; return colour.map((value) => Math.min(1, Math.max(0, grey + (value - grey) * IRIS))); };
const lashesOf = (name, growth) => { const own = LASHES[name] ?? null; return growth >= LASHES_FROM || !own ? own : own.kind === LASHES.short.kind ? LASHES.short : null; };
/** How its mouth ends: as it is by nature. */
export const smirkOf = (dragon) => SMIRKS[natureOf(dragon)] ?? SMIRKS.calm;
const EYES = { size: 1, slant: 0, fierce: 0, lid: 0, lash: 1, thin: 1, brow: 0, blush: 0, low: 0, point: 0, high: 0, heavy: 0, wide: 1, lashes: null, iris: [0.86, 0.6, 0.33] };
/** Very large eyes would take up the whole face: what goes beyond the first counts only so much. */
const roomFor = (size, [most, share] = [1.2, 0.35]) => (size > most ? most + (size - most) * share : size);
/** rig: of its form -> as eyesOf(): the eyes of this dragon */
export const eyesFor = (rig, { species, look }, growth) => eyesOf({ ...EYES, lashes: KIND_LASHES[species], ...rig.eye }, look, growth);
const AT_EASE = 0.16; // so far every upper lid comes down at least: with white all round its iris it would stare
const LID_MOST = [0.22, 0.35]; // and what goes beyond the first counts only so much: heavy lids on an old one would look annoyed
/** Its eyes: those of its kind, larger while it is young, with the shape and the iris it has of its own. */
export function eyesOf(built, look, growth = 1) {
    const eye = { ...built, ...Object.fromEntries(Object.entries(MILD).map(([line, share]) => [line, (built[line] ?? 0) * share])), high: (built.high ?? 0) + TALL, ...(built.iris && { iris: vivid(built.iris) }) };
    const aged = (line) => byAge(AGES[line], growth) + (OLD[line] ?? 0) * oldOf(growth), shape = Object.hasOwn(EYE_SHAPES, look?.eyes ?? '') ? LOOKS[look.eyes] : {}, iris = IRIS_COLOURS[look?.iris], round = Object.hasOwn(MANE_EYES, look?.iris ?? '') ? MANE_EYES[look.iris] : null;
    const own = { ...eye, ...Object.fromEntries(Object.entries(shape).map(([key, value]) => [key, (eye[key] ?? 0) + value])), lashes: lashesOf(look?.lashes ?? eye.lashes, growth), ...(iris && { iris: rgb(iris.low) }), ...(round && { iris: rgb(round) }) };
    return { ...own, size: roomFor(own.size * (1 + aged('eye'))), lid: Math.max(AT_EASE, roomFor(own.lid + aged('lid'), LID_MOST)), wide: aged('brow'), ...Object.fromEntries(['browLong', 'hollows', 'skin'].map((line) => [line, aged(line)])), grey: OLD.grey * oldOf(growth) }; // the fewer lines the younger
}
const BRIDGE = 0.06; // how high a beak is over its lips where it begins, heights
/** For the shader: the horn of its beak, its colour that of its horns, warmer; where it lies. */
export function beakOf({ look }, rig, surface, { horns }) {
    if (!isBeaked(look)) return { beakTone: { value: [0, 0, 0, 0] }, beakAt: { value: [9, 10, 0, 1] } };
    const { from, long, lip } = muzzleOf(rig, surface), warm = [0.84, 0.76, 0.6];
    return { beakTone: { value: [...horns.lit.map((value, i) => value * 0.45 + warm[i] * 0.55), 1] }, beakAt: { value: [from + SNOUTS[look.snout].form.beak * long, from + long, lip, BRIDGE] } };
}
/** For the shader: which of its teeth are seen while its mouth is shut. */
const MILK = 0.6; // so much shorter are the teeth of a hatchling that lie over its lip
export const outOf = ({ species, look }, growth = 1) => { const { every, first = 0, long = 0, low = 0 } = teethBy(look, species).out ?? { every: 0 }, cut = 1 - MILK * hatchlingOf(growth); return [every, first, long * cut, low * cut]; };
const teethBy = (look, species) => isBeaked(look) ? TEETH.none : TEETH[look?.teeth] ?? TEETH[KIND_TEETH[species]] ?? TEETH.hunter;
/** For the shader: the teeth it has of its own, or those of its kind. */
export function teethOf({ species, look } = {}) {
    const { wide, front, back, blunt, gap = 0, uneven = 0, big = { at: -1, long: 0, blunt: 1 }, low, shift = 0 } = teethBy(look, species);
    return [[wide, front, back, blunt], [gap, uneven, big.at, big.long], [big.blunt, low, shift, 0]];
}
/** For the shader. lashes: one of data/dragonLashes.js or null */
export const lashUniforms = (lashes) => ({ lashKind: { value: lashes?.kind ?? 0 }, lashes: { value: lashes ? [lashes.many, ...lashes.long, lashes.lean] : [1, 0, 0, 0] }, lashFrom: { value: lashes?.from ?? 0 } });
