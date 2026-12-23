// The shape of a dragon's eyes (dragon.look.eyes, src/dragons/painted/): as painted they are large and round. Numbers only, they come on top of its mood.
// lid: how far the upper lid is down (0..1); slant: its inner end lower (above 0: bold) or higher (gentle); brow: raised or lowered.
export const EYE_SHAPES = {
    bold: { lid: 0.2, slant: 1.15, brow: -0.5 },
    dreamy: { lid: 0.34, slant: -0.35, brow: 0.4 },
    gentle: { lid: 0.17, slant: -1, brow: 0.2 },
};
