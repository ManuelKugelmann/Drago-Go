// What grows on the head of a dragon as two small pictures for every way it is seen, one behind the head and one on it, with the nets that carry them (as worn.js does for what is worn).
import { GROWN } from '../../../data/dragonHeads.js';
import { SKULLS } from '../../../data/dragonSkulls.js';
import { NAPES } from '../../../data/dragonBare.js';
import { COLOURS } from '../../../data/dragonColours.js';
import { createShelf } from '../../../shelf.js';
import { coloursOf, labOf, recolour, rgbOf } from '../colours.js';
import { netOver } from '../morph.js';
import { fitOf, hornsOf } from '../worn.js';
import { grow } from './grow.js';
import { growsOn, headOf, TURNED } from './place.js';

// cell: px of a side of the painting, ink: px of its outline, sharp: px of these pictures per px of it
const PAINTED = { side: { cell: 448, ink: 2.15, sharp: 1.5 }, view: { cell: 320, ink: 1.8, sharp: 1.5 }, quarter: { cell: 448, ink: 5.2, sharp: 0.8 } };
export const paintedIn = (picture) => (picture === 'quarter' ? PAINTED.quarter : TURNED.includes(picture) ? PAINTED.view : PAINTED.side);
const ROOM = { left: 0.95, right: 0.75, up: 0.95, down: 0.4, nape: 0.85 }; // round the line of the skull, chords; nape: down, from behind
const AGES = 4; // so many steps from young to grown
const YOUNG = 0.3;

/** The name of what grows on this dragon's head instead of its painted horns (GROWN), null: nothing. */
export const grownOn = ({ species, look }) => (growsOn(species, hornsOf(look)) ? hornsOf(look) : null);

/** -> (a colour of the painting, OKLab) => how it is seen on this dragon: [red, green, blue], 0..255 */
export function seenOn(dragon) {
    const colours = coloursOf(dragon);
    return (lab) => { const pixel = [...rgbOf(lab).map((v) => v * 255), 255]; if (colours) recolour(pixel, colours.table); return pixel.slice(0, 3); };
}

/** The tones of something matt that was painted in this colour, darker at the root and worn pale at the tip. */
export function tonesFrom(colour, seen, full = false) {
    const [light, a, b] = labOf(seen(colour).map((v) => v / 255)), keeps = full ? 1.15 : 0.7, aged = full ? 0 : 1, tone = (l, share, warm) => rgbOf([Math.min(0.92, Math.max(0.2, l)), a * share * keeps, b * share * keeps + warm * aged]).map((v) => v * 255);
    return { root: tone(light - 0.2, 0.8, 0.008), dark: tone(light - 0.13, 0.9, 0.004), horn: tone(light, 1, 0.004), light: tone(light + 0.2, full ? 0.65 : 0.45, 0.026) };
}

/** The colours of the parts, from those this dragon has: its own horn colour, but matt, darker at the root and worn pale at the tip. full: as strong as its horns were painted, and not yellowed. picture: from behind the skin may have another colour. */
export function tonesOf(dragon, full, picture) {
    const own = COLOURS[dragon.species], nape = NAPES[dragon.species]?.[picture], seen = seenOn(dragon), tones = tonesFrom(own.horns, seen, full);
    const skin = seen(nape ?? own.body), shade = seen(nape ? nape.map((v, k) => v + (own.shade[k] - own.body[k]) * 0.6) : own.shade);
    return { ...tones, skin, shade, root: tones.root.map((v, k) => v * 0.65 + shade[k] * 0.35) };
}

const pictures = createShelf(24);

function layerOf(dragon, name, picture, behind, age) {
    const grown = GROWN[name], key = [dragon.species, name, dragon.look.element, dragon.look.style, picture, behind, age].join(' ');
    return pictures.get(key, () => {
        const head = headOf(dragon.species, picture), xs = head.line.map(([x]) => x), ys = head.line.map(([, y]) => y), { wide } = head, { ink, sharp } = paintedIn(picture);
        const left = Math.min(...xs) - ROOM.left * wide, top = Math.max(picture === 'quarter' ? -Infinity : 0, Math.min(...ys) - ROOM.up * wide), right = Math.max(...xs) + ROOM.right * wide, bottom = Math.max(...ys) + (picture === 'back' || picture === 'halfBack' ? ROOM.nape : ROOM.down) * wide;
        const canvas = document.createElement('canvas');
        canvas.width = Math.ceil((right - left) * sharp);
        canvas.height = Math.ceil((bottom - top) * sharp);
        const ctx = canvas.getContext('2d');
        ctx.scale(sharp, sharp);
        ctx.translate(-left, -top);
        return grow(ctx, head, grown, behind, tonesOf(dragon, grown.full, picture), ink, age) ? { image: canvas, box: [left, top, right, bottom] } : null;
    });
}

/** How a head carries a small picture drawn for it. box: where that lies, px of the painting. -> { uv, triangles, points: shares of the picture }. Sitting or lying it is the head it has when it stands, only turned: what was drawn for 'stand' goes along. */
export function carriedBy(species, picture, box) {
    const [left, top, right, bottom] = box, { shares, triangles } = netOver(box), own = picture === 'quarter' || TURNED.includes(picture) || !SKULLS[species][picture], fit = own ? (at) => at : fitOf(headOf(species, 'stand').line, headOf(species, picture).line), side = paintedIn(picture).cell;
    return { uv: Float32Array.from(shares.flat()), triangles, points: shares.map(([u, v]) => fit([left + u * (right - left), top + v * (bottom - top)]).map((at) => at / side)) };
}

/** growth: 0..1. -> [{ behind, on(picture) }] like dressingOf in sheets.js, picture: a cell of the sheet or a view */
export function layersOn(dragon, growth = YOUNG) {
    const name = grownOn(dragon), age = Math.round(Math.max(0, (growth - YOUNG) / (1 - YOUNG)) * AGES) / AGES;
    return [true, false].map((behind) => ({ behind, grows: false, on(picture) {
        const layer = layerOf(dragon, name, picture === 'quarter' || TURNED.includes(picture) ? picture : 'stand', behind, age);
        return layer && { image: layer.image, ...carriedBy(dragon.species, picture, layer.box) };
    } }));
}
