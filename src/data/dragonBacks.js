// How every species looks from behind, for games in which the dragon flies away from the child. The painted sheets
// (public/art/dragons/) show it from the side only, so these views are drawn by code (src/games/race/back.js) with
// the colours and the one special thing of the painting.
// body, wing (the skin of the wing), bone (its arm and fingers; left out = the body's colour), horn, spike.
// horns: 'curved' (default), 'big', 'spiky', 'none'. ears: colour of their inside. mark: what the skin carries, with its colour.
// tail: what sits on its tip. hat and collar: what it wears.
export const DRAGON_BACKS = {
    frostling: { body: '#84c5ee', wing: '#e8a2bd', horn: '#a56ad6', spike: '#9a63cf', horns: 'spiky', mark: ['snow', '#ffffff'] },
    schneeflitz: { body: '#bcd6f3', wing: '#f5b9a8', horn: '#53639f', spike: '#5f73b4', horns: 'spiky', mark: ['spots', '#8fa9d6'], tail: ['fluff', '#ffffff'], collar: ['fluff', '#ffffff'] },
    zapfenzahn: { body: '#4f8d90', wing: '#b4bfcc', horn: '#bfe8fa', spike: '#cdeefb', horns: 'big', mark: ['spots', '#3b7480'] },
    glitzerfirn: { body: '#cfe9e2', wing: '#f1a6b4', horn: '#a3a8d8', spike: '#9ba0d4', horns: 'spiky', mark: ['gems', '#a9a5da'], tail: ['dip', '#9aa4d6'] },

    sandschnauz: { body: '#e2a552', wing: '#ee9b78', horn: '#a5503c', spike: '#a5503c', mark: ['stripes', '#b9702f'], tail: ['dip', '#8f4a36'] },
    duenenhuepfer: { body: '#f78f33', wing: '#ffdfbd', horn: '#41c8b6', spike: '#41c8b6', ears: '#f7a5a0' },
    sonnenschuppe: { body: '#f4b53c', wing: '#b83a48', horn: '#a9303c', spike: '#ffd873', mark: ['scales', '#d68f28'], tail: ['dip', '#a9303c'], hat: ['rays', '#ffd873'] },
    kaktuskralle: { body: '#84ac5c', wing: '#f5a243', horn: '#d58a4b', spike: '#c8d79b', mark: ['spots', '#c9dd9d'], hat: ['flower', '#ff9a3c'] },

    moosruecken: { body: '#99602f', wing: '#cf9068', horn: '#3d5048', spike: '#3d5a3f', mark: ['moss', '#5f8f3d'], tail: ['moss', '#5f8f3d'] },
    blattwedel: { body: '#76b352', wing: '#5a9c44', bone: '#6e5232', horn: '#86603c', mark: ['spots', '#5b9440'], tail: ['leaf', '#7fc452'] },
    pilzhuetchen: { body: '#e6c49a', wing: '#ee9f86', horns: 'none', mark: ['spots', '#d4654e'], hat: ['mushroom', '#dc3a3a'] },
    farnfluegel: { body: '#2f6553', wing: '#7f9f74', bone: '#28493d', horn: '#b9783f', spike: '#b9783f', mark: ['spots', '#4b8068'], tail: ['fern', '#4d9440'] },

    plitschling: { body: '#54c6cd', wing: '#f59a76', horn: '#e08c66', ears: '#f7a68c', mark: ['drops', '#b9f0ee'] },
    wellenwusel: { body: '#36709f', wing: '#8fe3c0', horn: '#8d7565', spike: '#86dfc3', mark: ['swirls', '#a9e4ea'] },
    perlenauge: { body: '#c5a1b8', wing: '#37838a', bone: '#2f6672', horn: '#2f6672', horns: 'big', mark: ['spots', '#dcc3d2'], tail: ['dip', '#2f6672'], collar: ['pearls', '#fbf6f0'] },
    seerosenschweif: { body: '#569b92', wing: '#bccb91', horn: '#5b5444', spike: '#47705c', mark: ['spots', '#3f7f7c'], tail: ['lily', '#ffffff'] },

    glutnase: { body: '#a72f2c', wing: '#c04c46', bone: '#6b211f', horn: '#5b4036', spike: '#55302a', mark: ['spots', '#ff9b3d'] },
    funkenfloh: { body: '#fbb337', wing: '#ffe0bb', bone: '#2f3757', horn: '#2f3757', spike: '#f3772a', mark: ['sparks', '#fff8dc'], hat: ['mane', '#f3772a'] },
    kohlebauch: { body: '#47454e', wing: '#f5813c', horn: '#e6752f', spike: '#35333c', mark: ['cracks', '#ff9a35'] },
    flackerschweif: { body: '#f0702f', wing: '#c05f6d', horn: '#6f4d9d', spike: '#6f4d9d', horns: 'spiky', mark: ['spots', '#c94f22'], tail: ['bands', '#ffd45c'] },

    kieselkopf: { body: '#9a9ba3', wing: '#e6ab98', horn: '#7f6250', spike: '#5d8fc4', mark: ['stones', '#7fb45a'], hat: ['pebbles', '#8ec46a'] },
    gipfelgucker: { body: '#757e97', wing: '#ddb8a0', horn: '#d5d9e4', spike: '#c9cddb', horns: 'spiky', hat: ['wreath', '#6fae4b'] },
    felsenpurzel: { body: '#a54e36', wing: '#d58f6c', horn: '#54555e', spike: '#54555e', mark: ['stones', '#7d8290'] },
    echohorn: { body: '#c08c50', wing: '#d49a90', bone: '#6d4634', horn: '#cda571', horns: 'big', mark: ['rings', '#ecc889'], ears: '#d79a7a' },

    skystorm: { body: '#b2d2fa', wing: '#f1f3dc', horn: '#f0c43c', spike: '#e6bb3a', horns: 'spiky', tail: ['fluff', '#ffffff'], collar: ['fluff', '#ffffff'] },
    skymoon: { body: '#3f4a86', wing: '#8f84d6', horn: '#e8d9a0', spike: '#9a90dc', mark: ['swirls', '#b9b4ee'] },
    skystars: { body: '#9a9da3', wing: '#c3c8d2', bone: '#b98a55', horn: '#c39a68', spike: '#83868d', mark: ['sparks', '#fff8dc'], hat: ['mane', '#8b8e95'] },
    skyrainbow: { body: '#cfcbd2', wing: '#b4c2ca', horn: '#a59db2', spike: '#a79fb0', horns: 'spiky', mark: ['gems', '#d9bcc6'], tail: ['dip', '#b4c9b8'] },
};

/** For a species that is not listed: plain colours of its kind (CATEGORIES in dragons.js). */
export const PLAIN_BACK = { wing: '#ffe0bb', horn: '#7a6250', spike: '#7a6250' };
