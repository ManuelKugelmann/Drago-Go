// Adventure islands as data: a hand-laid map of one character per tile, and what is special on it.
// Ground:  ~ sea   , sand   . grass   T tree   R rock   = river
// Things (they stand on grass, the bridge spot on the river):
//   @ where the dragon starts      S shrine (the gems go here)     C chest (holds chests[n], in reading order)
//   b berry bush                   D gate (needs a key)            B bridge spot (two tasks build it)
//   G sleeping stone guardian (two tasks wake it)                  F the creature with a wish
// Every island must be finishable: tests/adventure.test.mjs plays each one to the end.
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
            '~===B====~,,,~~~',
            '~,......~~~~~~~~',
            '~,.b..C.,~~~~~~~',
            '~,,....,,~~~~~~~',
            '~~,,,,,,~~~~~~~~',
            '~~~~~~~~~~~~~~~~',
        ],
    },
];
