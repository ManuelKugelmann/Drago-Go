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
    'quest:done': { steps: [4, 5, 7], gap: 0.1, volume: 0.5 },
    'island:done': { steps: [0, 4, 2, 5, 4, 7], gap: 0.12, volume: 0.55 },
    // two light steps, like feet: a stretch was walked
    'walk:stretch': { steps: [0, 3, 5], gap: 0.13, volume: 0.4, pluck: true },
    // high and sparkling: a hidden crystal
    'secret:found': { steps: [5, 7, 6, 7], gap: 0.08, volume: 0.45 },
    // "Funkenfluss": a gate opens; the wrong gate was only wool; a cloud turns into light; the grey wakes up as a star
    'gate:right': { steps: [2, 4, 6], gap: 0.07, volume: 0.45 },
    'gate:wrong': { steps: [1, 0], gap: 0.12, volume: 0.3, pluck: true },
    'cloud:light': { steps: [4, 7], gap: 0.06, volume: 0.3, pluck: true },
    'star:born': { steps: [0, 3, 5, 6, 7], gap: 0.12, volume: 0.45 },
};
