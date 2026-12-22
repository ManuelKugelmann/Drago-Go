// What the numbers in the offline base map stand for, in the names of the OpenMapTiles schema that the game's rules
// and the drawing read (terrain.js, publicLand.js, tiles/ask.js). The numbers are part of the file: never change
// one, only add at the end. Pure data.

/** A cell of the land grid. 0: nothing known (outside Bavaria). */
export const AREA_CLASSES = [
    null,
    { layer: 'landcover', class: 'farmland' },
    { layer: 'landcover', class: 'grass' },
    { layer: 'landcover', class: 'wood' },
    { layer: 'landuse', class: 'residential' },
    { layer: 'water', class: 'lake' },
    { layer: 'landcover', class: 'rock' },
    { layer: 'landcover', class: 'wetland' },
    { layer: 'landuse', class: 'industrial' },
    { layer: 'landcover', class: 'grass', props: { subclass: 'park' } },
    { layer: 'landcover', class: 'ice' },
    { layer: 'landcover', class: 'sand' }
];

/** The order areas are handed out in, bottom first, as the map is drawn: open land, what grows, bare ground, built land, water. */
export const AREAS_BOTTOM_UP = [1, 2, 9, 3, 7, 6, 11, 10, 4, 8, 5];

/** A line: streams and rivers first, then ways from the smallest up, the railway last – the order they are handed out in. */
export const LINE_CLASSES = [
    { layer: 'waterway', class: 'stream' },
    { layer: 'waterway', class: 'canal' },
    { layer: 'waterway', class: 'river' },
    { layer: 'transportation', class: 'path' },
    { layer: 'transportation', class: 'track' },
    { layer: 'transportation', class: 'service' },
    { layer: 'transportation', class: 'minor' },
    { layer: 'transportation', class: 'tertiary' },
    { layer: 'transportation', class: 'secondary' },
    { layer: 'transportation', class: 'primary' },
    { layer: 'transportation', class: 'trunk' },
    { layer: 'transportation', class: 'motorway' },
    { layer: 'transportation', class: 'rail' }
];
