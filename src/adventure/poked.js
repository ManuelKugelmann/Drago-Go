// Whether a touch in an adventure place means the dragon itself, as it is seen on its square. Pure.

const BESIDE = 0.5, OVER = 1, UNDER = 0.25; // squares from the middle of its square: to each side, up to its ears, down to its feet

/** spot: { x, y, unit } where its square is seen, px (view.js spotOf), or null before the first picture; x, y: the touch, px. */
export const onDragon = (spot, x, y) => Boolean(spot) && Math.abs(x - spot.x) <= BESIDE * spot.unit && y >= spot.y - OVER * spot.unit && y <= spot.y + UNDER * spot.unit;
