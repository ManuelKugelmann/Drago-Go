// What grows over a dragon's eyes (dragon.look.lashes): anyone can have any of them.
// kind: how the shaders draw it (painted/lashes.js). many: strokes in half an eye, long: at the inner and at the outer corner, in halves of an eye, lean: how far they lean outwards, from: where they begin (-1 the inner corner, 1 the outer one).
export const LASHES = {
    short: { kind: 1, many: 6, long: [0.12, 0.4], lean: 0.8, from: -0.2 },
    long: { kind: 1, many: 6, long: [0.26, 0.86], lean: 0.8, from: -0.55 },
    swept: { kind: 1, many: 5, long: [0.14, 0.95], lean: 1.3, from: 0.15 },
    scales: { kind: 2, many: 2, long: [0.36, 0.5], lean: 0.12, from: -0.95 },
    feathers: { kind: 3, many: 2.6, long: [0.45, 1.0], lean: 1.0, from: -0.9 },
};
/** What the kinds have by nature as 3D forms; the others only the dark line of the lid. */
export const KIND_LASHES = {
    schneeflitz: 'long', zapfenzahn: 'short', glitzerfirn: 'swept', frostling: 'short',
    sandschnauz: 'long', duenenhuepfer: 'short', sonnenschuppe: 'swept',
    moosruecken: 'short', blattwedel: 'long', pilzhuetchen: 'short', farnfluegel: 'swept',
    plitschling: 'short', wellenwusel: 'swept', perlenauge: 'long', seerosenschweif: 'long',
    funkenfloh: 'short', flackerschweif: 'swept',
    gipfelgucker: 'short', echohorn: 'long',
    skymoon: 'long', skystars: 'swept', skyrainbow: 'long',
};
/** They grow with the dragon: from so grown up on it has its own, before that short ones or none. */
export const LASHES_FROM = 0.45;
