// How every species looks from behind, for games in which the dragon flies away from the child. The painted sheets
// (public/art/dragons/) show it from the side only, so these views are drawn by code (src/games/race/back.js) with
// the colours and the one special thing of the painting.
// body, wing (the skin of the wing), bone (its arm and fingers; left out = the body's colour), horn, spike.
// horns: 'curved' (default), 'big', 'spiky', 'none'. ears: colour of their inside. mark: what the skin carries, with its colour.
// tail: what sits on its tip. hat and collar: what it wears.
export const DRAGON_BACKS = {
    frostling: { body: '#a3bac6', wing: '#b49fa4', horn: '#6b6476', spike: '#9072b1', horns: 'spiky', mark: ['snow', '#ffffff'] },
    schneeflitz: { body: '#d6d3cb', wing: '#c9b6a8', horn: '#565050', spike: '#68759c', horns: 'spiky', mark: ['spots', '#99a9c4'], tail: ['fluff', '#ffffff'], collar: ['fluff', '#ffffff'] },
    zapfenzahn: { body: '#6a7e82', wing: '#96a09e', horn: '#cfc7b3', spike: '#d8ebf3', horns: 'big', mark: ['spots', '#517077'] },
    glitzerfirn: { body: '#cfd6cb', wing: '#b9c3cb', horn: '#8a8a98', spike: '#9fa2c1', horns: 'spiky', mark: ['gems', '#aaa8c8'], tail: ['dip', '#9fa6c4'] },

    sandschnauz: { body: '#cba370', wing: '#a57057', horn: '#785445', spike: '#915e51', mark: ['stripes', '#a57a58'], tail: ['dip', '#7e5448'] },
    duenenhuepfer: { body: '#b5764b', wing: '#d0b394', horn: '#4d4440', spike: '#7cbfb3', ears: '#e2b0ac' },
    sonnenschuppe: { body: '#b8925a', wing: '#985243', horn: '#693a37', spike: '#f1dba2', mark: ['scales', '#c29765'], tail: ['dip', '#904b4c'], hat: ['rays', '#f1dba2'] },
    kaktuskralle: { body: '#96a486', wing: '#b07c6b', horn: '#b0836d', spike: '#cad4b1', mark: ['spots', '#cdd9b4'], hat: ['flower', '#e4a777'] },

    moosruecken: { body: '#876548', wing: '#a38465', horn: '#3d3a35', spike: '#465747', mark: ['moss', '#6d895b'], tail: ['moss', '#6d895b'] },
    blattwedel: { body: '#8b9560', wing: '#5c6847', bone: '#665543', horn: '#6c543f', mark: ['spots', '#6c8e5e'], tail: ['leaf', '#93bc7c'] },
    pilzhuetchen: { body: '#d6c5aa', wing: '#b48c7b', horns: 'none', mark: ['spots', '#ba7768'], hat: ['mushroom', '#9c5d53'] },
    farnfluegel: { body: '#56604f', wing: '#85926a', bone: '#34463f', horn: '#72533f', spike: '#a78061', mark: ['spots', '#5d7b6c'], tail: ['fern', '#658d5d'] },

    plitschling: { body: '#86a49f', wing: '#c3957f', horn: '#b28073', ears: '#e1b0a0', mark: ['drops', '#cbebea'] },
    wellenwusel: { body: '#506878', wing: '#9fb0a6', horn: '#81746a', spike: '#a5d7c6', mark: ['swirls', '#bddfe3'] },
    perlenauge: { body: '#a48992', wing: '#688185', bone: '#45636a', horn: '#535e62', horns: 'big', mark: ['spots', '#d5c6cf'], tail: ['dip', '#45636a'] },
    seerosenschweif: { body: '#758a7c', wing: '#a6ae8b', horn: '#4a4446', spike: '#556c60', mark: ['spots', '#577a78'], tail: ['lily', '#ffffff'] },

    glutnase: { body: '#7b3a32', wing: '#4a2d2b', bone: '#5b302c', horn: '#433632', spike: '#4c3531', mark: ['spots', '#e4a878'] },
    funkenfloh: { body: '#c59c62', wing: '#c7ad90', bone: '#33384b', horn: '#49454f', spike: '#d58b65', mark: ['sparks', '#fcf8e7'], hat: ['mane', '#d58b65'] },
    kohlebauch: { body: '#544d4b', wing: '#ae6d4c', horn: '#9c5e42', spike: '#353439', mark: ['cracks', '#e4a775'] },
    flackerschweif: { body: '#b3603d', wing: '#9b665a', horn: '#5c464a', spike: '#695786', horns: 'spiky', mark: ['spots', '#ad664e'], tail: ['bands', '#f0d797'] },

    kieselkopf: { body: '#a5a19a', wing: '#b69d8d', horn: '#857f70', spike: '#77736b', mark: ['stones', '#8d8574'], hat: ['pebbles', '#a29a86'] },
    gipfelgucker: { body: '#7c858b', wing: '#9a8678', horn: '#bdb09c', spike: '#cbcdd6', horns: 'spiky', hat: ['wreath', '#82a76f'] },
    felsenpurzel: { body: '#925d4b', wing: '#9d7866', horn: '#595456', spike: '#55555b', mark: ['stones', '#7f828b'] },
    echohorn: { body: '#b1865f', wing: '#b8978a', bone: '#624b40', horn: '#64503f', horns: 'big', mark: ['rings', '#e0cba6'], ears: '#c6a18e' },

    skystorm: { body: '#bed1e9', wing: '#f1f2e4', horn: '#e1c783', spike: '#d7be7d', horns: 'spiky', tail: ['fluff', '#ffffff'], collar: ['fluff', '#ffffff'] },
    skymoon: { body: '#454d71', wing: '#8f8abb', horn: '#e2d9b8', spike: '#9a96c3', mark: ['swirls', '#bab7da'] },
    skystars: { body: '#9b9da1', wing: '#c5c8ce', bone: '#ab8f71', horn: '#b69e81', spike: '#84868a', mark: ['sparks', '#fcf8e7'], hat: ['mane', '#8c8e92'] },
    skyrainbow: { body: '#ceccd0', wing: '#b9c1c6', horn: '#a39fab', spike: '#a5a1ab', horns: 'spiky', mark: ['gems', '#d1c0c6'], tail: ['dip', '#bac6bc'] },
};

/** For a species that is not listed: plain colours of its kind (CATEGORIES in dragons.js). */
export const PLAIN_BACK = { wing: '#ffe0bb', horn: '#7a6250', spike: '#7a6250' };
