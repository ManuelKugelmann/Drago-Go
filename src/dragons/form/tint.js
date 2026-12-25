// The colours of one dragon on its 3D form: the same table as on its painting (painted/colours.js), so one painting on the net serves every colour. Pure.
import { COLOURS } from '../../data/dragonColours.js';
import { EYE_SHAPES } from '../../data/dragonEyeShapes.js';
import { LOOKS } from '../../data/dragonFormParts.js';
import { IRIS_COLOURS } from '../../data/dragonIrisColours.js';
import { POINTS } from '../../data/dragonPoints.js';
import { coloursOf, markColour, recolour, rgbOf } from '../painted/colours.js';
import { hasMarks, marksOf, unitOf } from '../painted/rig/marks.js';

const LIT = 1.16, DARK = 0.62; // of a colour, where it is lightest and at the root

/** -> { table: of coloursOf() or null, horns, wing, claws, hide: each { lit, dark }, colours 0..1 } */
export function tintOf({ species, look }) {
    const table = coloursOf({ species, look })?.table ?? null;
    const two = (part, light = LIT) => {
        const pixel = [...rgbOf(COLOURS[species][part]).map((value) => value * 255), 255];
        if (table) recolour(pixel, table);
        const seen = pixel.slice(0, 3).map((value) => value / 255);
        return { lit: seen.map((value) => Math.min(1, value * light)), dark: seen.map((value) => value * DARK) };
    };
    return { table, horns: two('horns'), wing: two('wing'), claws: two('horns'), hide: two('body', 0.97) };
}

/** Its markings for the shader, laid on from the side: { form, count, places, colour, bright, at: the thigh, unit: heights } or null. */
export function marksOn({ species, look }, rig) {
    if (!hasMarks(look)) return null;
    const { colour, bright } = markColour(species, coloursOf({ species, look })), { form, side } = marksOf(look, colour, bright), points = POINTS[species], eye = rig.sockets.eyeL.at, scale = eye[1] / (0.925 - points.stand.eye[1]), { haunch, eye: seen } = points.stand;
    return { form, ...side, colour, bright, at: [eye[0] + (haunch[0] - seen[0]) * scale, eye[1] - (haunch[1] - seen[1]) * scale], unit: unitOf(points) * scale };
}

const rgb = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255);
/** Its eyes: those of its kind with the shape and the iris it has of its own. */
export function eyesOf(eye, look) {
    const shape = Object.hasOwn(EYE_SHAPES, look?.eyes ?? '') ? LOOKS[look.eyes] : {}, iris = IRIS_COLOURS[look?.iris];
    return { ...eye, ...Object.fromEntries(Object.entries(shape).map(([key, value]) => [key, (eye[key] ?? 0) + value])), ...(iris && { iris: rgb(iris.low), slit: 1 }) };
}
