// What the iris and the pupil of a dragon as a 3D form are like, as animals have them (dragon.look.pupils, irisSize, pupilSize, or by their kind).
import { IRIS_COLOURS } from './dragonIrisColours.js';

/** [half its width, half its height in a middling iris, how round it is: 2 an ellipse, below that pointed at its ends, above that a slot with soft corners] */
export const PUPILS = { round: [0.5, 0.52, 2], oval: [0.39, 0.62, 2], slit: [0.31, 0.72, 1.75] }; // round: birds, and most dragons; oval: a cat at dusk; slit: a cat at noon, soft, for some, over a smile. Bars and diamonds look cold
/** Half the width of the iris, in halves of an eye. Full: no white is seen, as with animals. */
export const IRIS_SIZES = { small: 0.74, middle: 0.86, large: 1.02, full: 1.28 };
export const PUPIL_SIZES = { small: 0.78, middle: 1, large: 1.3 };

/** [pupil, iris, how large its pupil is] */
export const KIND_IRISES = { // who is not named here has round ones
    schneeflitz: ['round', 'middle', 'large'], zapfenzahn: ['oval', 'large', 'middle'], glitzerfirn: ['round', 'middle', 'large'], frostling: ['round', 'middle', 'middle'],
    sandschnauz: ['slit', 'full', 'middle'], kaktuskralle: ['round', 'large', 'middle'], duenenhuepfer: ['round', 'large', 'large'], sonnenschuppe: ['round', 'large', 'middle'],
    moosruecken: ['round', 'large', 'large'], blattwedel: ['round', 'large', 'large'], pilzhuetchen: ['round', 'middle', 'large'], farnfluegel: ['oval', 'large', 'large'],
    plitschling: ['round', 'full', 'large'], wellenwusel: ['round', 'middle', 'large'], perlenauge: ['round', 'middle', 'middle'], seerosenschweif: ['round', 'middle', 'middle'],
    funkenfloh: ['round', 'large', 'middle'], flackerschweif: ['slit', 'middle', 'large'], glutnase: ['slit', 'large', 'middle'], kohlebauch: ['oval', 'middle', 'large'],
    kieselkopf: ['round', 'full', 'middle'], felsenpurzel: ['round', 'middle', 'middle'], gipfelgucker: ['round', 'large', 'large'], echohorn: ['round', 'large', 'large'],
    skystorm: ['slit', 'large', 'middle'], skymoon: ['round', 'large', 'large'], skystars: ['round', 'middle', 'large'], skyrainbow: ['round', 'middle', 'large'],
};

/** A light iris (dragonIrisColours.js) has an oval pupil. -> { iris: half its width, in halves of an eye, pupil: [half its width, half its height, how round] } */
export function irisOf({ species, look } = {}) {
    const [shape, iris, size] = KIND_IRISES[species] ?? ['round', 'middle', 'middle'], [wide, high, round] = PUPILS[look?.pupils] ?? PUPILS[Object.hasOwn(IRIS_COLOURS, look?.iris ?? '') ? 'oval' : shape], much = PUPIL_SIZES[look?.pupilSize] ?? PUPIL_SIZES[size];
    return { iris: IRIS_SIZES[look?.irisSize] ?? IRIS_SIZES[iris], pupil: [wide * much, Math.min(0.8, high * much), round] };
}
