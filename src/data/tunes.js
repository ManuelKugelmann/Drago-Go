// The little tunes of the game, as data. Played by src/sound.js when the matching event happens.

/** C major pentatonic from C5: every combination of these sounds friendly. */
export const NOTES = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];

/** Event name -> steps into NOTES, seconds between notes, loudness; pluck = short and dry. */
export const TUNES = {
    'task:solved': { steps: [2, 4], gap: 0.09, volume: 0.5 },
    'berries:picked': { steps: [5], gap: 0, volume: 0.45, pluck: true },
    'dragon:fed': { steps: [1, 0], gap: 0.1, volume: 0.4, pluck: true },
    'game:won': { steps: [0, 2, 4, 5], gap: 0.1, volume: 0.5 },
    'friend:new': { steps: [0, 2, 4, 5, 7], gap: 0.11, volume: 0.55 },
    'egg:found': { steps: [2, 5, 4], gap: 0.16, volume: 0.4 },
    'quest:done': { steps: [4, 5, 7], gap: 0.1, volume: 0.5 },
    'chapter:full': { steps: [2, 4, 5, 4, 7], gap: 0.12, volume: 0.5 },
    'valley:found': { steps: [0, 3, 5, 7], gap: 0.13, volume: 0.45 },
    'island:done': { steps: [0, 4, 2, 5, 4, 7], gap: 0.12, volume: 0.55 },
    // the cave of numbers: past a sign, a crystal, a dead end
    'maze:sign': { steps: [3], gap: 0, volume: 0.28, pluck: true },
    'maze:lamp': { steps: [4, 5, 7], gap: 0.07, volume: 0.42 },
    'maze:dead': { steps: [1, 0], gap: 0.16, volume: 0.28 },
    // the kitchen: something falls into the pot, it is right, it is not yet
    'kitchen:drop': { steps: [2], gap: 0, volume: 0.26, pluck: true },
    'kitchen:right': { steps: [2, 4, 5], gap: 0.08, volume: 0.42 },
    'kitchen:off': { steps: [2, 1], gap: 0.14, volume: 0.26 },
    // the shelf: a crate fits, it does not, the shelf is full
    'tidy:right': { steps: [1, 4], gap: 0.07, volume: 0.36 },
    'tidy:off': { steps: [2, 1], gap: 0.14, volume: 0.24 },
    'tidy:shelf': { steps: [0, 2, 4, 5], gap: 0.08, volume: 0.42 },
    // the old machine: it is set going, the gate goes up, it stops
    'gears:run': { steps: [0, 1, 0, 1], gap: 0.12, volume: 0.2, pluck: true },
    'gears:right': { steps: [1, 3, 5], gap: 0.08, volume: 0.4 },
    'gears:off': { steps: [2, 1], gap: 0.14, volume: 0.24 },
    'room:photo': { steps: [4, 7], gap: 0.05, volume: 0.24 },
    'room:right': { steps: [1, 4], gap: 0.07, volume: 0.36 },
    'room:away': { steps: [3, 5], gap: 0.06, volume: 0.3 },
    'room:done': { steps: [0, 2, 4, 5, 7], gap: 0.09, volume: 0.42 },
    // the Sudoku: a number is right (often), the board is full
    'sudoku:right': { steps: [3, 5], gap: 0.06, volume: 0.24 },
    'sudoku:solved': { steps: [0, 2, 4, 5], gap: 0.08, volume: 0.42 },
    // the snowballs: two become one (often), the double is named, it is not yet
    'double:join': { steps: [3], gap: 0, volume: 0.2, pluck: true },
    'double:right': { steps: [2, 5], gap: 0.09, volume: 0.42 },
    'double:off': { steps: [2, 1], gap: 0.14, volume: 0.26 },
    // the dig: the shovel goes down, the find lay there, it lay elsewhere
    'dig:dig': { steps: [1, 0, 0], gap: 0.13, volume: 0.24, pluck: true },
    'dig:right': { steps: [2, 4, 6], gap: 0.09, volume: 0.42 },
    'dig:off': { steps: [2, 1], gap: 0.14, volume: 0.26 },
    // "Obstsalat": a clean cut, a rotten one, the bowl is full
    'slice:right': { steps: [4, 6], gap: 0.04, volume: 0.32, pluck: true },
    'slice:off': { steps: [1, 0], gap: 0.12, volume: 0.26, pluck: true },
    'slice:bowl': { steps: [2, 4, 5, 7], gap: 0.08, volume: 0.42 },
    // clearing up, in a cavern, on the farm and in the land: a stone comes away; on the farm something new stands
    'clear:away': { steps: [0, 3], gap: 0.07, volume: 0.34, pluck: true },
    'well:up': { steps: [0, 3], gap: 0.16, volume: 0.2, pluck: true },
    'well:pour': { steps: [0], gap: 0, volume: 0.2, pluck: true },
    'farm:built': { steps: [0, 2, 4, 5], gap: 0.09, volume: 0.42 },
    // the endless land: the shovel in the earth, a piece is set
    'land:dig': { steps: [0], gap: 0, volume: 0.22, pluck: true },
    'land:set': { steps: [2], gap: 0, volume: 0.3, pluck: true },
    // the race: a gust that lifts, a soft cloud, sparks on the way
    'race:right': { steps: [2, 4, 7], gap: 0.07, volume: 0.45 },
    'race:wrong': { steps: [1, 0], gap: 0.16, volume: 0.28 },
    'race:spark': { steps: [6], gap: 0, volume: 0.22, pluck: true },
    'race:row': { steps: [3, 5, 6, 7], gap: 0.05, volume: 0.32, pluck: true },
    // two light steps, like feet: a stretch was walked
    'walk:stretch': { steps: [0, 3, 5], gap: 0.13, volume: 0.4, pluck: true },
    // high and sparkling: a hidden crystal
    'secret:found': { steps: [5, 7, 6, 7], gap: 0.08, volume: 0.45 },
    // everything there is to discover in a painted place: calm, up and home again
    'sights:found': { steps: [2, 4, 5, 7, 5], gap: 0.13, volume: 0.42 },
    // the station: the ember train glides in, sparks stream into it, it leaves
    'station:comes': { steps: [0, 2, 1, 3, 2, 4], gap: 0.16, volume: 0.4 },
    'station:sparks': { steps: [2, 4, 5, 7, 6, 7], gap: 0.09, volume: 0.4 },
    'station:goes': { steps: [0, 0, 2, 2, 4, 5, 7], gap: 0.14, volume: 0.42 },
    // "Brückenbauer": a plank is laid, a strut is fixed, something is taken off or does not fit, the bridge creaks,
    // a beam gives way, the splash and the laugh after it, across
    'builder:plank': { steps: [0, 1], gap: 0.05, volume: 0.45, pluck: true },
    'builder:strut': { steps: [2, 3], gap: 0.05, volume: 0.4, pluck: true },
    'builder:off': { steps: [1], gap: 0, volume: 0.3, pluck: true },
    'builder:creak': { steps: [1, 0, 1], gap: 0.06, volume: 0.22, pluck: true },
    'builder:snap': { steps: [3, 0], gap: 0.05, volume: 0.45, pluck: true },
    'builder:splash': { steps: [6, 4, 2, 0, 3, 3], gap: 0.09, volume: 0.35, pluck: true },
    'builder:across': { steps: [0, 2, 3, 5], gap: 0.09, volume: 0.45 },
    // "Funkenfluss": a gate opens; the wrong gate was only wool; a cloud turns into light; the grey wakes up as a star
    'gate:right': { steps: [2, 4, 6], gap: 0.07, volume: 0.45 },
    'gate:wrong': { steps: [1, 0], gap: 0.12, volume: 0.3, pluck: true },
    'cloud:light': { steps: [4, 7], gap: 0.06, volume: 0.3, pluck: true },
    'star:born': { steps: [0, 3, 5, 6, 7], gap: 0.12, volume: 0.45 }
};
