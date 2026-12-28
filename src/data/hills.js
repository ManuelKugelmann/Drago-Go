// The painted hill of the start screen by season and by the light of the day. art: its two layers, public/art/deep/<art>-behind and -near (summer: scripts/cut-places.py, the others: scripts/dress-hill.py);
// relief: whose distances it has: only the colours of the seasons differ. top: where the hill is highest in its middle, in hundredths of the painting's height:
// there the dragon stands, so it lies at the same share of the screen (src/start/start.css). light: how bright the things before it are, 0 .. 1.
const HOURS = { day: { relief: 'start', top: 57.2, light: 1 }, dusk: { relief: 'start-dusk', top: 57.2, light: 0.9 }, night: { relief: 'start-night', top: 57.2, light: 0.74 } };

const dressed = (season, hours) => Object.fromEntries(Object.entries(HOURS).map(([hour, one]) => [hour, hours.includes(hour) ? { ...one, season, art: one.relief.replace('start', `start-${season}`) } : { ...one, season: 'summer', art: one.relief }]));

// which hours are painted already; the others look as in summer
export const HILLS = { winter: dressed('winter', ['day', 'dusk', 'night']), spring: dressed('spring', ['day', 'dusk', 'night']), summer: dressed('summer', []), autumn: dressed('autumn', ['day', 'dusk', 'night']) };

/** The season of a month (0: January), as the calendar for the weather has it: winter is December to February. */
export const seasonOf = (month) => ['winter', 'spring', 'summer', 'autumn'][Math.floor(((month + 1) % 12) / 3)];

/** What of a hill's far layer is seen through the opening of the home that leads outside, as a field of a table: [column, row, columns, rows] (unpacked.js). */
export const SEEN_FROM_HOME = [0, 0.66, 1, 2.6];
