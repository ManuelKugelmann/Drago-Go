// How the wings of a dragon grow out of its back: rows of small things in the colour of its skin that lie over one another and run out into the wing (src/dragons/form/rooted.js).
// many: side by side in one height, long: how far the last row goes, heights, blunt: 1 a point .. 4 a round tip, wild: how unlike in length, 0..1, shaft: how clearly a line runs down its middle, 0..1
export const WING_ROOTS = {
    feathers: { many: 24, long: 0.17, blunt: 3, wild: 0.2, shaft: 0.7 },
    down: { many: 34, long: 0.13, blunt: 1.8, wild: 0.5, shaft: 0 },
    fur: { many: 58, long: 0.16, blunt: 1.1, wild: 0.7, shaft: 0 },
    scales: { many: 26, long: 0.12, blunt: 2.6, wild: 0.12, shaft: 0.25 },
    leaves: { many: 20, long: 0.16, blunt: 1.6, wild: 0.35, shaft: 0.9 },
    fringe: { many: 44, long: 0.2, blunt: 0.8, wild: 0.9, shaft: 0 },
};
export const KIND_WING_ROOTS = {
    frostling: 'scales', schneeflitz: 'fur', zapfenzahn: 'scales', glitzerfirn: 'feathers', sandschnauz: 'scales', duenenhuepfer: 'fur', sonnenschuppe: 'feathers', kaktuskralle: 'fringe',
    moosruecken: 'leaves', blattwedel: 'leaves', pilzhuetchen: 'fringe', farnfluegel: 'leaves', plitschling: 'fringe', wellenwusel: 'fringe', perlenauge: 'scales', seerosenschweif: 'scales',
    glutnase: 'scales', funkenfloh: 'fur', kohlebauch: 'scales', flackerschweif: 'fur', kieselkopf: 'fringe', gipfelgucker: 'down', felsenpurzel: 'scales', echohorn: 'fur',
};
/** dragon: { species, look }, species: as it is painted -> one of WING_ROOTS */
export const wingRootsOf = ({ species, look }) => WING_ROOTS[Object.hasOwn(WING_ROOTS, look?.roots ?? '') ? look.roots : KIND_WING_ROOTS[species] ?? 'fringe'];
