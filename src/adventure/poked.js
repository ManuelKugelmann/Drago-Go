// Whether a touch in an adventure place means the dragon itself, as it is seen on its square, and where it stands there. Pure.

const BESIDE = 0.5, OVER = 1, UNDER = 0.25, FEET = 0.15; // squares from the middle of its square: to each side, up to its ears, down to where a finger still means it, and to its feet

/** spot: { x, y, unit } where its square is seen, px (view.js spotOf), or null before the first picture; x, y: the touch, px. */
export const onDragon = (spot, x, y) => Boolean(spot) && Math.abs(x - spot.x) <= BESIDE * spot.unit && y >= spot.y - OVER * spot.unit && y <= spot.y + UNDER * spot.unit;

/** Where it stands in the window: { x, y, height }, its feet and how tall a grown one is there, px. box: of the picture, { left, top }; tall: squares a grown one is high. null before the first picture. */
export const standsAt = (spot, box, tall) => spot && { x: box.left + spot.x, y: box.top + spot.y + FEET * spot.unit, height: tall * spot.unit };
