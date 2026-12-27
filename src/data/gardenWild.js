// What grows wild in the garden, area by area, until the first thing of the area is built there: [picture (public/art/sprites/, or with its folder from anywhere in public/art/), x, y of its
// foot in the scene, size of the picture, whether it is turned round]. Reeds only where it is wet. The place of the nest stays free: it is
// the first thing to build.
export const WILD = {
    nest: [
        ['bush', 40, 418, 112], ['fern', 104, 424, 84], ['grass-tall', 66, 434, 80], ['grass-seed', 236, 396, 78], ['grass-tall', 274, 402, 78, true],
        ['bush-wide', 398, 416, 132], ['grass-seed', 340, 410, 82, true], ['fern', 348, 436, 86, true], ['grass-tall', 420, 434, 86], ['clover', 384, 444, 56],
    ],
    pond: [
        ['reeds', 500, 438, 104], ['encounter/reeds-2', 546, 444, 100], ['grass-tall', 522, 454, 84], ['bush-tall', 730, 434, 122], ['fern', 676, 444, 88, true], ['grass-tall', 744, 452, 88],
        ['encounter/reeds-2', 566, 518, 116], ['reeds', 610, 512, 94, true], ['fern', 640, 530, 82], ['grass-tall', 588, 536, 82, true], ['flowers-blue', 676, 540, 62],
    ],
    meadow: [
        ['bush', 846, 412, 118, true], ['grass-seed', 924, 408, 90], ['fern', 902, 424, 86], ['grass-tall', 862, 432, 88, true],
        ['bush-wide', 1096, 422, 146], ['grass-seed', 1152, 426, 88, true], ['fern', 1036, 430, 84, true], ['grass-tall', 1112, 444, 90], ['flowers-poppy', 1062, 448, 62],
        ['flowers', 936, 502, 82], ['grass-tall', 984, 512, 80], ['clover', 902, 514, 58], ['grass-tall', 1068, 530, 78, true], ['flowers-poppy', 1106, 528, 66],
    ],
    tree: [
        ['bush', 1258, 394, 122], ['adventure/berry-bush-empty', 1336, 402, 112], ['fern', 1206, 412, 88], ['grass-tall', 1290, 418, 90], ['grass-seed', 1392, 408, 88], ['fern', 1364, 422, 84, true],
        ['fern', 1300, 486, 88], ['grass-tall', 1350, 492, 82, true], ['clover', 1258, 494, 58],
    ],
    berries: [
        ['grass-seed', 1492, 402, 86], ['bush-tall', 1550, 394, 120], ['fern', 1612, 410, 88], ['grass-tall', 1572, 418, 90], ['bush-wide', 1722, 406, 134, true], ['berry-bush', 1660, 430, 112],
        ['grass-tall', 1744, 428, 88, true], ['grass-seed', 1780, 416, 88], ['fern', 1600, 512, 88, true], ['grass-tall', 1646, 520, 84], ['flowers', 1692, 516, 76], ['clover', 1562, 526, 58],
    ],
};

// Tufts of grass before the feet of what was built: [x, size] around the place of the thing, in the units of its shape.
export const TUFTS = {
    bench: [[-43, 17], [-31, 12], [32, 13], [43, 18]],
    arch: [[-51, 20], [-38, 15], [38, 16], [50, 21]],
};
