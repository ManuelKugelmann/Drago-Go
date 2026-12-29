// What a single dragon is called: a word for what is special about it and the name of its kind, "Blaufrostling" (owner, 28 Dec 2026: names put together, linked to traits, with some chance).
// Each word stands as it joins the name: "Funken", "Meeres", is true of the dragon one sees, and never judges its body or its face. A dragon keeps the name it has joined with, so a word can be taken out here at any time.

/** shown: false until the owner has seen the names, all are called like their kind till then; plain: so many of a hundred are called like their kind; told: so many of the others by a trait, if they have one; widest: how long a name may be written on the smallest sign
 * (wideOf in src/care/naming.js); letters: class 1 reads it, so only so many in all, or a word of no more than `short` before a long name. */
export const NAMING = { shown: false, plain: 8, told: 60, widest: 11.2, letters: 17, short: 4 };

/** By what is seen on it (dragon.look). Only what it has from birth and keeps. */
export const TRAIT_WORDS = {
    element: {
        fire: ['Feuer', 'Glut', 'Funken', 'Lava'], ice: ['Eis', 'Frost', 'Reif', 'Winter'], earth: ['Erd', 'Lehm', 'Wurzel'], light: ['Licht', 'Sonnen', 'Weizen'], lightning: ['Blitz', 'Donner', 'Gewitter'],
        poison: ['Pflaumen', 'Flieder', 'Veilchen'], metal: ['Silber', 'Eisen', 'Zinn'], wood: ['Holz', 'Rinden', 'Borken'], plasma: ['Beeren', 'Kirsch', 'Purpur'], night: ['Nacht', 'Mond', 'Dunkel'],
    },
    style: { soft: ['Nebel', 'Hell'], deep: ['Dämmer', 'Dunkel'] },
    marks: { dapples: ['Tupfen', 'Tüpfel'], stripes: ['Streifen', 'Tiger'], rosettes: ['Flecken', 'Luchs'], heart: ['Herz'], star: ['Stern'], snowflake: ['Flocken'] },
    skin: { beads: ['Perlen'], gator: ['Schuppen'], moss: ['Moos'], chameleon: ['Bunt'], smooth: ['Samt', 'Seiden'] },
    wingType: { feathers: ['Feder'], butterfly: ['Falter'], dragonfly: ['Libellen'], fins: ['Flossen'], leaves: ['Laub'], oak: ['Laub'], willow: ['Laub'], ginkgo: ['Laub'], fronds: ['Farn'], crystal: ['Kristall'], shards: ['Kristall'], rose: ['Kristall'] },
    horns: { crown: ['Kronen'], antlers: ['Hirsch'], ram: ['Widder'], ibex: ['Steinbock'], antelope: ['Gazellen'] },
    back: { sail: ['Segel'], plates: ['Zacken'] },
    tail: { fan: ['Fächer'], tuft: ['Quasten'] },
};

/** What grows on it says more than all else: which mushroom, which leaves, ferns or crystals. */
export const GROWN_WORDS = {
    mushroom: { panther: ['Panther'], boletus: ['Stein', 'Herren'], chanterelle: ['Gold', 'Trompeten'], parasol: ['Schirm'], morel: ['Morchel'], russula: ['Bunt'] },
    sort: {
        oak: ['Eichen'], maple: ['Ahorn'], ginkgo: ['Ginkgo'], willow: ['Weiden'], fiddle: ['Kringel', 'Schnecken'], maiden: ['Schleier'], bracken: ['Adler'],
        quartz: ['Quarz', 'Kristall'], spar: ['Kristall'], rose: ['Rosen'], shard: ['Splitter', 'Kristall'],
    },
    sortTint: { amethyst: ['Amethyst'], emerald: ['Smaragd'], sapphire: ['Saphir'], honey: ['Honig'], smoke: ['Rauch'], gold: ['Gold'], copper: ['Kupfer'] },
};

/** What suits every dragon of a kind; many of them are words of their own: Neuschnee, Abendglut, Glückspilz. The six of Frostling are the owner's. */
export const KIND_WORDS = {
    frostling: ['Blau', 'Schnee', 'Eis', 'Kristall', 'Reif', 'Hagel'],
    schneeflitz: ['Neu', 'Pulver', 'Tief', 'Winter', 'Polar', 'Silber'],
    zapfenzahn: ['Eis', 'Tannen', 'Fichten', 'Kiefern', 'Frost', 'Winter'],
    glitzerfirn: ['Silber', 'Eis', 'Opal', 'Morgen', 'Stern', 'Winter'],
    sandschnauz: ['Treib', 'Flug', 'Quarz', 'Gold', 'Dünen', 'Wüsten'],
    duenenhuepfer: ['Wander', 'Sichel', 'Strand', 'Sand', 'Kupfer', 'Wind'],
    sonnenschuppe: ['Gold', 'Glut', 'Früh', 'Sand', 'Süd', 'Mai'],
    kaktuskralle: ['Kugel', 'Oster', 'Sand', 'Grün', 'Mai'],
    moosruecken: ['Torf', 'Polster', 'Tau', 'Quell', 'Wald', 'Wiesen'],
    blattwedel: ['Linden', 'Buchen', 'Klee', 'Hasel', 'Wald', 'Sommer'],
    pilzhuetchen: ['Glücks', 'Wald', 'Herbst', 'Moos', 'Wiesen'],
    farnfluegel: ['Königs', 'Rippen', 'Baum', 'Moos', 'Wald', 'Tau'],
    plitschling: ['Regen', 'Teich', 'See', 'Bach', 'Tau', 'Quell'],
    wellenwusel: ['Meeres', 'See', 'Ufer', 'Fluss', 'Sturm', 'Blau'],
    perlenauge: ['Tau', 'Fluss', 'Muschel', 'Flieder', 'Regen', 'Bach'],
    seerosenschweif: ['Tau', 'Ufer', 'Tal', 'Wild', 'Juli', 'Mai'],
    glutnase: ['Abend', 'Morgen', 'Rot', 'Herd', 'Ofen', 'Feuer'],
    funkenfloh: ['Sprüh', 'Gold', 'Feuer', 'Wunder', 'Honig', 'Tanz'],
    kohlebauch: ['Holz', 'Stein', 'Herd', 'Zeichen', 'Feuer', 'Nacht'],
    flackerschweif: ['Glut', 'Herd', 'Rot', 'Ofen'],
    kieselkopf: ['Bach', 'Fluss', 'Stein', 'Quarz', 'Grau', 'Ufer'],
    gipfelgucker: ['Alpen', 'Berg', 'Fels', 'Tal', 'Stein', 'Wind'],
    felsenpurzel: ['Sand', 'Kalk', 'Berg', 'Lehm', 'Rost', 'Stein'],
    echohorn: ['Berg', 'Wald', 'Tal', 'Alpen', 'Morgen', 'Höhlen'],
    skystorm: ['Wind', 'Berg', 'Luft', 'Flug', 'Föhn'],
    skymoon: ['Voll', 'Halb', 'Neu', 'Nacht', 'Glanz', 'Blau'],
    skystars: ['Leit', 'Fix', 'Feen', 'Nord', 'Früh'],
    skyrainbow: ['Juli', 'April', 'Mai', 'Juni', 'Früh', 'Nebel'],
};

/** Words of a colour: not for one that has come in the colours of an element. */
export const COLOURED = ['Blau', 'Rot', 'Grün', 'Grau', 'Gold', 'Silber', 'Kupfer', 'Rost', 'Opal', 'Honig', 'Fuchs', 'Salbei', 'Flieder'];
