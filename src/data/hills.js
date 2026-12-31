import { LIGHTS } from './light.js';

// The painted hill of the start screen by season and by the light of the day. art: its two layers, public/art/deep/<art>-behind and -near (summer: scripts/cut-places.py, the others: scripts/dress-hill.py);
// relief: whose distances it has: only the colours of the seasons differ. top: where the hill is highest in its middle, in hundredths of the painting's height:
// there the dragon stands, so it lies at the same share of the screen (src/start/start.css). light: how bright the things before it are, 0 .. 1. sun: how much of the direct sun is there, for the shadows of the clouds (scene3d/living.js).
// dragon: the light of that hour on the dragon, as in light.js; but brighter: it greets the child and is seen first, a dark one by night and a pale one in snow, too. place: the hill by day, whose colours the ground and the sky throw back on it (surroundings.js), thrown: how much of them.
const HOURS = {
    day: { relief: 'start', top: 57.2, light: 1, sun: 1, dragon: LIGHTS.day.dragon, thrown: LIGHTS.day.thrown },
    dusk: { relief: 'start-dusk', top: 57.2, light: 0.9, sun: 0.4, dragon: [0.88, 0.83, 0.94], thrown: LIGHTS.dusk.thrown },
    night: { relief: 'start-night', top: 57.2, light: 0.74, sun: 0, dragon: [0.86, 0.89, 1], thrown: LIGHTS.night.thrown },
};

const dressed = (season, hours) => Object.fromEntries(Object.entries(HOURS).map(([hour, one]) => [hour, hours.includes(hour) ? { ...one, season, place: `start-${season}`, art: one.relief.replace('start', `start-${season}`) } : { ...one, season: 'summer', place: 'start', art: one.relief }]));

// which hours are painted already; the others look as in summer
export const HILLS = { winter: dressed('winter', ['day', 'dusk', 'night']), spring: dressed('spring', ['day', 'dusk', 'night']), summer: dressed('summer', []), autumn: dressed('autumn', ['day', 'dusk', 'night']) };

const DAY_MS = 86_400_000, TURNS = 14; // days that one season needs to go over into the next, around the first of the month it begins with
/** month: 0 is January. -> { from, to: seasons, share: how much of the second one it is, 0 .. 1 }, both the same one between the turns */
export function seasonsAt(year, month, day) {
    const today = Date.UTC(year, month, day);
    for (const begins of [2, 5, 8, 11]) {
        const share = 0.5 + (today - Date.UTC(year, begins, 1)) / DAY_MS / TURNS;
        if (share > 0 && share < 1) return { from: seasonOf(begins - 1), to: seasonOf(begins), share };
    }
    return { from: seasonOf(month), to: seasonOf(month), share: 0 };
}

/** The season of a month (0: January), as the calendar for the weather has it: winter is December to February. */
export const seasonOf = (month) => ['winter', 'spring', 'summer', 'autumn'][Math.floor(((month + 1) % 12) / 3)];

/** What of a hill's far layer is seen through the opening of the home that leads outside, as a field of a table: [column, row, columns, rows] (unpacked.js). */
export const SEEN_FROM_HOME = [0, 0.66, 1, 2.6];
