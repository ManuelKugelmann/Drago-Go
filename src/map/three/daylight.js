// The light of the 3D map through the day. Pure data. Colours as [r, g, b] 0–1.
// light: every colour is multiplied by it. haze: what far things fade into. sky: its blue overhead.
// mist: the same over the land, below the horizon, so that far land does not look like a lake. lamps: how brightly the windows shine (0–1). The night is blue and friendly, never black.
export const DAYLIGHT = {
    day: { light: [1, 1, 1], haze: [0.72, 0.88, 0.95], mist: [0.66, 0.82, 0.78], sky: [0.28, 0.60, 0.90], lamps: 0 },
    dusk: { light: [1.04, 0.86, 0.74], haze: [0.98, 0.83, 0.70], mist: [0.85, 0.75, 0.60], sky: [0.63, 0.60, 0.80], lamps: 0.7 },
    night: { light: [0.52, 0.60, 0.84], haze: [0.29, 0.37, 0.58], mist: [0.25, 0.35, 0.51], sky: [0.13, 0.18, 0.38], lamps: 1 }
};
