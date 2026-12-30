// What a single dragon is called: one word for what is special about it, the other half from the name of its kind or a word of the land it comes from, "Quarzpurzel", "Felsenkrone", "Waldhorn" (owner, 28 and 29 Dec 2026: names put together, linked to traits, with some chance,
// "2 parts only, increase variety"; 30 Dec: "Yes, switch them on. Tigerflitz should have stripes"). Frostling is short enough to stay whole: "Blaufrostling" is the owner's own example.
// Each first word stands as it joins what follows: "Funken", "Meeres". All of it is true of the dragon one sees and never judges its body or its face. A dragon keeps the name it has joined with, so a word can be taken out here at any time.

/** So many of a hundred are called like their kind. */
export const PLAIN = 6;

/** By what is seen all over it (dragon.look), from birth on: these stand first, before the half of its kind. */
export const TRAIT_WORDS = {
    element: {
        fire: ['Feuer', 'Glut', 'Funken', 'Lava'], ice: ['Eis', 'Frost', 'Reif', 'Winter'], earth: ['Erd', 'Lehm', 'Wurzel'], light: ['Licht', 'Sonnen', 'Weizen'], lightning: ['Blitz', 'Donner', 'Gewitter'],
        poison: ['Flieder', 'Veilchen', 'Lavendel'], metal: ['Silber', 'Eisen', 'Zinn'], wood: ['Holz', 'Rinden', 'Borken'], plasma: ['Beeren', 'Kirsch', 'Purpur'], night: ['Nacht', 'Mond', 'Dunkel'],
        tide: ['Blau', 'Wellen'], lagoon: ['Lagunen'], abyss: ['Tinten', 'Dunkel'], pearl: ['Perlen', 'Perlmutt'], blaze: ['Glut', 'Fackel'], cinder: ['Kohlen', 'Rauch'], russet: ['Kupfer', 'Fuchs'], amber: ['Honig', 'Gold'], // of those with manes
        dune: ['Dünen', 'Ocker'], canyon: ['Felsen', 'Klippen', 'Zimt'], salt: ['Hell', 'Glanz'], steppe: ['Steppen'], grove: ['Klee', 'Grün'], pine: ['Tannen', 'Fichten'], autumn: ['Herbst', 'Nuss'], birch: ['Birken', 'Silber'],
    },
    style: { soft: ['Nebel', 'Hell', 'Zart', 'Morgen'], deep: ['Schatten', 'Dunkel', 'Tinten', 'Abend'], dark: ['Dunkel', 'Schatten', 'Nacht'], sandy: ['Sand', 'Hell', 'Weizen'], silver: ['Silber', 'Nebel', 'Zinn'] },
    marks: { fawn: ['Tupfen', 'Tüpfel'], tiger: ['Streifen', 'Tiger'], leopard: ['Flecken', 'Luchs'] }, // only those seen from afar: a heart or a star lies under its wing
    skin: { beads: ['Perlen'], gator: ['Schuppen'], moss: ['Moos'], chameleon: ['Bunt'], smooth: ['Samt', 'Seiden'] },
};

/** What grows on it says more than all else: which mushroom, which leaves, ferns or crystals. */
export const GROWN_WORDS = {
    mushroom: { panther: ['Panther'], boletus: ['Stein', 'Nuss'], chanterelle: ['Gold', 'Trompeten'], parasol: ['Schirm'], morel: ['Morchel'], russula: ['Bunt'] },
    sort: {
        oak: ['Eichen'], maple: ['Ahorn'], ginkgo: ['Ginkgo'], willow: ['Weiden'], fiddle: ['Kringel'], maiden: ['Schleier'], // no 'Adler' for bracken: an Adlerflügel would be one of feathers
        quartz: ['Quarz', 'Kristall'], spar: ['Kristall'], rose: ['Rosen'], shard: ['Splitter', 'Kristall'],
    },
    sortTint: { amethyst: ['Amethyst'], emerald: ['Smaragd'], sapphire: ['Saphir'], honey: ['Honig'], smoke: ['Rauch'], gold: ['Gold'], copper: ['Kupfer'] },
};

/** By one thing that is seen on it: these stand last, behind the first half of its kind or a word of the land it comes from. */
export const SEEN_WORDS = {
    wingType: { feathers: ['feder', 'schwinge'], butterfly: ['falter'], dragonfly: ['libelle'], fins: ['flosse'], fingers: ['segler', 'gleiter'] },
    wings: { large: ['schwinge', 'segler'], small: ['flatterer'] },
    horns: { crown: ['krone'], antlers: ['geweih'], ram: ['horn'], ibex: ['horn'], antelope: ['horn'], bull: ['horn'], big: ['horn'], shield: ['schild'] },
    ears: { fennec: ['ohr', 'lauscher'], hare: ['löffel', 'lauscher'], fox: ['ohr'], lynx: ['ohr'], deer: ['lauscher'], hanging: ['ohr'], bat: ['ohr'] },
    crest: { swept: ['mähne'], mane: ['mähne'], comb: ['kamm'], tuft: ['schopf'] },
    ridge: { sail: ['segel'], plates: ['zacke'] },
    back: { sail: ['segel'], plates: ['zacke'] },
    plume: { fan: ['fächer'], tuft: ['quaste'], brush: ['pinsel'] },
    tail: { fan: ['fächer'], tuft: ['quaste'] },
    skirt: { ruff: ['kragen'], ruffs: ['kragen'], tail: ['ringel'] },
    gait: { four: ['stapfer', 'tapser', 'trapper'] },
    stature: { small: ['wichtel', 'knirps'] },
    claws: { long: ['tatze'], webbed: ['paddler'] },
    shape: { bigEyed: ['auge', 'blinzler'], snouty: ['schnute', 'schnüffler'] },
    lashes: { long: ['wimper'], swept: ['wimper'], feathers: ['wimper'] },
    fins: { cheek: ['fächer'] },
};

/** Words of the land it comes from (its category). */
export const LAND_WORDS = {
    ice: ['Schnee', 'Eis', 'Frost', 'Winter', 'Polar'], desert: ['Sand', 'Dünen', 'Wüsten', 'Sonnen', 'Oasen'], forest: ['Wald', 'Moos', 'Laub', 'Tau', 'Wiesen'], water: ['Wasser', 'Wellen', 'Fluss', 'Meeres', 'Regen'],
    fire: ['Feuer', 'Glut', 'Funken', 'Flammen', 'Lava'], mountain: ['Berg', 'Felsen', 'Stein', 'Gipfel', 'Alpen'], sky: ['Wolken', 'Himmels', 'Wind', 'Sternen', 'Luft'],
};

/** Both halves of the name of a kind, and other words that go before the second one: many of them make a word of their own, as Alpenhorn, Kometenschweif, Glückshütchen. The first six of Frostling are the owner's. */
export const KIND_WORDS = {
    frostling: { first: 'Frost', last: 'frostling', own: ['Blau', 'Schnee', 'Eis', 'Kristall', 'Reif', 'Hagel', 'Winter', 'Silber'] },
    schneeflitz: { first: 'Schnee', last: 'flitz', own: ['Pulver', 'Winter', 'Polar', 'Silber', 'Eis', 'Flocken', 'Nord', 'Wirbel'] },
    zapfenzahn: { first: 'Zapfen', last: 'zahn', own: ['Eis', 'Tannen', 'Fichten', 'Kiefern', 'Frost', 'Winter', 'Harz', 'Gletscher'] },
    glitzerfirn: { first: 'Glitzer', last: 'firn', own: ['Silber', 'Opal', 'Morgen', 'Sternen', 'Mond', 'Feen', 'Glanz', 'Winter'] },
    sandschnauz: { first: 'Sand', last: 'schnauz', own: ['Wüsten', 'Dünen', 'Gold', 'Quarz', 'Oasen', 'Ocker', 'Zimt', 'Staub'] },
    duenenhuepfer: { first: 'Dünen', last: 'hüpfer', own: ['Sand', 'Wander', 'Strand', 'Wind', 'Kupfer', 'Wüsten', 'Steppen', 'Abend'] },
    sonnenschuppe: { first: 'Sonnen', last: 'schuppe', own: ['Gold', 'Kupfer', 'Sand', 'Honig', 'Mittags', 'Sommer', 'Glanz', 'Safran'] },
    kaktuskralle: { first: 'Kaktus', last: 'kralle', own: ['Kugel', 'Oster', 'Stachel', 'Grün', 'Distel', 'Feigen', 'Agaven', 'Blüten'] },
    moosruecken: { first: 'Moos', last: 'rücken', own: ['Torf', 'Polster', 'Tau', 'Wald', 'Wiesen', 'Hügel', 'Flechten', 'Klee'] },
    blattwedel: { first: 'Blatt', last: 'wedel', own: ['Linden', 'Buchen', 'Klee', 'Hasel', 'Wald', 'Sommer', 'Erlen', 'Birken'] },
    pilzhuetchen: { first: 'Pilz', last: 'hütchen', own: ['Glücks', 'Wald', 'Herbst', 'Moos', 'Wiesen', 'Tau', 'Laub', 'Regen'] },
    farnfluegel: { first: 'Farn', last: 'flügel', own: ['Moos', 'Wald', 'Tau', 'Grün', 'Königs', 'Schatten', 'Wiesen', 'Laub'] },
    plitschling: { first: 'Plitsch', last: 'ling', own: ['Regen', 'Teich', 'Bach', 'Tau', 'Platsch', 'Tümpel', 'Schwapp', 'Spritz'] },
    wellenwusel: { first: 'Wellen', last: 'wusel', own: ['Meeres', 'See', 'Ufer', 'Fluss', 'Sturm', 'Blau', 'Gischt', 'Schaum'] },
    perlenauge: { first: 'Perlen', last: 'auge', own: ['Tau', 'Muschel', 'Tropfen', 'Lagunen', 'Korallen', 'Silber', 'Regen', 'Perlmutt'] },
    seerosenschweif: { first: 'Teich', last: 'schweif', own: ['Tau', 'Ufer', 'Schilf', 'Lotus', 'Blüten', 'Binsen', 'Wasser', 'Tümpel'] },
    glutnase: { first: 'Glut', last: 'nase', own: ['Abend', 'Morgen', 'Herd', 'Ofen', 'Feuer', 'Kamin', 'Lava', 'Zunder'] },
    funkenfloh: { first: 'Funken', last: 'floh', own: ['Sprüh', 'Gold', 'Feuer', 'Wunder', 'Honig', 'Tanz', 'Glüh', 'Knister'] },
    kohlebauch: { first: 'Kohlen', last: 'bauch', own: ['Ofen', 'Herd', 'Feuer', 'Nacht', 'Glut', 'Kessel', 'Lava', 'Kamin'] },
    flackerschweif: { first: 'Flacker', last: 'schweif', own: ['Glut', 'Herd', 'Kerzen', 'Fackel', 'Feuer', 'Laternen', 'Kometen', 'Fuchs'] },
    kieselkopf: { first: 'Kiesel', last: 'kopf', own: ['Bach', 'Fluss', 'Quarz', 'Ufer', 'Schiefer', 'Marmor', 'Murmel', 'Mosaik'] },
    gipfelgucker: { first: 'Gipfel', last: 'gucker', own: ['Alpen', 'Berg', 'Wolken', 'Tal', 'Sternen', 'Fern', 'Nebel', 'Himmels'] },
    felsenpurzel: { first: 'Felsen', last: 'purzel', own: ['Berg', 'Kalk', 'Geröll', 'Stein', 'Schotter', 'Hang', 'Kies', 'Klippen'] },
    echohorn: { first: 'Echo', last: 'horn', own: ['Berg', 'Wald', 'Alpen', 'Morgen', 'Höhlen', 'Klang', 'Nebel', 'Jubel'] },
    wogenlocke: { first: 'Wogen', last: 'locke', own: ['Gischt', 'Ufer', 'Meeres', 'See', 'Schaum', 'Wellen', 'Regen', 'Fluss'] },
    flammenlocke: { first: 'Flammen', last: 'locke', own: ['Zunder', 'Funken', 'Glut', 'Fackel', 'Feuer', 'Kerzen', 'Kometen', 'Abend'] },
    sandlocke: { first: 'Sand', last: 'locke', own: ['Dünen', 'Wirbel', 'Wüsten', 'Wind', 'Wander', 'Strand', 'Steppen', 'Oasen', 'Sommer', 'Staub', 'Mittags'] },
    laubschopf: { first: 'Laub', last: 'schopf', own: ['Moos', 'Blüten', 'Wald', 'Linden', 'Klee', 'Hasel', 'Wiesen', 'Sommer'] },
    skystorm: { first: 'Wolken', last: 'wuschel', own: ['Wind', 'Berg', 'Luft', 'Sturm', 'Nebel', 'Gewitter', 'Flausch', 'Regen'] },
    skymoon: { first: 'Mond', last: 'hörnchen', own: ['Nacht', 'Silber', 'Sichel', 'Glanz', 'Traum', 'Stern', 'Blau', 'Abend'] },
    skystars: { first: 'Stern', last: 'schnupper', own: ['Nacht', 'Feen', 'Nord', 'Fern', 'Glanz', 'Licht'] },
    skyrainbow: { first: 'Farben', last: 'bogling', own: ['Mittags', 'April', 'Himmels', 'Sonnen', 'Licht', 'Mai', 'Bunt', 'Tropfen'] },
};

/** Words of a colour: not for one that has come in other colours than its kind. */
export const COLOURED = ['Blau', 'Grün', 'Gold', 'Silber', 'Kupfer', 'Opal', 'Honig', 'Fuchs', 'Ocker', 'Zimt', 'Safran', 'Bunt'];

/** What both halves would make that is said of people to tease them, or of an ill eye or a bald head. */
export const NOT_SAID = ['Holzkopf', 'Weizenbauch', 'Schuppenkopf', 'Lehmkopf', 'Hohlkopf', 'Veilchenauge', 'Kirschauge', 'Kirschnase', 'Rindenkopf', 'Nebelkopf', 'Dunkelkopf', 'Splitterauge', 'Fleckenzahn', 'Rauchnase', 'Schneckennase', 'Fleckenauge', 'Schuppenauge', 'Rindenauge', 'Dunkelzahn', 'Schattenzahn', 'Lehmzahn', 'Purpurnase'];
