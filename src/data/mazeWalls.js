// Made by scripts/build-maze.py: the ways in of the painted walls of "Rechenhöhle" (public/art/maze/wall-<how many>.webp), in units of the sheet of
// src/games/maze/layout.js. at: middle; half: half its width; high: from the threshold up. The wall reaches so far to both sides of the middle, up and down.
export const WALL = {reach: 205, tall: 146, foot: 16, rise: 300};
export const WAYS_IN = {
    2: [{at: 96, half: 61.2, high: 66.6}, {at: 270, half: 44.5, high: 65.3}],
    3: [{at: 56, half: 28.6, high: 52.0}, {at: 178, half: 51.9, high: 78.8}, {at: 302, half: 27.7, high: 42.9}],
    4: [{at: 42, half: 27.3, high: 41.1}, {at: 134, half: 44.5, high: 47.1}, {at: 230, half: 28.6, high: 52.0}, {at: 316, half: 23.3, high: 36.9}],
    5: [{at: 34, half: 23.3, high: 36.9}, {at: 106, half: 27.3, high: 41.1}, {at: 180, half: 27.7, high: 42.9}, {at: 254, half: 28.6, high: 52.0}, {at: 325, half: 27.3, high: 41.1}],
};
