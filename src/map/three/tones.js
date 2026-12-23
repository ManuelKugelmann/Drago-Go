// The tones of the plants on the 3D map. One painting serves hundreds of them, so each gets a green of its own, and those that stand
// together lean the same way; some flowers come in several colours. Pure numbers for the shaders (view/solid/plant-materials.js):
// greens are factors on what is painted, petals are colours.

/** From the yellow side to the blue one. */
export const GREENS = [[1.06, 1.03, 0.78], [1.00, 1.01, 0.92], [0.91, 0.97, 0.98], [0.79, 0.91, 1.00]];
/** How much of a tone belongs to the place, the rest is the plant's own; and how much lighter or darker one is than another. */
export const TOGETHER = 0.55, LIGHTER = 0.09;
/** Here and there a copper beech stands among the broad trees. */
export const COPPER = { tone: [1.12, 0.50, 0.66], oneIn: 45 };
/** What blooms in more than one colour: white, rose, yellow and mauve bushes; blue, violet, white and rose bells. */
export const PETALS = {
    roses: [[0.98, 0.95, 0.90], [0.93, 0.66, 0.70], [0.96, 0.84, 0.50], [0.78, 0.64, 0.86]],
    bells: [[0.45, 0.58, 0.92], [0.64, 0.50, 0.86], [0.95, 0.95, 0.98], [0.90, 0.62, 0.74]]
};
