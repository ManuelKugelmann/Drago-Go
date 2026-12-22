// The storybook colours of the painted world. Shared by the map and by games that want to look like it.
export const WORLD_COLORS = {
    land: '#efe5c4',
    grass: '#b7d988',
    wood: '#8cc36c',
    water: '#78c6d8',
    sand: '#f2dc9f',
    ice: '#e6f5fa',
    wetland: '#a7d4b2',
    settled: '#cfe0a6',
    pitch: '#a6d27c',
    road: '#fff5d9',
    roadEdge: '#a98f5c',
    path: '#c4a171',
    rail: '#b5a890',
    wall: '#f3e2c0',
    roof: '#d9774f',
    roofLit: '#e58b60',
    roofShade: '#b65c3d',
    garden: '#a9d27f',
    hedge: '#6fa85a',
    text: '#6a5035',
    halo: '#fff5d9'
};

/** The same names in the colours of the 3D map: as rich as an anime background, for the haze takes a lot of it away. */
export const MAP_COLORS = {
    ...WORLD_COLORS,
    grass: '#93c04a',
    wood: '#5c9448',
    water: '#3da4c8',
    wetland: '#74b48a',
    settled: '#a9c063',
    pitch: '#7dba52',
    road: '#d9c79c',
    path: '#b98a55',
    garden: '#86b84c'
};
