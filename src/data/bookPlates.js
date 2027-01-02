// How the dragons are drawn in the "Drachenbuch": still pictures, each of a moment of what the dragon likes to do, as somebody drew it from nature who watched it for a while (owner, 2027-01-01).
// posture: of dragonPostures.js, small: one of dragonIdles.js and `at` how far through it, 0..1; turned: how far it is turned to who looks at it, as STANDS in painted/turned.js. fours: the same for one on four legs, if that is another one.
export const PLATES = {
    leans: { posture: 'leans', turned: 0.5, fours: 'points' },
    listens: { posture: 'listens', turned: 0.6, fours: 'points' },
    thinks: { posture: 'thinks', turned: 0.5, fours: 'turns' },
    offers: { posture: 'offers', turned: 0.4, fours: 'points' },
    stoops: { posture: 'stoops', turned: -0.1, fours: 'sniffs' },
    stretches: { posture: 'stretches', turned: 0.1, fours: 'invites' },
    pauses: { posture: 'pauses', turned: -0.6, fours: 'turns' },
    points: { posture: 'points', turned: 0.3 },
    invites: { posture: 'invites', turned: 0.35 },
    turns: { posture: 'turns', turned: -0.7 },
    greets: { posture: 'greets', turned: 0.3 }, // these two while it sits
    dreams: { posture: 'dreams', turned: 0.2 },
    skies: { small: 'skies', at: 0.12, turned: 0.35 }, // higher up its face is lost behind its chin
    sniffs: { small: 'sniffs', at: 0.34, turned: 0 },
    preens: { small: 'preens', at: 0.45, turned: 0.1 },
    wings: { small: 'beats', at: 0.225, turned: 0.4 }, // both of them up: later, or nearer to the front, the far one is seen on its edge
    flies: { flies: true, at: 0.17, turned: 0.45 }, // its wings up, and it comes nearer
    glides: { flies: true, at: 0.86, turned: 0.25 }, // and here they are down
    lies: {},
};

/** [on the page of its land, if it stands or sits there, and on its own one, 'left': it is seen from its other side there] */
export const DRAWN_AS = {
    frostling: ['listens', 'offers'], schneeflitz: ['skies', 'wings'], zapfenzahn: ['dreams', 'leans'], glitzerfirn: ['listens', 'preens', 'left'],
    sandschnauz: ['stoops', 'sniffs'], duenenhuepfer: ['pauses', 'listens', 'left'], sonnenschuppe: ['leans', 'stretches'], kaktuskralle: ['offers', 'leans', 'left'],
    moosruecken: ['leans', 'thinks'], blattwedel: ['listens', 'wings'], pilzhuetchen: ['thinks', 'offers'], farnfluegel: ['offers', 'preens'],
    plitschling: ['skies', 'offers'], wellenwusel: ['listens', 'pauses', 'left'], perlenauge: ['leans', 'skies', 'left'], seerosenschweif: ['preens', 'leans'],
    glutnase: ['listens', 'sniffs'], funkenfloh: ['offers', 'pauses'], kohlebauch: ['leans', 'thinks', 'left'], flackerschweif: ['leans', 'wings'],
    kieselkopf: ['listens', 'offers'], gipfelgucker: ['leans', 'skies', 'left'], felsenpurzel: ['greets', 'stoops', 'left'], echohorn: ['leans', 'offers'],
    wogenlocke: ['offers', 'stretches'], flammenlocke: ['leans', 'preens', 'left'], sandlocke: ['listens', 'stretches'], laubschopf: ['leans', 'skies', 'left'],
    skystorm: ['listens', 'wings'], skymoon: ['thinks', 'skies', 'left'], skystars: ['skies', 'listens'], skyrainbow: ['wings', 'preens'],
};
