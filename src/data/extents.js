// How much room a painted thing takes on the ground (src/space/): beside its picture, not in it.
// foot: how wide it stands, as a share of its picture's width (measured a little above its lowest painted line).
// deep: how deep it is, as a share of that foot (the artist's numbers): a bush is nearly as deep as wide, reeds are a thin row.
// tall: how much of its picture's height is solid; a tree is only its trunk and roots for what stands on the ground.
// touches: it may touch its like (two clouds). grows: it is a plant; on paving only a low one stands, in a joint.
// sunk: so much of its height lies in the ground. runs: over so much of it it goes over into the ground (else scene3d/rooted.js). shade: how strong the shadow at its foot is. soft: how softly.
// fades: so broad are its two sides, as a share of its picture's width, where it is painted running out into nothing.
// takes: so much of the ground's own colour it takes on, 0 to 1: the same heap is pale in one desert and red in another.
const built = { sunk: 0.03, shade: 1, soft: 0.7 };
const round = (foot, tall = 0.8) => ({ foot, deep: 0.8, tall, sunk: 0.22, shade: 0.7, soft: 0.4 });
const block = (foot) => ({ ...round(foot), sunk: 0.18 }); // a rock with a broad foot
const heap = (foot) => ({ foot, deep: 0.6, tall: 0.7, sunk: 0.14, runs: 0.175, shade: 0, soft: 0.8 }); // of the ground itself: it grows out of it
const thin = (foot, deep = 0.3) => ({ foot, deep, tall: 0.6, sunk: 0.07, shade: 0.35, soft: 0.6 });
const loose = (foot, sunk = 0.05) => ({ foot, deep: 0.7, tall: 0.8, sunk, runs: sunk / 2, shade: 1, soft: 0.7 }); // it lies on the floor and has its own lower side
const trunk = (foot) => ({ foot, deep: 1, tall: 0.5, grows: true, sunk: 0.03, shade: 0.7, soft: 0.6 });
const plant = (extent) => ({ ...extent, grows: true });
const shrub = (foot) => plant({ ...round(foot), sunk: 0.07 });

export const EXTENTS = {
    'encounter/well': { ...built, foot: 0.72, deep: 1, tall: 0.9 }, 'encounter/well-snow': { ...built, foot: 0.72, deep: 1, tall: 0.9 },
    'encounter/haystack': { ...built, foot: 0.78, deep: 1, tall: 0.85, shade: 0.7 }, 'encounter/haystack-snow': { ...built, foot: 0.78, deep: 1, tall: 0.85, shade: 0.7 },
    'encounter/cactus': plant({ ...built, foot: 0.25, deep: 1, tall: 0.9, shade: 0.7 }),
    'encounter/bush': shrub(0.82),
    'encounter/bush-snow': shrub(0.82),
    'sprites/bush-wide': shrub(0.9),
    'sprites/bush-tall': shrub(0.9),
    'encounter/berry-bush': shrub(0.8),
    'encounter/berry-tub': { ...built, foot: 0.56, deep: 1, tall: 0.9 }, 'encounter/berry-tub-snow': { ...built, foot: 0.56, deep: 1, tall: 0.9 }, // on paving: it brings its own earth
    'adventure/snow-bush': shrub(0.81), 'adventure/snow-bush-empty': shrub(0.81),
    'encounter/rock': round(0.59),
    'encounter/rock-snow': round(0.59),
    'encounter/rock-sand': round(0.59),
    'encounter/rock-fire': round(0.59),
    'adventure/snow-rock': round(0.72),
    'encounter/rock-2': block(0.7),
    'encounter/rock-3': block(0.74),
    'encounter/rock-sand-2': block(0.7),
    'encounter/rock-sand-3': block(0.74),
    'encounter/rock-fire-2': block(0.7),
    'encounter/rock-fire-3': block(0.74),
    'adventure/snow-rock-2': block(0.71),
    'adventure/snow-rock-3': block(0.73),
    'encounter/sand': { ...heap(0.73), takes: 0.8 },
    'encounter/waterline': { ...heap(0.75), sunk: 0.46, runs: 0.58, takes: 0.9 }, // the water round what stands in it (scripts/draw-waterline.py)
    'encounter/spikes-fire': heap(0.92),
    'encounter/spikes-fire-slim': heap(0.99),
    'encounter/cloud-high': { ...heap(0.66), touches: true, takes: 0.5, fades: 0.08 },
    'encounter/cloud-wide': { ...heap(0.69), touches: true, takes: 0.5 },
    'encounter/reeds': plant(thin(0.77)),
    'encounter/reeds-2': plant(thin(0.62)),
    'garden/things/reeds-green': plant(thin(0.72)),
    'encounter/barley': plant({ ...thin(0.66, 0.45), tall: 0.7 }),
    'encounter/barley-low': plant(thin(0.72, 0.45)),
    'encounter/poppies': plant(thin(0.7)),
    'encounter/grass': plant(thin(0.54)),
    'base/hang-1': plant({ foot: 0.5, deep: 0.3, tall: 1, sunk: 0, runs: 0, shade: 0, soft: 0.5 }), // it hangs, and has no foot
    'encounter/flowers': plant(thin(0.65)),
    'plants/fern': shrub(0.75), 'plants/fern-2': shrub(0.8),
    'plants/dwarf-pine': shrub(0.54), 'plants/heather': shrub(0.8), 'plants/heather-2': shrub(0.8),
    'plants/iris': plant(thin(0.4, 0.5)),
    'plants/dry-shrub': plant(thin(0.5, 0.9)), 'plants/dry-shrub-2': plant(thin(0.5, 0.9)),
    'plants/frost-grass': plant(thin(0.54)),
    'plants/anemones': plant(thin(0.64, 0.5)),
    'sprites/clover': shrub(0.76), 'sprites/fern': shrub(0.7), 'adventure/spot-leaf-tangle': shrub(0.66), 'sprites/grass-seed': plant(thin(0.46)), 'sprites/grass-tall': plant(thin(0.46)),
    'sprites/valley-mushroom': plant(thin(0.66, 0.8)), 'sprites/valley-mushrooms': plant(thin(0.85, 0.8)),
    'adventure/berry-bush-empty-2': shrub(0.86), 'adventure/snow-bush-empty-2': shrub(0.86), 'adventure/desert-bush-empty-2': plant({ ...built, foot: 0.12, deep: 1, tall: 0.9, shade: 0.7 }),
    'garden/plant-1': plant(thin(0.57)),
    'garden/plant-2': plant(thin(0.71)),
    'garden/plant-3': plant(thin(0.62)),
    'garden/plant-4': plant(thin(0.78)),
    'sprites/fence': { ...thin(0.91, 0.1), ...built }, 'garden/things/fence-wood': { ...thin(0.94, 0.06), ...built, shade: 0.45 },
    'garden/things/bench-wood': { ...thin(0.84, 0.3), ...built, shade: 0.5 }, 'farm/hive': { ...built, foot: 0.7, deep: 1, tall: 0.95, shade: 0.7 },
    'sprites/tree-apple': trunk(0.48),
    'sprites/tree-blossom': trunk(0.37),
    'sprites/tree-fir': trunk(0.38),
    'sprites/tree-linden': trunk(0.42),
    'sprites/tree-oak': trunk(0.37), 'sprites/tree-oak-bare': trunk(0.37),
    'sprites/tree-poplar': trunk(0.16),
    'sprites/tree-beech': trunk(0.18),
    'sprites/tree-elm': trunk(0.36),
    'sprites/tree-spruce': trunk(0.43),
    'adventure/snow-fir': trunk(0.4), 'adventure/snow-fir-2': trunk(0.4),
    // the rubble of the caverns (data/rubble.js), whole, cracked and what is left of it
    ...Object.fromEntries(Object.entries({ 'boulder-1': loose(0.71), 'boulder-2': loose(0.66), 'boulder-3': loose(0.68), crystal: loose(0.74), log: loose(0.88, 0.08) }).flatMap(([kind, extent]) => ['', '-cracked', '-rest'].map((end) => [`clear/${kind}${end}`, extent]))),
};
/** What no line above names: as a bush. */
export const EXTENT = round(0.7);

/** What of a dragon stands on the ground, as shares of its height: its feet, not head, wings or tail. From its foot point: to each side, to the back, to the front. */
export const DRAGON_FEET = { side: 0.175, back: 0.225, front: 0.06, tall: 0.2 };
