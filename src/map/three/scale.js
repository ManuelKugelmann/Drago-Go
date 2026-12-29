// The sizes of the 3D map in one place, in metres of the real world. Pure data.

/**
 * How tall the things of the game stand. On a phone a dragon is as large as a big tree, or it would not be found; a large screen
 * shows everything larger, so there it is only a little taller than a house.
 */
const SIZES = { phone: { dragon: 24, bush: 11, lure: 13, door: 30, find: 13, work: 64, sign: 30, gate: 46, spring: 27, bait: 7, me: 17, less: 0.64 }, large: { dragon: 16, bush: 7, lure: 9, door: 21, find: 9, work: 46, sign: 20, gate: 32, spring: 18, bait: 5, me: 13, less: 0.3 } };
/** Is a screen this small, in points of the page, held in a hand? Either way up. */
export const isPhone = (width, height) => Math.min(width, height) < 700;
export const sizesOn = (width, height) => (isPhone(width, height) ? SIZES.phone : SIZES.large);
/**
 * How high a house is built. Low ones as they are; what is taller is pressed down, or the streets of a city, the
 * dragons and the child would vanish behind it. A church tower is still the tallest thing around.
 */
export const raised = (metres) => (metres <= 8 ? metres : Math.min(32, 8 + (metres - 8) * 0.3));

/** The ring on the ground where the child is. */
export const ME_M = 5;

/** The view: how far the eye is from the child, how steep it looks (0 = straight down, 90 = level with the ground; vaulted: in the hollow world, whose walls and vault are to be seen at once), how wide it sees (degrees, upright). */
export const VIEW = { distance: 270, nearest: 90, farthest: 320, pitch: 65, vaulted: 80, flattest: 87, angle: 48 };

/**
 * Dragons and the child's pin are far larger than life, to be found from up there. When the eye comes close to the child they are made
 * smaller again, on a phone down to about half: they stand believably among trees and houses, cover less, and their pictures stay sharp. On
 * the screen they still grow. distance: of the eye from the child. less: how strongly (in SIZES).
 */
export const lessNear = (distance, less) => Math.min(1, (distance / 230) ** less);

/** Single houses and trees stand only near by. From here on, metres from the eye, they are lower and lower, and beyond the second number nothing is built: woods and towns are heights of the country there (country.js). */
export const BUILT = { from: 610, to: 720 };
/** So far from the eye the strips on the edges of the houses begin to go, and here they are gone. */
export const EDGING_M = [330, 420];
/** Houses are built up to this distance from the child. */
export const HOUSES_M = 470;
/** The map is fetched up to this distance. */
export const FETCH_M = 680;
/** Survey trees and scattered trees stand up to this distance. */
export const TREES_M = 470;
/** Tufts, flowers and small bushes stand up to this distance; they come up as the child walks: small at the second number, whole at the first – from the usual distance of the eye; nearer there are more. */
export const SMALL_PLANTS_M = 220, COMING_UP_M = [115, 165];

/** How wide a way is drawn. A little wider than it is, so that a path can be seen from up here. */
export const WAY_M = { motorway: 15, trunk: 12, primary: 9.5, secondary: 8.5, tertiary: 7.5, minor: 6, service: 4, track: 3.4, path: 2.6, rail: 3, transit: 3, pier: 3 };
export const STREAM_M = { river: 14, canal: 8, stream: 3.4, drain: 2, ditch: 2 };
