// The tongues of dragons as 3D forms (dragon.look.tongue, src/dragons/form/tongue.js), each after an animal.
// long: how far it comes out, lengths of its lips; wide: against the one the workshop laid there; from: where it begins to get narrower, 0 its root, 1 its tip; full, round: how it does that, 1 and 1 straight to a point, 2 and 2 as a circle, more and more
// a square; fork: how much of it is split; tastes: it flicks out and in through shut lips instead of licking them; tint: its colour
const ROSE = [0.88, 0.47, 0.47], PALE = [0.92, 0.6, 0.56], DUSK = [0.58, 0.39, 0.49], SLATE = [0.43, 0.34, 0.44];
export const TONGUES = {
    round: { long: 0.62, wide: 1.2, from: 0.5, full: 2, round: 2, tint: ROSE }, // a dog
    broad: { long: 0.5, wide: 1.3, from: 0.55, full: 3, round: 2.4, tint: PALE }, // a cow
    lancet: { long: 0.75, wide: 1.1, from: 0.3, full: 1.5, round: 1.15, tint: ROSE }, // a cat, a deer
    thin: { long: 1.1, wide: 0.7, from: 0.55, full: 1.6, round: 1.5, tint: DUSK }, // an anteater, a giraffe
    forked: { long: 1, wide: 0.7, from: 0.5, full: 1.6, round: 1.4, fork: 0.34, tastes: true, tint: SLATE }, // a monitor lizard
};

/** By what each painted kind is like. */
export const KIND_TONGUES = {
    frostling: 'round', schneeflitz: 'lancet', zapfenzahn: 'forked', glitzerfirn: 'lancet',
    sandschnauz: 'forked', duenenhuepfer: 'lancet', sonnenschuppe: 'forked', kaktuskralle: 'broad',
    moosruecken: 'broad', blattwedel: 'thin', pilzhuetchen: 'broad', farnfluegel: 'thin',
    plitschling: 'broad', wellenwusel: 'round', perlenauge: 'lancet', seerosenschweif: 'thin',
    glutnase: 'forked', funkenfloh: 'lancet', kohlebauch: 'broad', flackerschweif: 'forked',
    kieselkopf: 'broad', gipfelgucker: 'thin', felsenpurzel: 'round', echohorn: 'lancet',
};

/** -> one of TONGUES */
export const tongueFor = ({ species, look } = {}) => TONGUES[look?.tongue] ?? TONGUES[KIND_TONGUES[species]] ?? TONGUES.round;
