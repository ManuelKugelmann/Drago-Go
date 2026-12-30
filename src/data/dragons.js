// Dragon content as data: subjects, categories, species. Names are German because the player reads them.
// First draft – only ice and desert are from the owner's brief; the other categories and the
// species → subject table are open decisions (docs/briefing.md).
// Every category has at least one species per subject, so each kind of place can ask for each subject.
// A species has a painting of its own (public/art/dragons/), or it names the species whose painting it uses and the look it always has on it
// (src/dragons/kinds.js): painted: 'funkenfloh', look: { element?, style?, shape?, stature?, eyes?, horns?, wings?, wears?: ['flower'] }. What is left out differs from one dragon to the next.
// maned: a kind with a mane, each of its dragons in one of the looks of that family (dragonManes.js).

export const SUBJECTS = {
  math: { name: 'Mathe' },
  german: { name: 'Deutsch' },
  english: { name: 'Englisch' },
  italian: { name: 'Italienisch' },
};

/** name: of the kind, for several of them; one: for a single dragon. */
export const CATEGORIES = {
  ice: { name: 'Eisdrachen', one: 'Eisdrache', color: '#8fd3ff' },
  desert: { name: 'Wüstendrachen', one: 'Wüstendrache', color: '#f2c879' },
  forest: { name: 'Walddrachen', one: 'Walddrache', color: '#7fc97a' },
  water: { name: 'Wasserdrachen', one: 'Wasserdrache', color: '#5aa9e6' },
  fire: { name: 'Feuerdrachen', one: 'Feuerdrache', color: '#ff8a5c' },
  mountain: { name: 'Bergdrachen', one: 'Bergdrache', color: '#b3a59b' },
  sky: { name: 'Himmelsdrachen', one: 'Himmelsdrache', color: '#a99be8', apart: true }, // comes by rules of its own (map/sky.js)
};

export const SPECIES = [
  { id: 'frostling', name: 'Frostling', category: 'ice', subject: 'math' },
  { id: 'schneeflitz', name: 'Schneeflitz', category: 'ice', subject: 'german' },
  { id: 'zapfenzahn', name: 'Zapfenzahn', category: 'ice', subject: 'english' },
  { id: 'glitzerfirn', name: 'Glitzerfirn', category: 'ice', subject: 'italian' },

  { id: 'sandschnauz', name: 'Sandschnauz', category: 'desert', subject: 'math' },
  { id: 'duenenhuepfer', name: 'Dünenhüpfer', category: 'desert', subject: 'german' },
  { id: 'sonnenschuppe', name: 'Sonnenschuppe', category: 'desert', subject: 'english' },
  { id: 'kaktuskralle', name: 'Kaktuskralle', category: 'desert', subject: 'italian' },

  { id: 'moosruecken', name: 'Moosrücken', category: 'forest', subject: 'math' },
  { id: 'blattwedel', name: 'Blattwedel', category: 'forest', subject: 'german' },
  { id: 'pilzhuetchen', name: 'Pilzhütchen', category: 'forest', subject: 'english' },
  { id: 'farnfluegel', name: 'Farnflügel', category: 'forest', subject: 'italian' },

  { id: 'plitschling', name: 'Plitschling', category: 'water', subject: 'math' },
  { id: 'wellenwusel', name: 'Wellenwusel', category: 'water', subject: 'german' },
  { id: 'perlenauge', name: 'Perlenauge', category: 'water', subject: 'english' },
  { id: 'seerosenschweif', name: 'Seerosenschweif', category: 'water', subject: 'italian' },

  { id: 'glutnase', name: 'Glutnase', category: 'fire', subject: 'math' },
  { id: 'funkenfloh', name: 'Funkenfloh', category: 'fire', subject: 'german' },
  { id: 'kohlebauch', name: 'Kohlebauch', category: 'fire', subject: 'english' },
  { id: 'flackerschweif', name: 'Flackerschweif', category: 'fire', subject: 'italian' },

  { id: 'kieselkopf', name: 'Kieselkopf', category: 'mountain', subject: 'math' },
  { id: 'gipfelgucker', name: 'Gipfelgucker', category: 'mountain', subject: 'german' },
  { id: 'felsenpurzel', name: 'Felsenpurzel', category: 'mountain', subject: 'english' },
  { id: 'echohorn', name: 'Echohorn', category: 'mountain', subject: 'italian' },

  // with a mane that flows (owner, 30 Dec 2026: their names, and "All sixteen")
  { id: 'wogenlocke', name: 'Wogenlocke', category: 'water', subject: 'math', maned: 'water' },
  { id: 'flammenlocke', name: 'Flammenlocke', category: 'fire', subject: 'german', maned: 'fire' },
  { id: 'sandlocke', name: 'Sandlocke', category: 'desert', subject: 'english', maned: 'sand' },
  { id: 'laubschopf', name: 'Laubschopf', category: 'forest', subject: 'italian', maned: 'forest' },

  // painted: whose painting they use; look: what makes them another kind (src/dragons/kinds.js)
  { id: 'skystorm', name: 'Wolkenwuschel', category: 'sky', subject: 'math', painted: 'schneeflitz', look: { element: 'lightning', horns: 'storm' } },
  { id: 'skymoon', name: 'Mondhörnchen', category: 'sky', subject: 'german', painted: 'wellenwusel', look: { element: 'night', horns: 'moon' } },
  { id: 'skystars', name: 'Sternschnupper', category: 'sky', subject: 'english', painted: 'funkenfloh', look: { element: 'metal', horns: 'stars', marks: 'star' } },
  { id: 'skyrainbow', name: 'Regenbogling', category: 'sky', subject: 'italian', painted: 'glitzerfirn', look: { element: 'rainbow', horns: 'rainbow' } },
];

// roll: 0..1 from the spawn. category: from the terrain under the dragon; without one
// (or with one this file does not know) every species can appear that has no rules of its own.
// near: ids of the species seen around there, one for every dragon. Of those that can appear the ones seen least do, so that twins do not stand side by side.
export function pickSpecies(roll, category, near = []) {
  const matching = SPECIES.filter((species) => species.category === category);
  const pool = matching.length > 0 ? matching : SPECIES.filter((species) => !CATEGORIES[species.category].apart);
  const seen = pool.map(({ id }) => near.filter((other) => other === id).length), least = Math.min(...seen);
  const free = pool.filter((_, i) => seen[i] === least);
  const share = Math.min(Math.max(Number(roll) || 0, 0), 1);
  return free[Math.min(Math.floor(share * free.length), free.length - 1)];
}
