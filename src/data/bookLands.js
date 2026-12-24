// "Drachenbuch": the land each kind of dragon lives in. The painting is that of the meetings (scenes.js), what one can hide behind stands in meetings.js.
//   ground   where in the painting the ground begins that is flat enough to stand on (0 top … 1 bottom)
//   hangs    the sign with the name hangs from above (branches, icicles, rock); otherwise it stands on a post
//   shade    how dark the shadows are of those not met yet, where the land is very bright (0 … 1, otherwise 0.4)
//   stone    what lies under each dragon where the ground is water
//   likes    where such dragons are met (src/map/terrain.js)
export const BOOK_LANDS = {
    ice: { ground: 0.68, hangs: true, likes: 'Eisdrachen mögen Schnee und Eis.' },
    desert: { ground: 0.6, likes: 'Wüstendrachen mögen Sand.' },
    forest: { ground: 0.66, hangs: true, likes: 'Walddrachen mögen Wald und Park.' },
    water: { ground: 0.62, hangs: true, stone: 'encounter/stone-flat', likes: 'Wasserdrachen mögen Bäche, Flüsse und Seen.' },
    fire: { ground: 0.68, likes: 'Feuerdrachen mögen es überall.' },
    mountain: { ground: 0.6, likes: 'Bergdrachen mögen Felsen und Berge.' },
    sky: { ground: 0.665, hangs: true, shade: 0.22, likes: 'Himmelsdrachen mögen hohe Türme, Berge und die Nacht.' },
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
