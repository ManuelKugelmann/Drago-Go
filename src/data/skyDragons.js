// Where and when the dragons of the sky come down (map/sky.js). They live nowhere on the ground, so the map data alone never brings one.
/** So many of a hundred dragons are sky dragons: on a hill at any hour, and elsewhere by the time of day, there only among those that do not follow the ground. */
export const SKY_SHARE = { hill: 40, day: 0, dusk: 15, night: 30 };
/** High places of the map (OpenMapTiles poi: class or subclass). Each of them brings dragons of the sky of its own, by day as well. */
export const TOWERS = ['place_of_worship', 'castle', 'viewpoint'];
/** What a kind likes: 'rain', 'rainbow' (rain while the sun shines) or 'night'. Then it comes LIKED times as often as the others; every kind can come at any time. */
export const SKY_LIKES = { skystorm: 'rain', skymoon: 'night', skystars: 'night', skyrainbow: 'rainbow' };
export const LIKED = 4;
