// The painted hill of the start screen by the light of the day. top: where the hill is highest in its middle, in hundredths of the painting's height:
// there the dragon stands, so it lies at the same share of the screen (src/start/start.css). light: how bright the things before it are, 0 .. 1.
export const HILLS = {
    day: { art: 'start', top: 57.2, light: 1 },
    dusk: { art: 'start-dusk', top: 57.2, light: 0.9 },
    night: { art: 'start-night', top: 57.2, light: 0.74 },
};
