// Where dragons live in a painted cavern, as points of its world. In the painting a place is easily seen: x and y of the feet as shares of the picture
// (0 left, top .. 1 right, bottom) and how tall a grown dragon is there, as a share of the picture's height. Pure.

/** How tall a grown dragon is, in world units. */
export const TALL = 2;

/** picture: { eye, fov, horizon } of data/worlds.js; aspect: of the painting; spot: { x, y, tall } -> [x, y, z] of its feet */
export function spotIn({ eye, fov, horizon }, aspect, { x, y, tall }) {
    const seen = TALL / tall, away = seen / (2 * Math.tan((fov * Math.PI) / 360)); // so many units high is the picture there, and so far from the painter's eye
    return [eye[0] + (x - 0.5) * aspect * seen, eye[1] - (y - horizon) * seen, eye[2] - away];
}
