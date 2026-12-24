// Where the caverns open in the rock of the home. Placed by hand, large and small, high and low, so that it looks grown: once for upright windows
// and once for wide ones. Every cavern of ROOMS (data/base.js) has its place from the beginning, so nothing moves when a new one is dug.
// wide, high: of the rock, in its own units; sites: id -> [x of the middle, y of the ground in the opening, width of the painted opening].
export const ROCKS = {
    upright: {
        wide: 360, high: 612,
        sites: {
            gate: [44, 104, 76], play: [168, 116, 132], 'cave-forest': [302, 128, 92],
            pantry: [86, 224, 156], nook: [214, 246, 80], 'cave-mountain': [310, 240, 88],
            nest: [62, 362, 112], 'cave-ice': [172, 352, 94], nest2: [290, 338, 118],
            'cave-water': [286, 438, 130], 'cave-desert': [164, 452, 104], nest3: [54, 480, 80],
            sea: [106, 584, 168], 'cave-fire': [244, 588, 74],
        },
    },
    wide: {
        wide: 800, high: 282,
        sites: {
            gate: [44, 116, 78], play: [156, 128, 134], 'cave-forest': [286, 128, 88], pantry: [408, 122, 150], 'cave-ice': [534, 118, 96], 'cave-water': [652, 100, 128], 'cave-mountain': [752, 132, 90],
            nest: [66, 262, 108], sea: [206, 246, 158], nook: [330, 264, 84], 'cave-desert': [434, 246, 104], 'cave-fire': [530, 266, 74], nest2: [634, 238, 122], nest3: [748, 268, 86],
        },
    },
};
