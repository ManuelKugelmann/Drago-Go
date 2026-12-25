// The colour of a contour: a deep tone of the thing's own colour, so that what a game draws sits in a painted place without a black rim. Pure.
const DUSK = [43, 34, 48]; // where shadows go in the paintings: dark, a little violet, never black

/** colour: '#rrggbb'. deep: 0 the colour itself .. 1 dusk. -> '#rrggbb' */
export function lineTone(colour, deep = 0.5) {
    const own = [1, 3, 5].map((at) => Number.parseInt(colour.slice(at, at + 2), 16));
    return `#${own.map((value, i) => Math.round(value + (DUSK[i] - value) * deep).toString(16).padStart(2, '0')).join('')}`;
}

const GREY = [0.213, 0.715, 0.072];
/** The same colour, as bright, with so much of its colour. colour: '#rrggbb', share: 0 grey .. 1 as it is. -> '#rrggbb' */
export function calmTone(colour, share) {
    const own = [1, 3, 5].map((at) => Number.parseInt(colour.slice(at, at + 2), 16)), grey = own.reduce((sum, value, i) => sum + value * GREY[i], 0);
    return `#${own.map((value) => Math.round(grey + (value - grey) * share).toString(16).padStart(2, '0')).join('')}`;
}
