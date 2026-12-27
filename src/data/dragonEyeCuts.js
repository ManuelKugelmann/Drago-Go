// The openings the eyes of a dragon lie behind as a 3D form (dragon.look.eyeCut, or by their kind). An opening makes the shape of the whole eye: its lids, the line on them, their fold and the lashes all follow it. The iris behind it (dragonPupils.js) is always round.
// top, low: the bow of its upper and its lower edge: [how it leaves the corner at the nose, and the one at the ear (0.4: round, 1: drawn out to a point), how high it is, in halves of an eye]; rise: how much higher the corner at the ear lies than the one at the nose.

export const EYE_CUTS = {
    almond: { top: [0.56, 0.80, 0.90], low: [0.88, 0.62, 0.78], rise: 0.2 },
    anime: { top: [0.42, 0.50, 1.04], low: [0.66, 0.50, 0.86], rise: 0.08 },
    manga: { top: [0.74, 0.44, 0.94], low: [0.96, 0.56, 0.74], rise: 0.26 },
    drop: { top: [0.48, 1.05, 0.96], low: [0.56, 0.90, 0.84], rise: -0.1 },
    deer: { top: [0.58, 0.60, 1.0], low: [0.80, 0.96, 0.76], rise: 0.1 },
    moon: { top: [0.44, 0.48, 0.70], low: [0.56, 0.52, 0.92], rise: 0.06 },
    dragon: { top: [0.84, 0.70, 0.88], low: [0.98, 0.76, 0.74], rise: 0.36 },
    reptile: { top: [0.50, 0.52, 0.94], low: [0.52, 0.50, 0.92], rise: 0.04 },
};
export const KIND_CUTS = {
    schneeflitz: 'anime', zapfenzahn: 'dragon', glitzerfirn: 'manga', frostling: 'almond',
    sandschnauz: 'reptile', kaktuskralle: 'dragon', duenenhuepfer: 'anime', sonnenschuppe: 'reptile',
    moosruecken: 'drop', blattwedel: 'deer', pilzhuetchen: 'anime', farnfluegel: 'dragon',
    plitschling: 'reptile', wellenwusel: 'almond', perlenauge: 'drop', seerosenschweif: 'manga',
    funkenfloh: 'anime', glutnase: 'dragon', kohlebauch: 'moon', flackerschweif: 'manga',
    kieselkopf: 'reptile', felsenpurzel: 'moon', gipfelgucker: 'deer', echohorn: 'deer',
    skystorm: 'dragon', skymoon: 'drop', skystars: 'manga', skyrainbow: 'anime',
};

export const eyeCutOf = ({ species, look } = {}) => EYE_CUTS[look?.eyeCut] ?? EYE_CUTS[KIND_CUTS[species]] ?? EYE_CUTS.almond;
