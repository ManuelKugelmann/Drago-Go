// Adventure levels as data: a hand-laid map of one character per tile, and what is special on it.
// Ground:  ~ sea   , sand   . grass   T tree   R rock   = river
// With theme 'cave' the same signs are: ~ rock wall   , gravel   . cave floor   T stalagmite   = dark water;
// `berry` names what grows on the bushes there (a feminine word whose plural adds -n);
// `rocks: 'crystal'` paints the rocks (R) as crystals.
// openAdventure({ level }) opens a level by its id; without one the levels take turns.
// Things (they stand on grass, the bridge spot on the river):
//   @ where the dragon starts      S shrine (the gems go here)     C chest (holds chests[n], in reading order)
//   b berry bush                   D gate (needs a key)            B bridge spot (two tasks build it)
//   G sleeping stone guardian (two tasks wake it)                  F the creature with a wish
//   X the secret: a glitter crystal off the way, behind a harder task; nobody needs it to finish
//   E exit: the way out of a cave, open once the shrine is full (a level without one ends at the shrine)
// Things block the way, so in a tunnel one tile wide they stand in a niche or at its end.
// Every level must be finishable: tests/adventure.test.mjs plays each one to the end.
export const ISLANDS = [
    {
        id: 'four-stones',
        name: 'Insel der vier Steine',
        gems: 4, // gems the shrine wants
        wish: 3, // berries the creature wants
        creature: 'Moosling',
        chests: ['gem', 'gem', 'key', 'gem'],
        rows: [
            '~~~~~~~~~~~~~~~~',
            '~~,,,,,~~~,,,,~~',
            '~,.b..T~~,..C.,~',
            '~,..C.TT=,....,~',
            '~,....TT=TTTGTT~',
            '~RTTDTTT=.....,~',
            '~,......=..b..,~',
            '~,..b...B....F,~',
            '~,C.....=.....,~',
            '~,.@....=..b..,~',
            '~,....S.=TT...,~',
            '~,......=,.b.,~~',
            '~===B====~,X,~~~',
            '~,......~~~~~~~~',
            '~,.b..C.,~~~~~~~',
            '~,,....,,~~~~~~~',
            '~~,,,,,,~~~~~~~~',
            '~~~~~~~~~~~~~~~~',
        ],
    },
    {
        id: 'sea',
        name: 'Das Höhlenmeer',
        theme: 'cave',
        berry: 'Glühbeere',
        gems: 3,
        wish: 3,
        creature: 'Glimmling',
        chests: ['gem', 'gem', 'key'],
        rows: [
            '~~~~~~~~~~~~~~~~',
            '~..b.~~~~~~..C.~',
            '~....~~~~~~....~',
            '~.C..D...F.G...~',
            '~~~~~~..b...~~~~',
            '~~~~~~,,,,,,~~~~',
            '~======B=======~',
            '~======.BX=====~',
            '~======B=======~',
            '~,,,,,,,,,,,,,,~',
            '~..b......T..b.~',
            '~...@.....T....~',
            '~.......S...C..~',
            '~~..T.......~~~~',
            '~~~.....b.E~~~~~',
            '~~~~~~~~~~~~~~~~',
        ],
    },
    {
        id: 'cavern',
        name: 'Die Tropfsteingänge',
        theme: 'cave',
        berry: 'Glühbeere',
        gems: 3,
        wish: 3,
        creature: 'Glimmling',
        chests: ['gem', 'key', 'gem'],
        rows: [
            '~~~~~~~~~~~~~~~~',
            '~.....~~~..C..~~',
            '~.b.S.~~~.....~~',
            '~.....~~~~~G~~~~',
            '~~.~~~~~b~~.~~~~',
            '~~.~~.......E~~~',
            '~~.~~.~~~~~~~~~~',
            '~~....~~~..F..~~',
            '~~D~~~~~~.....~~',
            '~X.~~~~~~..b..~~',
            '~~.~~~~~~~.~~~~~',
            '~.....~=~.....~~',
            '~.@.C.,B,...C.~~',
            '~.b...~=~..b..~~',
            '~~~~~~~=~~~~~~~~',
            '~~~~~~~~~~~~~~~~',
        ],
    },
    {
        id: 'crystal',
        name: 'Die Kristallhalle',
        theme: 'cave',
        rocks: 'crystal',
        berry: 'Glühbeere',
        gems: 4,
        wish: 3,
        creature: 'Glimmling',
        chests: ['gem', 'gem', 'gem', 'key'],
        rows: [
            '~~~~~~~~~~~~~~~~',
            '~~~....S....~~~~',
            '~~..R......R..~~',
            '~..C...........~',
            '~.R..b....b..R.~',
            '~......==......~',
            '~..R..BX==..R..~',
            '~......==......~',
            '~~~~.~~~~~~~~~~~',
            '~..C..~~~~..C..~',
            '~.....~~~~.....~',
            '~~D~~~~~~~~~G~~~',
            '~.....~=~......~',
            '~.@.C.,B,..F...~',
            '~.b...~=~.b..bE~',
            '~~~~~~~~~~~~~~~~',
        ],
    },
];
