// Markings on the skin of a dragon (dragon.look.marks). They lie on the body only, never on belly, horns, wings, eyes or outlines, and take a colour the dragon has already.
// side, back: places [x to the right, y up, size, turn in degrees], from the middle of the thigh or, seen from behind, of the back; 1 is as far as from the thigh to the neck of the standing dragon.
// form: 'round', 'heart', 'star', 'flake', 'ring' (a broken ring, as on a leopard) or 'stripe' (a long drop, as long as its size, upright).
const DAPPLES = { form: 'round',
    side: [[-0.12, 0.2, 0.15], [0.16, -0.06, 0.11], [-0.38, 0.02, 0.1], [0.06, 0.5, 0.1], [-0.6, -0.16, 0.08], [0.34, 0.24, 0.07], [-0.16, -0.22, 0.08], [0.28, 0.72, 0.07]],
    back: [[-0.22, 0.2, 0.14], [0.2, 0.32, 0.12], [0.02, -0.12, 0.12], [-0.34, -0.2, 0.09], [0.36, -0.06, 0.09], [-0.02, 0.5, 0.08], [0.2, -0.36, 0.08]] };
const STRIPES = { form: 'stripe',
    side: [[-0.66, -0.06, 0.2, 50], [-0.42, 0.14, 0.26, 35], [-0.18, 0.36, 0.3, 25], [0.04, 0.6, 0.28, 20], [0.0, -0.1, 0.22, 70], [-0.06, -0.3, 0.18, 75]],
    back: [[-0.36, 0.3, 0.26, 75], [0.36, 0.3, 0.26, -75], [-0.4, 0, 0.28, 75], [0.4, 0, 0.28, -75], [-0.34, -0.3, 0.22, 75], [0.34, -0.3, 0.22, -75]] };
const ROSETTES = { form: 'ring',
    side: [[-0.1, 0.2, 0.17], [0.18, -0.06, 0.14], [-0.4, 0.02, 0.13], [0.1, 0.5, 0.13], [-0.64, -0.16, 0.1], [0.38, 0.24, 0.1], [-0.16, -0.18, 0.12], [0.3, 0.74, 0.09]],
    back: [[-0.24, 0.2, 0.17], [0.2, 0.34, 0.15], [0.04, -0.08, 0.16], [-0.36, -0.2, 0.12], [0.38, -0.02, 0.12], [-0.08, 0.54, 0.11], [0.22, -0.36, 0.12]] };
// coat: as an animal wears it, all over the 3D form (src/dragons/form/coated.js); a painting shows only what lies at those places. Of the others that are no single picture none is born any more:
// under a wing they were hardly seen (owner, 30 Dec 2026: "Tigerflitz should have stripes"); who has them keeps them.
export const MARKS = {
    fawn: { ...DAPPLES, coat: 'fawn' }, tiger: { ...STRIPES, coat: 'tiger' }, leopard: { ...ROSETTES, coat: 'leopard' },
    dapples: DAPPLES, stripes: STRIPES, rosettes: ROSETTES,
    heart: { form: 'heart', side: [[-0.14, 0, 0.22]], back: [[0, 0.06, 0.28]] },
    star: { form: 'star', side: [[-0.16, 0.04, 0.27]], back: [[0, 0.06, 0.3]] },
    snowflake: { form: 'flake', side: [[-0.14, 0.06, 0.27]], back: [[0, 0.06, 0.32]] },
};

/** What would lie over a pattern the kind was painted with, or under its moss; spots are lost in thick fur and among feathers. */
const UNFIT = { schneeflitz: ['fawn', 'leopard'], glitzerfirn: ['fawn', 'leopard'], sandschnauz: ['tiger'], flackerschweif: ['tiger'], pilzhuetchen: ['fawn', 'leopard'], moosruecken: ['fawn', 'leopard', 'star'] };
const BORN_NO_MORE = ['dapples', 'stripes', 'rosettes'];

/** These markings are for some kinds only. */
const ONLY = { snowflake: ['frostling', 'schneeflitz', 'zapfenzahn', 'glitzerfirn'] };

/** The coat of the look of a dragon: its name, or undefined. */
export const coatOf = (look) => (Object.hasOwn(MARKS, look?.marks ?? '') ? MARKS[look.marks].coat : undefined);

/** The markings a dragon of this species may be born with. */
export const marksFor = (species) => Object.keys(MARKS).filter((name) => !BORN_NO_MORE.includes(name) && !UNFIT[species]?.includes(name) && (ONLY[name]?.includes(species) ?? true));
