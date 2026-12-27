// The openings the eyes of a dragon lie behind as a 3D form (dragon.look.eyeCut, or by their kind). An opening makes the shape of the whole eye: its lids, the line on them, their fold and the lashes all follow it. The iris behind it (dragonPupils.js) is always round.
// top, low: the bow of its upper and its lower edge: [how it leaves the corner at the nose, and the one at the ear (0.4: round, 1: drawn out to a point), how high it is, in halves of an eye]; rise: how much higher the corner at the ear lies than the one at the nose.

export const EYE_CUTS = {
    almond: { top: [0.52, 0.72, 0.98], low: [0.80, 0.60, 0.82], rise: 0.12 },
    anime: { top: [0.42, 0.50, 1.04], low: [0.66, 0.50, 0.86], rise: 0.08 },
    manga: { top: [0.60, 0.44, 1.02], low: [0.86, 0.54, 0.80], rise: 0.14 },
    drop: { top: [0.46, 0.86, 1.0], low: [0.56, 0.78, 0.86], rise: 0.04 },
    deer: { top: [0.58, 0.60, 1.0], low: [0.80, 0.96, 0.76], rise: 0.1 },
    moon: { top: [0.44, 0.48, 0.82], low: [0.56, 0.52, 0.92], rise: 0.06 },
    dragon: { top: [0.68, 0.70, 0.98], low: [0.92, 0.72, 0.80], rise: 0.18 },
    reptile: { top: [0.50, 0.52, 0.94], low: [0.52, 0.50, 0.92], rise: 0.04 },
};
export const KIND_CUTS = {
    schneeflitz: 'anime', zapfenzahn: 'dragon', glitzerfirn: 'anime', frostling: 'almond',
    sandschnauz: 'reptile', kaktuskralle: 'dragon', duenenhuepfer: 'anime', sonnenschuppe: 'reptile',
    moosruecken: 'anime', blattwedel: 'deer', pilzhuetchen: 'anime', farnfluegel: 'dragon',
    plitschling: 'reptile', wellenwusel: 'almond', perlenauge: 'deer', seerosenschweif: 'manga',
    funkenfloh: 'anime', glutnase: 'dragon', kohlebauch: 'moon', flackerschweif: 'manga',
    kieselkopf: 'reptile', felsenpurzel: 'moon', gipfelgucker: 'deer', echohorn: 'deer',
    skystorm: 'dragon', skymoon: 'drop', skystars: 'manga', skyrainbow: 'anime',
};

export const eyeCutOf = ({ species, look } = {}) => EYE_CUTS[look?.eyeCut] ?? EYE_CUTS[KIND_CUTS[species]] ?? EYE_CUTS.almond;
