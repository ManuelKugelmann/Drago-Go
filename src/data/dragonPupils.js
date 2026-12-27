// What the iris and the pupil of a dragon as a 3D form are like, as animals have them (dragon.look.pupils, irisSize, pupilSize, or by their kind).
import { IRIS_COLOURS } from './dragonIrisColours.js';

/** [half its width, half its height in a middling iris, how round it is: 2 an ellipse, below that pointed at its ends, above that a slot with soft corners] */
export const PUPILS = { round: [0.5, 0.52, 2], slit: [0.27, 0.74, 1.55], slot: [0.68, 0.32, 3.2], diamond: [0.46, 0.68, 1.3] }; // round: birds; slit: foxes, cats, geckos; slot: goats, deer, frogs; diamond: snakes, rays
/** Half the width of the iris, in halves of an eye. Full: no white is seen, as with animals. */
export const IRIS_SIZES = { small: 0.74, middle: 0.86, large: 1.02, full: 1.28 };
export const PUPIL_SIZES = { small: 0.78, middle: 1, large: 1.3 };

/** [pupil, iris, how large its pupil is] */
export const KIND_IRISES = {
    schneeflitz: ['round', 'middle', 'large'], zapfenzahn: ['slit', 'full', 'middle'], glitzerfirn: ['diamond', 'small', 'middle'], frostling: ['round', 'middle', 'middle'],
    sandschnauz: ['slit', 'full', 'small'], kaktuskralle: ['diamond', 'full', 'small'], duenenhuepfer: ['round', 'large', 'large'], sonnenschuppe: ['slit', 'full', 'middle'],
    moosruecken: ['round', 'large', 'small'], blattwedel: ['slot', 'large', 'middle'], pilzhuetchen: ['round', 'middle', 'large'], farnfluegel: ['slit', 'full', 'middle'],
    plitschling: ['round', 'full', 'large'], wellenwusel: ['slot', 'middle', 'middle'], perlenauge: ['diamond', 'small', 'middle'], seerosenschweif: ['round', 'small', 'small'],
    funkenfloh: ['round', 'large', 'middle'], flackerschweif: ['slit', 'middle', 'middle'], glutnase: ['slit', 'full', 'middle'], kohlebauch: ['diamond', 'middle', 'middle'],
    kieselkopf: ['round', 'full', 'small'], felsenpurzel: ['round', 'small', 'small'], gipfelgucker: ['slot', 'large', 'small'], echohorn: ['slot', 'large', 'middle'],
    skystorm: ['slit', 'full', 'small'], skymoon: ['round', 'large', 'large'], skystars: ['diamond', 'middle', 'large'], skyrainbow: ['round', 'middle', 'middle'],
};

/** A light iris (dragonIrisColours.js) has an upright pupil. -> { iris: half its width, in halves of an eye, pupil: [half its width, half its height, how round] } */
export function irisOf({ species, look } = {}) {
    const [shape, iris, size] = KIND_IRISES[species] ?? ['round', 'middle', 'middle'], [wide, high, round] = PUPILS[look?.pupils] ?? PUPILS[Object.hasOwn(IRIS_COLOURS, look?.iris ?? '') ? 'slit' : shape], much = PUPIL_SIZES[look?.pupilSize] ?? PUPIL_SIZES[size];
    return { iris: IRIS_SIZES[look?.irisSize] ?? IRIS_SIZES[iris], pupil: [wide * much, Math.min(0.8, high * much), round] };
}
