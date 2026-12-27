// The teeth of dragons as 3D forms (dragon.look.teeth, src/dragons/form/shade.js), each after an animal and what that eats. Seen while a mouth is open, and of some one pair while it is shut: the corner teeth or the two in front.
// wide: of one tooth, 1 is a tenth of the way from the middle of the lips to their corner; front, back: how long the first and the last ones are, 1: as long as there is room for; blunt: 1 a triangle, 2 round like a pea, 6 nearly square;
// gap: a share of its width; uneven: how much the lengths differ; big: { at: the how manieth from the middle, long, blunt } the pair that is larger; low: how long the lower ones are against the upper ones; out: { every: how manieth of them, first: beginning with that one, long, low: how far the upper and the lower ones lie over the lips of a mouth that is shut, heights }; shift: the lower ones stand between the upper ones, 0.5: right in the middle
export const TEETH = {
    none: { wide: 1, front: 0, back: 0, blunt: 2, low: 1 }, // a tortoise: two bare ridges
    small: { wide: 0.7, front: 0.26, back: 0.2, blunt: 2.2, gap: 0.05, low: 0.9 }, // a gecko
    flat: { wide: 1.5, front: 0.4, back: 0.34, blunt: 5, gap: 0.06, low: 1 }, // a deer, it chews leaves
    gnaw: { wide: 1.7, front: 0, back: 0.24, blunt: 4, gap: 0.08, big: { at: 0, long: 0.72, blunt: 5 }, low: 0.75, out: { every: 99, first: 0, long: 0.015 } }, // a hare
    hunter: { wide: 1.25, front: 0.32, back: 0.36, blunt: 1.9, gap: 0.04, big: { at: 2, long: 0.74, blunt: 1.5 }, low: 0.85 }, // a fox
    fangs: { wide: 1.1, front: 0.16, back: 0.14, blunt: 2.4, gap: 0.05, big: { at: 2, long: 0.78, blunt: 1.4 }, low: 0.6, out: { every: 99, first: 2, long: 0.015 } }, // a bat, a cat
    fish: { wide: 0.95, front: 0.42, back: 0.3, blunt: 1.25, gap: 0.03, low: 0.9, shift: 0.5 }, // a pike
    tusks: { wide: 1.6, front: 0.3, back: 0.34, blunt: 1.9, gap: 0.04, big: { at: 2, long: 0.6, blunt: 1.6 }, low: 0.9, out: { every: 99, first: 3, long: 0, low: 0.02 } }, // a wild boar: one from below on each side
    gator: { wide: 1.5, front: 0.62, back: 0.5, blunt: 1.45, gap: 0.26, uneven: 0.3, big: { at: 2, long: 0.98, blunt: 1.5 }, low: 0.95, shift: 0.5, out: { every: 99, first: 2, long: 0.017 } }, // an alligator
};

/** By what each painted kind eats: leaves, moss and roots, insects, fish .. */
export const KIND_TEETH = {
    frostling: 'hunter', schneeflitz: 'fangs', zapfenzahn: 'gator', glitzerfirn: 'flat',
    sandschnauz: 'hunter', duenenhuepfer: 'gnaw', sonnenschuppe: 'small', kaktuskralle: 'none',
    moosruecken: 'flat', blattwedel: 'flat', pilzhuetchen: 'none', farnfluegel: 'small',
    plitschling: 'small', wellenwusel: 'fish', perlenauge: 'none', seerosenschweif: 'fish',
    glutnase: 'gator', funkenfloh: 'gnaw', kohlebauch: 'tusks', flackerschweif: 'hunter',
    kieselkopf: 'flat', gipfelgucker: 'flat', felsenpurzel: 'tusks', echohorn: 'fangs',
};
