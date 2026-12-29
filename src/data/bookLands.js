// "Drachenbuch": the land each kind of dragon lives in. The painting is that of the meetings (scenes.js), what one can hide behind stands in meetings.js.
//   ground   where in the painting the ground begins that is flat enough to stand on (0 top … 1 bottom)
//   shade    how dark the shadows are of those not met yet, where the land is very bright or very dark (0 … 1, otherwise 0.4)
//   pale     the painting is as bright as snow where they stand: their names are written dark on it, but not by night (src/book/scene.js)
//   stone    what lies under each dragon where the ground is water; what grows or lies there stands in the water itself, and behind a rock no stone is needed
//   across   the painting for a window wider than high: its layers, the near one first, width by height, where its ground begins, its own shade, whether it is pale
//   lives    who lives there, in the order of BOOK_PLACES, and what it does: 'fly', 'stand', 'sit' or 'lie' (mood: data/dragonMoods.js; a sleepy one that lies has its eyes closed). One of the two behind flies
//   likes    where such dragons are met (src/map/terrain.js)
const ACROSS = 2944 / 1344;
export const BOOK_LANDS = {
    ice: { lives: [{ id: 'zapfenzahn', does: 'sit', mood: 'proud' }, { id: 'schneeflitz', does: 'fly', mood: 'happy' }, { id: 'frostling', does: 'stand', mood: 'happy' }, { id: 'glitzerfirn', does: 'lie', mood: 'calm' }],
        ground: 0.68, pale: true, across: { art: ['deep/ice-wide-near', 'deep/ice-wide-behind'], aspect: ACROSS, ground: 0.72 }, likes: 'Eisdrachen mögen Schnee und Eis.' },
    desert: { lives: [{ id: 'kaktuskralle', does: 'sit', mood: 'curious' }, { id: 'sonnenschuppe', does: 'fly', mood: 'proud' }, { id: 'duenenhuepfer', does: 'stand', mood: 'happy' }, { id: 'sandschnauz', does: 'lie', mood: 'sleepy' }],
        ground: 0.6, across: { art: ['deep/desert-wide-behind'], aspect: ACROSS, ground: 0.6 }, likes: 'Wüstendrachen mögen Sand.' },
    forest: { lives: [{ id: 'farnfluegel', does: 'sit', mood: 'proud' }, { id: 'blattwedel', does: 'fly', mood: 'happy' }, { id: 'pilzhuetchen', does: 'stand', mood: 'curious' }, { id: 'moosruecken', does: 'lie', mood: 'sleepy' }],
        ground: 0.66, shade: 0.58, across: { shade: 0.6, art: ['deep/forest-wide-behind'], aspect: ACROSS, ground: 0.72 }, likes: 'Walddrachen mögen Wald und Park.' },
    water: { lives: [{ id: 'perlenauge', does: 'sit', mood: 'curious' }, { id: 'plitschling', does: 'fly', mood: 'happy' }, { id: 'seerosenschweif', does: 'stand', mood: 'proud' }, { id: 'wellenwusel', does: 'lie', mood: 'calm' }],
        ground: 0.62, across: { shade: 0.5, art: ['deep/water-wide-near', 'deep/water-wide-behind'], aspect: ACROSS, ground: 0.56 }, stone: 'encounter/stone-flat', rock: 'encounter/rock', likes: 'Wasserdrachen mögen Bäche, Flüsse und Seen.' },
    fire: { lives: [{ id: 'funkenfloh', does: 'fly', mood: 'happy' }, { id: 'flackerschweif', does: 'sit', mood: 'curious' }, { id: 'glutnase', does: 'stand', mood: 'proud' }, { id: 'kohlebauch', does: 'lie', mood: 'sleepy' }],
        ground: 0.68, shade: 0.65, across: { shade: 0.75, art: ['deep/fire-wide-behind'], aspect: 2048 / 1344, ground: 0.78 }, likes: 'Feuerdrachen fühlen sich überall wohl.' },
    mountain: { lives: [{ id: 'gipfelgucker', does: 'fly', mood: 'proud' }, { id: 'echohorn', does: 'stand', mood: 'proud' }, { id: 'felsenpurzel', does: 'sit', mood: 'happy' }, { id: 'kieselkopf', does: 'lie', mood: 'calm' }],
        ground: 0.6, across: { art: ['deep/mountain-wide-behind'], aspect: 2048 / 1344, ground: 0.72 }, likes: 'Bergdrachen mögen Felsen und Berge.' },
    sky: { lives: [{ id: 'skystorm', does: 'fly', mood: 'happy' }, { id: 'skystars', does: 'fly', mood: 'happy' }, { id: 'skyrainbow', does: 'stand', mood: 'proud' }, { id: 'skymoon', does: 'lie', mood: 'sleepy' }],
        ground: 0.665, pale: true, shade: 0.22, across: { shade: 0.22, pale: true, art: ['encounter-sky-wide'], aspect: 2048 / 1344, ground: 0.665 }, likes: 'Himmelsdrachen mögen hohe Türme, Berge und die Nacht.' },
};

// Where the four dragons of a land stand, by the shape of the screen. x: share of the width; row: 0 behind, 1 in front;
// lift: how much further back than the row, 0 … 1; size: share of the largest one.
export const BOOK_PLACES = {
    tall: [{ x: 0.25, row: 0, lift: 1, size: 0.8 }, { x: 0.71, row: 0, lift: 0, size: 0.8 }, { x: 0.27, row: 1, lift: 0, size: 1 }, { x: 0.74, row: 1, lift: 1, size: 1 }],
    wide: [{ x: 0.14, row: 1, lift: 0, size: 1 }, { x: 0.38, row: 0, lift: 0, size: 0.84 }, { x: 0.62, row: 1, lift: 0.4, size: 1 }, { x: 0.86, row: 0, lift: 0.4, size: 0.84 }],
};

export const BOOK_TEXT = {
    title: 'Drachenbuch',
    lands: 'Zu welchen Drachen?',
    unknown: 'Noch nicht getroffen',
    hidden: ['Hier versteckt sich noch jemand!', 'Manchmal triffst du sie auch ganz woanders.'],
    likes: 'Ich mag {subject}!',
    many: 'Wir sind schon {n}.',
    photo: 'Foto',
};
