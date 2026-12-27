// The tones of a dragon that run into one another: which one lies along the middle of its back and which one at the ends of its legs and its tail, and how much of each, 0..1.
// By the kind it is painted as, in the colours of its painting: a dragon of another colour has them in its own.
export const SHADES = {
    frostling: { back: ['#3c6a9c', 0.55], ends: ['#5a5c94', 0.5] },
    schneeflitz: { back: ['#66709a', 0.5], ends: ['#48527a', 0.5] },
    zapfenzahn: { back: ['#28505e', 0.55], ends: ['#2c3a4c', 0.5] },
    glitzerfirn: { back: ['#8fb0c6', 0.45], ends: ['#c48f98', 0.45] },
    sandschnauz: { back: ['#94562c', 0.5], ends: ['#6b3d24', 0.55] },
    duenenhuepfer: { back: ['#a8481c', 0.5], ends: ['#6a3222', 0.6] },
    sonnenschuppe: { back: ['#b4661a', 0.5], ends: ['#8e3e2a', 0.5] },
    kaktuskralle: { back: ['#2f6b52', 0.55], ends: ['#b98a3e', 0.45] },
    moosruecken: { back: ['#5d5a2a', 0.45], ends: ['#46301f', 0.55] },
    blattwedel: { back: ['#38743a', 0.55], ends: ['#8c8a2e', 0.5] },
    pilzhuetchen: { back: ['#cc8e66', 0.4], ends: ['#a04e38', 0.5] },
    farnfluegel: { back: ['#1c4836', 0.5], ends: ['#66602c', 0.45] },
    plitschling: { back: ['#1c7a90', 0.55], ends: ['#345c94', 0.5] },
    wellenwusel: { back: ['#283e74', 0.55], ends: ['#268084', 0.5] },
    perlenauge: { back: ['#8e5478', 0.5], ends: ['#5c4e80', 0.5] },
    seerosenschweif: { back: ['#285858', 0.5], ends: ['#526c38', 0.5] },
    glutnase: { back: ['#561c26', 0.55], ends: ['#3a2028', 0.6] },
    funkenfloh: { back: ['#b8701c', 0.5], ends: ['#64485a', 0.45] },
    kohlebauch: { back: ['#262430', 0.4], ends: ['#6a3220', 0.45] },
    flackerschweif: { back: ['#a43c1e', 0.5], ends: ['#642822', 0.55] },
    kieselkopf: { back: ['#56627a', 0.5], ends: ['#74584a', 0.5] },
    gipfelgucker: { back: ['#4e6076', 0.5], ends: ['#4c5e4a', 0.5] },
    felsenpurzel: { back: ['#76341f', 0.5], ends: ['#4c3838', 0.55] },
    echohorn: { back: ['#8a5228', 0.5], ends: ['#583628', 0.55] },
};
const NONE = { back: ['#808080', 0], ends: ['#808080', 0] };
/** species: as it is painted -> { back: [colour, how much], ends: the same } */
export const shadesOf = (species) => (Object.hasOwn(SHADES, species) ? SHADES[species] : NONE);
