// The bodies of dragons as 3D forms (src/dragons/form/), on trial: files in public/art/dragons/form/, names as the page ?form shows them.
export const DRAGON_FORMS = [
    { file: 'long', name: 'lang' },
    { file: 'upright', name: 'aufrecht' },
    { file: 'wyvern', name: 'große Flügel' },
    { file: 'serpent', name: 'Schlange' },
    { file: 'heavy', name: 'schwer' },
    { file: 'runner', name: 'Läufer' },
];

// Those made after the painting of a kind: the page ?form shows them side by side.
export const MATCHED_FORMS = [
    { file: 'frostling', name: 'Frostling' },
    { file: 'glutnase', name: 'Glutnase' },
    { file: 'farnfluegel', name: 'Farnflügel' },
    { file: 'moosruecken', name: 'Moosrücken' },
    { file: 'blattwedel', name: 'Blattwedel' },
    { file: 'pilzhuetchen', name: 'Pilzhütchen' },
    { file: 'zapfenzahn', name: 'Zapfenzahn' },
    { file: 'schneeflitz', name: 'Schneeflitz' },
    { file: 'glitzerfirn', name: 'Glitzerfirn' },
    { file: 'plitschling', name: 'Plitschling' },
    { file: 'wellenwusel', name: 'Wellenwusel' },
    { file: 'perlenauge', name: 'Perlenauge' },
    { file: 'seerosenschweif', name: 'Seerosenschweif' },
    { file: 'funkenfloh', name: 'Funkenfloh' },
    { file: 'kohlebauch', name: 'Kohlebauch' },
    { file: 'flackerschweif', name: 'Flackerschweif' },
    { file: 'kieselkopf', name: 'Kieselkopf' },
    { file: 'gipfelgucker', name: 'Gipfelgucker' },
    { file: 'felsenpurzel', name: 'Felsenpurzel' },
    { file: 'echohorn', name: 'Echohorn' },
    { file: 'sandschnauz', name: 'Sandschnauz' },
    { file: 'duenenhuepfer', name: 'Dünenhüpfer' },
    { file: 'sonnenschuppe', name: 'Sonnenschuppe' },
    { file: 'kaktuskralle', name: 'Kaktuskralle' },
];

// The painted kinds that walk on the map as a form of their own: species -> name of its files, there with "-coarse". A kind comes in as soon as its form is as good as its painting.
export const KIND_FORMS = {
    frostling: 'frostling', glutnase: 'glutnase', farnfluegel: 'farnfluegel', moosruecken: 'moosruecken',
    blattwedel: 'blattwedel', pilzhuetchen: 'pilzhuetchen', zapfenzahn: 'zapfenzahn', schneeflitz: 'schneeflitz',
    glitzerfirn: 'glitzerfirn', plitschling: 'plitschling', wellenwusel: 'wellenwusel', perlenauge: 'perlenauge',
    seerosenschweif: 'seerosenschweif', funkenfloh: 'funkenfloh', kohlebauch: 'kohlebauch', flackerschweif: 'flackerschweif',
    kieselkopf: 'kieselkopf', gipfelgucker: 'gipfelgucker', felsenpurzel: 'felsenpurzel', echohorn: 'echohorn',
    sandschnauz: 'sandschnauz', duenenhuepfer: 'duenenhuepfer', sonnenschuppe: 'sonnenschuppe', kaktuskralle: 'kaktuskralle',
};

// Forms that wear what was painted over them from several sides (files with "-painted" and a picture of the head from three sides). A sample, not shown until the owner has seen it; `?painted` shows it.
export const PAINTED = { shown: false, forms: ['frostling'] };

// Which kinds can be born with other wings than their painted ones (dragonWingTypes.js). Farnflügel keeps its fern wings. What a dragon has got it keeps.
export const OTHER_WINGS = {
    shown: false,
    butterfly: ['blattwedel', 'pilzhuetchen', 'seerosenschweif', 'sonnenschuppe', 'skymoon'],
    dragonfly: ['plitschling', 'duenenhuepfer', 'glitzerfirn', 'funkenfloh', 'skystars'],
    feathers: ['schneeflitz', 'gipfelgucker', 'echohorn', 'glitzerfirn', 'sonnenschuppe', 'frostling', 'skystorm', 'skyrainbow'],
    fingers: ['glutnase', 'kohlebauch', 'flackerschweif', 'felsenpurzel', 'sandschnauz', 'zapfenzahn', 'echohorn', 'kaktuskralle', 'kieselkopf', 'frostling'],
    fins: ['wellenwusel', 'perlenauge', 'plitschling', 'seerosenschweif'],
    leaves: ['blattwedel', 'moosruecken', 'kaktuskralle'],
};
// How the forms of a kind are built at birth (src/dragons/form/born.js): how many of a hundred go on four legs, and how many have a neck of another kind (dragonNecks.js).
export const BUILT = {
    shown: false,
    four: { others: 35, felsenpurzel: 60, kieselkopf: 60, kohlebauch: 60, moosruecken: 60, zapfenzahn: 60, sandschnauz: 60, gipfelgucker: 60, kaktuskralle: 20, duenenhuepfer: 20 },
    neck: 60,
};
/** species -> the names for look.wingType a dragon of this kind may be born with, none where it keeps its own. */
export const wingTypesOf = (species, { shown, ...types } = OTHER_WINGS) => (shown ? Object.keys(types).filter((name) => types[name].includes(species)) : []);
