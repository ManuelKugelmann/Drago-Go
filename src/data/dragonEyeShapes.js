// The shape of a dragon's eyes (dragon.look.eyes, src/dragons/painted/). Numbers only, they come on top of its mood.
// lid: how far the upper lid is down (0..1); slant: its inner end lower (above 0: bold) or higher (gentle); brow: raised or lowered. overLight: over a light iris with an upright pupil (dragonIrisColours.js) lid and slant are only so much: a slit under a low brow would look sinister.
/** Without a shape of its own: as painted the whole round eye is open, which looks silly; a lid that cuts into it and a brow with a line look awake and clever. */
export const AWAKE = { lid: 0.19, slant: 0.55, brow: -0.15, overLight: 0.6 };

export const EYE_SHAPES = {
    bold: { lid: 0.2, slant: 1.15, brow: -0.5, overLight: 0.35 },
    dreamy: { lid: 0.34, slant: -0.35, brow: 0.4 },
    gentle: { lid: 0.17, slant: -1, brow: 0.2 },
    almond: { lid: 0.24, slant: 0.85, brow: 0.1, overLight: 0.6 },
    narrow: { lid: 0.38, slant: 0.4, brow: -0.25, overLight: 0.5 },
    drooping: { lid: 0.24, slant: -1.7, brow: 0.35 },
    slanted: { lid: 0.18, slant: 1.7, brow: 0.05, overLight: 0.5 },
    heavy: { lid: 0.42, slant: 0.1, brow: 0.55, overLight: 0.6 },
};
