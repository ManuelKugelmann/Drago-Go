// The tones of a dragon that run into one another: which one lies along the middle of its back and which one at the ends of its legs and its tail, and how much of each, 0..1.
// By the kind it is painted as, in the colours of its painting: a dragon of another colour has them in its own.
export const SHADES = {
    frostling: { back: ['#486a90', 0.55], ends: ['#68588d', 0.5] },
    schneeflitz: { back: ['#67728e', 0.5], ends: ['#485376', 0.5] },
    zapfenzahn: { back: ['#344e5b', 0.55], ends: ['#2d3b45', 0.5] },
    glitzerfirn: { back: ['#98afb9', 0.45], ends: ['#aa99ab', 0.45] },
    sandschnauz: { back: ['#8c5a3d', 0.5], ends: ['#693d2f', 0.55] },
    duenenhuepfer: { back: ['#9e5030', 0.5], ends: ['#4c4337', 0.6] },
    sonnenschuppe: { back: ['#ac6a3a', 0.5], ends: ['#8b4038', 0.5] },
    kaktuskralle: { back: ['#48664e', 0.55], ends: ['#b9894b', 0.45] },
    moosruecken: { back: ['#6d5235', 0.45], ends: ['#39352d', 0.55] },
    blattwedel: { back: ['#4d6f46', 0.55], ends: ['#958453', 0.5] },
    pilzhuetchen: { back: ['#c39179', 0.4], ends: ['#a04c42', 0.5] },
    farnfluegel: { back: ['#28453d', 0.5], ends: ['#715a3c', 0.45] },
    plitschling: { back: ['#3d7788', 0.55], ends: ['#615867', 0.5] },
    wellenwusel: { back: ['#2b4167', 0.55], ends: ['#647770', 0.5] },
    perlenauge: { back: ['#855b74', 0.5], ends: ['#51576d', 0.5] },
    seerosenschweif: { back: ['#38555a', 0.5], ends: ['#5e6653', 0.5] },
    glutnase: { back: ['#541e26', 0.55], ends: ['#362323', 0.6] },
    funkenfloh: { back: ['#b77038', 0.5], ends: ['#554e62', 0.45] },
    kohlebauch: { back: ['#262431', 0.4], ends: ['#653621', 0.45] },
    flackerschweif: { back: ['#9c4433', 0.5], ends: ['#55313c', 0.55] },
    kieselkopf: { back: ['#5d6173', 0.5], ends: ['#646044', 0.5] },
    gipfelgucker: { back: ['#545e74', 0.5], ends: ['#535b53', 0.5] },
    felsenpurzel: { back: ['#71372e', 0.5], ends: ['#453b3c', 0.55] },
    echohorn: { back: ['#84553a', 0.5], ends: ['#53392d', 0.55] },
};
const NONE = { back: ['#808080', 0], ends: ['#808080', 0] };
/** species: as it is painted -> { back: [colour, how much], ends: the same } */
export const shadesOf = (species) => (Object.hasOwn(SHADES, species) ? SHADES[species] : NONE);
