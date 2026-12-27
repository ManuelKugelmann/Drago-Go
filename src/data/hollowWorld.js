// The hollow world: a land inside the earth, invented, that a child walks through by tapping. For the game it is a piece of the map like any other. It lies in the
// middle of the ocean, where nobody ever is, and comes with the game as a file of its own (scripts/area/invent.mjs makes it out of scripts/area/invent/hollow.mjs).
export const HOLLOW = {
    /** Its middle, and the gate in the southern wall of its first valley, where one comes in. */
    middle: { lat: 46.0427, lon: -32.0361 },
    start: { lat: 46.0327, lon: -32.0361 },
    file: 'map/hollow.bin',
    /** What its ground looks like from far away: a picture as wide and high as `reach` metres to each side of the middle, so many points a side: in the upper half the colours, in the lower
     *  one how far outside of the valleys a point lies, `step` metres a tone from `least` on (scripts/area/invent.mjs). */
    afar: { file: 'map/hollow-ground.png', reach: 4800, side: 256, least: -160, step: 4 },
    /** So far from the middle, metres, a place no longer counts as being in there. */
    ends: 60_000,
    /**
     * Its valleys: a wide one with a lake, and around it one for every kind of dragon. x, y: metres east and north of the middle of the land; r: so far from the middle of the valley its walls begin, now nearer, now farther (rough, seed: src/map/rims.js);
     * lives: the category of the dragons most of which are at home there (null: whoever likes the ground); name: what the child is told when it comes there for the first time.
     */
    valleys: [
        { id: 'lake', x: 0, y: 0, r: 1500, rough: 0.1, seed: 11, lives: null, name: 'das Seetal' },
        { id: 'ice', x: -1950, y: 2250, r: 900, rough: 0.24, seed: 17, lives: 'ice', name: 'das Eistal' },
        { id: 'mountain', x: 150, y: 3000, r: 850, rough: 0.2, seed: 29, lives: 'mountain', name: 'das Felsental' },
        { id: 'desert', x: 2050, y: 1950, r: 880, rough: 0.22, seed: 44, lives: 'desert', name: 'das Sandtal' },
        { id: 'sky', x: 2950, y: 50, r: 880, rough: 0.2, seed: 58, lives: 'sky', name: 'das Windtal' },
        { id: 'fire', x: 2150, y: -1900, r: 860, rough: 0.24, seed: 63, lives: 'fire', name: 'das Gluttal' },
        { id: 'water', x: -2050, y: -2050, r: 900, rough: 0.18, seed: 71, lives: 'water', name: 'das Inseltal' },
        { id: 'forest', x: -2900, y: -150, r: 900, rough: 0.24, seed: 85, lives: 'forest', name: 'das Waldtal' },
    ],
    /** On this side of the walls one can walk up to so many metres before them. */
    before: 80,
    /** The ways through the rock from valley to valley: half so wide, and where their middle runs, from inside the one to inside the other. */
    passes: {
        half: 52,
        lines: [
            [[-720, 1090], [-960, 1270], [-1190, 1470], [-1530, 1805]],
            [[420, 1010], [520, 1300], [430, 1620], [310, 1930], [240, 2340]],
            [[840, 960], [1060, 1130], [1280, 1250], [1480, 1430], [1610, 1590]],
            [[1150, 90], [1420, 190], [1760, 210], [2080, 130], [2340, 70]],
            [[860, -850], [1080, -990], [1320, -1150], [1520, -1330], [1690, -1500]],
            [[-960, -720], [-1160, -930], [-1330, -1170], [-1480, -1410], [-1640, -1590]],
            [[-1230, 260], [-1500, 130], [-1800, -40], [-2050, -120], [-2290, -140]],
            [[-1370, 2450], [-1080, 2560], [-820, 2660], [-600, 2740], [-430, 2810]],
            [[2310, 1410], [2400, 1190], [2500, 1000], [2620, 780], [2700, 620]],
            [[2380, -1340], [2450, -1130], [2560, -930], [2640, -740], [2720, -520]],
            [[-2650, -710], [-2560, -920], [-2470, -1110], [-2390, -1310], [-2290, -1490]],
        ],
    },
};
