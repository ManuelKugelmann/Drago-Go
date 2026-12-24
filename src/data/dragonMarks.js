// Markings on the skin of a dragon (dragon.look.marks). They lie on the body only, never on belly, horns, wings, eyes or outlines, and take a colour the dragon has already.
// side, back: places [x to the right, y up, size, turn in degrees], from the middle of the thigh or, seen from behind, of the back; 1 is as far as from the thigh to the neck of the standing dragon.
// form: 'round', 'heart', 'star', 'flake', 'ring' (a broken ring, as on a leopard) or 'stripe' (a long drop, as long as its size, upright).
export const MARKS = {
    dapples: { form: 'round',
        side: [[-0.12, 0.2, 0.15], [0.16, -0.06, 0.11], [-0.38, 0.02, 0.1], [0.06, 0.5, 0.1], [-0.6, -0.16, 0.08], [0.34, 0.24, 0.07], [-0.16, -0.22, 0.08], [0.28, 0.72, 0.07]],
        back: [[-0.22, 0.2, 0.14], [0.2, 0.32, 0.12], [0.02, -0.12, 0.12], [-0.34, -0.2, 0.09], [0.36, -0.06, 0.09], [-0.02, 0.5, 0.08], [0.2, -0.36, 0.08]] },
    stripes: { form: 'stripe',
        side: [[-0.66, -0.06, 0.2, 50], [-0.42, 0.14, 0.26, 35], [-0.18, 0.36, 0.3, 25], [0.04, 0.6, 0.28, 20], [0.0, -0.1, 0.22, 70], [-0.06, -0.3, 0.18, 75]],
        back: [[-0.36, 0.3, 0.26, 75], [0.36, 0.3, 0.26, -75], [-0.4, 0, 0.28, 75], [0.4, 0, 0.28, -75], [-0.34, -0.3, 0.22, 75], [0.34, -0.3, 0.22, -75]] },
    rosettes: { form: 'ring',
        side: [[-0.1, 0.2, 0.17], [0.18, -0.06, 0.14], [-0.4, 0.02, 0.13], [0.1, 0.5, 0.13], [-0.64, -0.16, 0.1], [0.38, 0.24, 0.1], [-0.16, -0.18, 0.12], [0.3, 0.74, 0.09]],
        back: [[-0.24, 0.2, 0.17], [0.2, 0.34, 0.15], [0.04, -0.08, 0.16], [-0.36, -0.2, 0.12], [0.38, -0.02, 0.12], [-0.08, 0.54, 0.11], [0.22, -0.36, 0.12]] },
    heart: { form: 'heart', side: [[-0.03, -0.02, 0.2]], back: [[0, 0.06, 0.28]] },
    star: { form: 'star', side: [[-0.16, 0.04, 0.27]], back: [[0, 0.06, 0.3]] },
    snowflake: { form: 'flake', side: [[-0.14, 0.06, 0.27]], back: [[0, 0.06, 0.32]] },
};

/** What would lie over a pattern the kind was painted with, or under its moss. */
const UNFIT = { sandschnauz: ['stripes'], flackerschweif: ['stripes'], pilzhuetchen: ['dapples', 'rosettes'], moosruecken: ['dapples', 'rosettes', 'star'] };

/** These markings are for some kinds only. */
const ONLY = { snowflake: ['frostling', 'schneeflitz', 'zapfenzahn', 'glitzerfirn'] };

/** The markings that suit a dragon of this species. */
export const marksFor = (species) => Object.keys(MARKS).filter((name) => !UNFIT[species]?.includes(name) && (ONLY[name]?.includes(species) ?? true));
